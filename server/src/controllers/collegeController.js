const bcrypt = require('bcrypt');
const { Student, JobApplication, CollegeStats, Company, College } = require('../models');
const { Op } = require('sequelize');

// Student Management
exports.getStudents = async (req, res) => {
    try {
        const college_id = req.user.id;
        const students = await Student.findAll({
            where: { college_id },
            attributes: { exclude: ['password_hash'] }
        });
        res.json(students);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.createStudent = async (req, res) => {
    try {
        console.log("Received create student request body:", req.body); // Debug log
        const { name, college_email, roll_number, degree, branch, current_year, current_semester, password } = req.body;
        const college_id = req.user.id;

        // Check if student already exists (by email or roll number)
        const existingStudent = await Student.findOne({
            where: {
                [Op.or]: [
                    { college_email },
                    { roll_number: roll_number || '' } // Check roll number only if provided
                ]
            }
        });

        if (existingStudent) {
            return res.status(400).json({ message: 'Student with this email or roll number already exists' });
        }

        // Domain Validation
        const college = await College.findByPk(college_id);
        if (college) {
            const collegeDomain = college.coordinator_email.split('@')[1];
            const studentDomain = college_email.split('@')[1];

            if (collegeDomain !== studentDomain) {
                return res.status(400).json({
                    message: `Student email domain (@${studentDomain}) must match college domain (@${collegeDomain})`
                });
            }
        }

        // Use provided password or generate temporary one
        const tempPassword = password || Math.random().toString(36).slice(-8);
        const hashedPassword = await bcrypt.hash(tempPassword, 10);

        const newStudent = await Student.create({
            college_id,
            name,
            college_email,
            roll_number,
            password_hash: hashedPassword,
            profile_status: 'PENDING',
            academic_details: {
                degree,
                branch,
                current_year,
                current_semester,
                cgpa: 0,
                backlogs: 0
            }
        });

        res.status(201).json({
            message: 'Student created successfully',
            student: {
                id: newStudent.student_id,
                name: newStudent.name,
                email: newStudent.college_email,
                roll_number: newStudent.roll_number,
                tempPassword
            }
        });
    } catch (error) {
        console.error('Create student error:', error);
        res.status(500).json({ message: 'Error creating student' });
    }
};

exports.verifyStudent = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body; // APPROVED or PENDING (Revoked?)

        const student = await Student.findByPk(id);
        if (!student) return res.status(404).json({ message: 'Student not found' });

        if (student.college_id !== req.user.id) return res.status(403).json({ message: 'Unauthorized' });

        student.profile_status = status;
        await student.save();

        res.json(student);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.updateStudent = async (req, res) => {
    try {
        const { id } = req.params;
        const {
            name,
            college_email,
            password,
            profile_photo,
            personal_details,
            academic_details,
            skills,
            projects,
            internships,
            work_experience,
            documents
        } = req.body;

        console.log(`Updating student ${id} with:`, req.body); // Debug log

        const student = await Student.findByPk(id);
        if (!student) return res.status(404).json({ message: 'Student not found' });

        if (student.college_id !== req.user.id) return res.status(403).json({ message: 'Unauthorized' });

        if (name) student.name = name;
        if (college_email) student.college_email = college_email;
        if (profile_photo) student.profile_photo = profile_photo;
        if (password) student.password_hash = await bcrypt.hash(password, 10);

        // Helper to handle JSON fields
        const updateJsonField = (fieldName, newValue) => {
            if (newValue !== undefined) {
                // Ensure existing details is an object
                let currentDetails = student[fieldName];
                if (typeof currentDetails === 'string') {
                    try {
                        currentDetails = JSON.parse(currentDetails);
                    } catch (e) {
                        currentDetails = {};
                    }
                } else if (!currentDetails) {
                    currentDetails = {};
                }

                // Merge with existing details
                const mergedValue = typeof newValue === 'string'
                    ? { ...currentDetails, ...JSON.parse(newValue) }
                    : { ...currentDetails, ...newValue };

                student[fieldName] = mergedValue;
                student.changed(fieldName, true);
            }
        };

        updateJsonField('personal_details', personal_details);
        updateJsonField('academic_details', academic_details);
        updateJsonField('skills', skills);
        updateJsonField('projects', projects);
        updateJsonField('internships', internships);
        updateJsonField('work_experience', work_experience);
        updateJsonField('documents', documents);

        await student.save();

        res.json({ message: 'Student updated successfully', student });
    } catch (error) {
        console.error('Update student error:', error);
        res.status(500).json({ error: error.message });
    }
};

exports.deleteStudent = async (req, res) => {
    try {
        const { id } = req.params;
        const student = await Student.findByPk(id);

        if (!student) return res.status(404).json({ message: 'Student not found' });
        if (student.college_id !== req.user.id) return res.status(403).json({ message: 'Unauthorized' });

        // Manually delete related records if cascade is not set up in DB
        // Assuming StudentJobApplies exists and has student_id
        // We can try to destroy it, but if models aren't imported, we might need raw query or just try destroy

        await student.destroy();
        res.json({ message: 'Student deleted successfully' });
    } catch (error) {
        console.error("Delete student error:", error);
        res.status(500).json({ error: "Failed to delete student. They may have active job applications." });
    }
};

exports.getApprovalRequests = async (req, res) => {
    try {
        const students = await Student.findAll({
            where: {
                college_id: req.user.id,
                profile_status: ['PENDING', 'REJECTED'],
                approval_requested_at: { [require('sequelize').Op.ne]: null }
            },
            order: [['approval_requested_at', 'DESC']]
        });
        res.json(students);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Job Management
exports.getJobApplications = async (req, res) => {
    try {
        const college_id = req.user.id;
        console.log(`Fetching jobs for college_id: ${college_id}`);

        const jobs = await JobApplication.findAll({
            where: { college_id },
            include: [{ model: Company, attributes: ['company_name'] }]
        });

        console.log(`Found ${jobs.length} jobs`);

        const parseJson = (data) => {
            if (typeof data === 'string') {
                try { return JSON.parse(data); } catch (e) { return data; }
            }
            return data;
        };

        const parsedJobs = jobs.map(job => {
            const j = job.toJSON();
            return {
                ...j,
                eligibility: parseJson(j.eligibility),
                application_schema: parseJson(j.application_schema)
            };
        });

        console.log('Parsed jobs:', JSON.stringify(parsedJobs, null, 2));

        res.json(parsedJobs);
    } catch (error) {
        console.error('Error in getJobApplications:', error);
        res.status(500).json({ error: error.message });
    }
};

exports.updateJobStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        const job = await JobApplication.findByPk(id);
        if (!job) return res.status(404).json({ message: 'Job not found' });

        if (job.college_id !== req.user.id) return res.status(403).json({ message: 'Unauthorized' });

        job.status = status;
        await job.save();

        // TODO: Notify Recruiter (and Students if Approved)

        res.json(job);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Stats
exports.getStats = async (req, res) => {
    try {
        const college_id = req.user.id;
        const stats = await CollegeStats.findAll({ where: { college_id } });
        res.json(stats);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.createStat = async (req, res) => {
    try {
        const college_id = req.user.id;
        const { title, description } = req.body;

        const stat = await CollegeStats.create({
            college_id,
            title,
            description
        });

        res.status(201).json(stat);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
