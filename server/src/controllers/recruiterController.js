const { JobApplication, College, StudentJobApply, Student } = require('../models');

exports.getApprovedColleges = async (req, res) => {
    try {
        const colleges = await College.findAll({
            where: { status: 'APPROVED' },
            attributes: ['college_id', 'college_name', 'college_code']
        });
        res.json(colleges);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.createJob = async (req, res) => {
    try {
        const company_id = req.user.id;
        const { college_ids, role, job_description, eligibility, start_date, end_date, application_schema } = req.body;

        // Ensure college_ids is an array
        const colleges = Array.isArray(college_ids) ? college_ids : [college_ids];
        const jobs = [];

        for (const college_id of colleges) {
            const job = await JobApplication.create({
                company_id,
                college_id,
                role,
                job_description,
                eligibility, // JSON
                application_schema, // JSON
                start_date,
                end_date,
                status: 'PENDING' // Needs college approval
            });
            jobs.push(job);
        }

        res.status(201).json({ message: 'Jobs created successfully', jobs });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.getMyJobs = async (req, res) => {
    try {
        const company_id = req.user.id;
        const jobs = await JobApplication.findAll({
            where: { company_id },
            include: [{ model: College, attributes: ['college_name'] }]
        });
        res.json(jobs);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.getJobApplicants = async (req, res) => {
    try {
        const { job_id } = req.params;
        const company_id = req.user.id;

        // Verify job belongs to company
        const job = await JobApplication.findOne({ where: { job_id, company_id } });
        if (!job) return res.status(404).json({ message: 'Job not found' });

        const applicants = await StudentJobApply.findAll({
            where: { job_id },
            include: [{
                model: Student,
                attributes: [
                    'name', 'college_email', 'profile_photo', 'roll_number',
                    'personal_details', 'academic_details',
                    'skills', 'projects', 'internships',
                    'work_experience', 'documents', 'resume_link'
                ]
            }]
        });

        res.json(applicants);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.updateApplicantStatus = async (req, res) => {
    try {
        const { apply_id } = req.params;
        const { status } = req.body; // SELECTED, REJECTED
        const company_id = req.user.id;

        const application = await StudentJobApply.findByPk(apply_id, {
            include: [{ model: JobApplication }]
        });

        if (!application) return res.status(404).json({ message: 'Application not found' });
        if (application.JobApplication.company_id !== company_id) return res.status(403).json({ message: 'Unauthorized' });

        application.status = status;
        await application.save();

        res.json(application);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
