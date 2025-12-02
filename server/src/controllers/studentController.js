const { Student, JobApplication, StudentJobApply, Company, Notification } = require('../models');

exports.getProfile = async (req, res) => {
    try {
        const student = await Student.findByPk(req.user.id, {
            attributes: { exclude: ['password_hash'] },
            include: [{ model: require('../models').College, attributes: ['college_name'] }]
        });

        if (!student) return res.status(404).json({ message: 'Student not found' });

        const studentData = student.toJSON();

        // Parse academic_details if it's a string
        let academic = studentData.academic_details;
        if (typeof academic === 'string') {
            try { academic = JSON.parse(academic); } catch (e) { }
        }
        academic = academic || {};

        // Inject College Name and University (using college name as fallback)
        if (student.College) {
            academic.college_name = student.College.college_name;
            if (!academic.university) academic.university = student.College.college_name;
        }

        // Map legacy 'cgpa' to 'current_cgpa' if missing
        if (academic.cgpa && !academic.current_cgpa) {
            academic.current_cgpa = academic.cgpa;
        }

        studentData.academic_details = academic;

        res.json(studentData);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.updateProfile = async (req, res) => {
    try {
        console.log('Received update profile request:', req.body); // Debug log

        const {
            profile_photo, personal_details, academic_details,
            skills, projects, internships, work_experience, documents,
            resume_link, github, linkedin, hackerrank, custom_fields
        } = req.body;

        const student = await Student.findByPk(req.user.id);
        if (!student) return res.status(404).json({ message: 'Student not found' });

        if (profile_photo) student.profile_photo = profile_photo;

        if (personal_details) {
            student.personal_details = personal_details;
            student.changed('personal_details', true);
        }
        if (academic_details) {
            student.academic_details = academic_details;
            student.changed('academic_details', true);
        }
        if (skills) {
            student.skills = skills;
            student.changed('skills', true);
        }
        if (projects) {
            student.projects = projects;
            student.changed('projects', true);
        }
        if (internships) {
            student.internships = internships;
            student.changed('internships', true);
        }
        if (work_experience) {
            student.work_experience = work_experience;
            student.changed('work_experience', true);
        }
        if (documents) {
            student.documents = documents;
            student.changed('documents', true);
        }

        // Legacy/Direct fields
        if (resume_link) student.resume_link = resume_link;
        if (github) student.github = github;
        if (linkedin) student.linkedin = linkedin;
        if (hackerrank) student.hackerrank = hackerrank;
        if (custom_fields) student.custom_fields = custom_fields;

        await student.save();
        console.log('Profile updated successfully for student:', student.student_id);
        res.json(student);
    } catch (error) {
        console.error('Update profile error:', error);
        res.status(500).json({ error: error.message });
    }
};

exports.getEligibleJobs = async (req, res) => {
    try {
        const student = await Student.findByPk(req.user.id);

        if (student.profile_status !== 'APPROVED') {
            return res.json({
                restricted: true,
                status: student.profile_status,
                approval_requested_at: student.approval_requested_at,
                student: {
                    name: student.name,
                    college_email: student.college_email,
                    academic_details: typeof student.academic_details === 'string' ? JSON.parse(student.academic_details) : student.academic_details,
                    skills: typeof student.skills === 'string' ? JSON.parse(student.skills) : student.skills,
                    personal_details: typeof student.personal_details === 'string' ? JSON.parse(student.personal_details) : student.personal_details,
                    projects: typeof student.projects === 'string' ? JSON.parse(student.projects) : student.projects,
                    resume_link: student.resume_link || (student.documents && (typeof student.documents === 'string' ? JSON.parse(student.documents) : student.documents).resume_url)
                }
            });
        }

        // Get jobs for this college that are APPROVED
        const jobs = await JobApplication.findAll({
            where: {
                college_id: student.college_id,
                status: 'APPROVED'
            },
            include: [{ model: Company, attributes: ['company_name'] }]
        });

        // Check if already applied
        const applications = await StudentJobApply.findAll({ where: { student_id: student.student_id } });
        const appliedJobIds = applications.map(app => app.job_id);

        const jobsWithStatus = jobs.map(job => ({
            ...job.toJSON(),
            hasApplied: appliedJobIds.includes(job.job_id)
        }));

        const parseJson = (data) => {
            if (typeof data === 'string') {
                try { return JSON.parse(data); } catch (e) { return data; }
            }
            return data;
        };

        res.json({
            restricted: false,
            jobs: jobsWithStatus,
            student: {
                academic_details: parseJson(student.academic_details),
                skills: parseJson(student.skills)
            }
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.requestApproval = async (req, res) => {
    try {
        const student = await Student.findByPk(req.user.id);

        // Validation logic is handled on frontend for UX, but we can add basic check here if needed
        // For now, we trust the frontend's 90% check or just mark it requested

        student.approval_requested_at = new Date();
        if (student.profile_status === 'REJECTED') {
            student.profile_status = 'PENDING';
        }
        await student.save();

        res.json({ message: 'Approval requested successfully' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.applyForJob = async (req, res) => {
    try {
        const { job_id, responses } = req.body;
        const student_id = req.user.id;

        const existing = await StudentJobApply.findOne({ where: { job_id, student_id } });
        if (existing) return res.status(400).json({ message: 'Already applied' });

        await StudentJobApply.create({
            job_id,
            student_id,
            application_responses: responses,
            status: 'PENDING'
        });

        res.status(201).json({ message: 'Applied successfully' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.getMyApplications = async (req, res) => {
    try {
        const applications = await StudentJobApply.findAll({
            where: { student_id: req.user.id },
            include: [{
                model: JobApplication,
                include: [{ model: Company, attributes: ['company_name'] }]
            }]
        });
        res.json(applications);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
