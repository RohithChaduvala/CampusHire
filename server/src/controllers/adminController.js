const bcrypt = require('bcrypt');
const { College, Company } = require('../models');

// College Management
exports.registerCollege = async (req, res) => {
    try {
        const { college_code, college_name, address, coordinator_name, coordinator_email, college_email, phone, password } = req.body;

        // Check if exists
        const existing = await College.findOne({ where: { college_code } });
        if (existing) return res.status(400).json({ message: 'College code already exists' });

        const password_hash = await bcrypt.hash(password, 10);

        const college = await College.create({
            college_code,
            college_name,
            address,
            coordinator_name,
            coordinator_email,
            college_email,
            phone,
            password_hash,
            status: 'PENDING' // Default to pending, or APPROVED if admin creates it? Prompt says "Upon successful registration -> college appears in Manage Colleges". Let's default to PENDING so admin can approve it explicitly or we can set APPROVED if admin creates it. Usually admin creation implies approval. Let's set APPROVED for admin-created, PENDING for self-register (if that existed). Prompt implies Admin registers them. Let's set APPROVED. Actually prompt says "status (default: pending)". Okay, I will follow prompt.
        });

        res.status(201).json(college);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.getColleges = async (req, res) => {
    try {
        const colleges = await College.findAll({ attributes: { exclude: ['password_hash'] } });
        res.json(colleges);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.updateCollegeStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        const college = await College.findByPk(id);
        if (!college) return res.status(404).json({ message: 'College not found' });

        college.status = status;
        await college.save();

        res.json(college);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Company Management
exports.registerCompany = async (req, res) => {
    try {
        const { company_code, company_name, company_email, phone, password } = req.body;

        const existing = await Company.findOne({ where: { company_code } });
        if (existing) return res.status(400).json({ message: 'Company code already exists' });

        const password_hash = await bcrypt.hash(password, 10);

        const company = await Company.create({
            company_code,
            company_name,
            company_email,
            phone,
            password_hash,
            status: 'PENDING'
        });

        res.status(201).json(company);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.getCompanies = async (req, res) => {
    try {
        const companies = await Company.findAll({ attributes: { exclude: ['password_hash'] } });
        res.json(companies);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.updateCompanyStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        const company = await Company.findByPk(id);
        if (!company) return res.status(404).json({ message: 'Company not found' });

        company.status = status;
        await company.save();

        res.json(company);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
