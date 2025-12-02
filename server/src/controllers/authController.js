const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { Admin, College, Company, Student } = require('../models');
const { Op } = require('sequelize');
const { JWT_SECRET } = require('../middleware/auth');

const generateToken = (user, role) => {
    return jwt.sign({ id: user.id, role }, JWT_SECRET, { expiresIn: '24h' });
};

exports.adminLogin = async (req, res) => {
    try {
        const { email, password } = req.body;
        const admin = await Admin.findOne({ where: { email } });

        if (!admin) return res.status(404).json({ message: 'Admin not found' });
        if (admin.status !== 'ACTIVE') return res.status(403).json({ message: 'Admin access revoked' });

        const validPassword = await bcrypt.compare(password, admin.password_hash);
        if (!validPassword) return res.status(401).json({ message: 'Invalid password' });

        const token = generateToken({ id: admin.admin_id }, 'ADMIN');
        res.json({ token, user: { id: admin.admin_id, name: admin.name, role: 'ADMIN' } });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.collegeLogin = async (req, res) => {
    try {
        const { username, password, college_id } = req.body;
        console.log('College Login Attempt:', { username, college_id });
        const college = await College.findOne({ where: { coordinator_email: username } });

        if (!college) return res.status(404).json({ message: 'College not found' });
        if (college_id && college.college_id != college_id) return res.status(403).json({ message: 'Invalid College Selection' });
        if (college.status !== 'APPROVED') return res.status(403).json({ message: 'College not approved' });

        const validPassword = await bcrypt.compare(password, college.password_hash);
        if (!validPassword) return res.status(401).json({ message: 'Invalid password' });

        const token = generateToken({ id: college.college_id }, 'COLLEGE');
        res.json({ token, user: { id: college.college_id, name: college.college_name, role: 'COLLEGE' } });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.companyLogin = async (req, res) => {
    try {
        const { email, password, company_id } = req.body;
        const company = await Company.findOne({ where: { company_email: email } });

        if (!company) return res.status(404).json({ message: 'Company not found' });
        if (company_id && company.company_id != company_id) return res.status(403).json({ message: 'Invalid Company Selection' });
        if (company.status !== 'APPROVED') return res.status(403).json({ message: 'Company not approved' });

        const validPassword = await bcrypt.compare(password, company.password_hash);
        if (!validPassword) return res.status(401).json({ message: 'Invalid password' });

        const token = generateToken({ id: company.company_id }, 'RECRUITER');
        res.json({ token, user: { id: company.company_id, name: company.company_name, role: 'RECRUITER' } });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.studentLogin = async (req, res) => {
    try {
        const { email, password } = req.body; // 'email' field can be email or roll number
        console.log(`Login attempt with: '${email}'`);

        // Find student by email OR roll number
        const student = await Student.findOne({
            where: {
                [Op.or]: [
                    { college_email: email },
                    { roll_number: email }
                ]
            }
        });

        console.log(`Student found: ${student ? student.college_email : 'NULL'}`);

        if (!student) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        const isValidPassword = await bcrypt.compare(password, student.password_hash);
        if (!isValidPassword) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        // Generate token with additional user info
        const token = jwt.sign(
            { id: student.student_id, role: 'STUDENT', name: student.name },
            JWT_SECRET,
            { expiresIn: '24h' }
        );

        res.json({
            token,
            user: {
                id: student.student_id,
                name: student.name,
                email: student.college_email,
                roll_number: student.roll_number,
                role: 'STUDENT',
                status: student.profile_status
            }
        });
    } catch (error) {
        console.error('Student login error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

exports.registerCompany = async (req, res) => {
    try {
        const { company_code, company_name, company_email, phone, password } = req.body;
        const password_hash = await bcrypt.hash(password, 10);

        const company = await Company.create({
            company_code,
            company_name,
            company_email,
            phone,
            password_hash,
            status: 'PENDING'
        });

        res.status(201).json({ message: 'Company registered successfully. Wait for admin approval.', company });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.getPublicCompanies = async (req, res) => {
    try {
        const companies = await Company.findAll({
            where: { status: 'APPROVED' },
            attributes: ['company_id', 'company_name']
        });
        res.json(companies);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.getPublicColleges = async (req, res) => {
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
