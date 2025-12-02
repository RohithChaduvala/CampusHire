const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Student = sequelize.define('Student', {
    student_id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    college_id: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    name: {
        type: DataTypes.STRING,
        allowNull: false
    },
    college_email: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
        validate: {
            isEmail: true
        }
    },
    roll_number: {
        type: DataTypes.STRING,
        unique: true,
        allowNull: true
    },
    profile_photo: {
        type: DataTypes.STRING
    },
    personal_details: {
        type: DataTypes.JSON, // dob, gender, nationality, mobile, etc.
        defaultValue: {}
    },
    academic_details: {
        type: DataTypes.JSON, // degree, university, course, branch, specialization, current_semester, expected_grad_year, grading_system, current_cgpa, backlogs
        defaultValue: {}
    },
    skills: {
        type: DataTypes.JSON, // Array of { name, level }
        defaultValue: []
    },
    projects: {
        type: DataTypes.JSON, // Array of { title, domain, description, technologies, duration, role, link }
        defaultValue: []
    },
    internships: {
        type: DataTypes.JSON, // Array of { company, role, duration, type, responsibilities }
        defaultValue: []
    },
    work_experience: {
        type: DataTypes.JSON, // Array of { company, position, duration, contributions }
        defaultValue: []
    },
    documents: {
        type: DataTypes.JSON, // resume_url, marksheets_url, etc.
        defaultValue: {}
    },
    custom_fields: {
        type: DataTypes.JSON,
        defaultValue: {}
    },
    approval_requested_at: {
        type: DataTypes.DATE
    },
    password_hash: {
        type: DataTypes.STRING,
        allowNull: false
    },
    profile_status: {
        type: DataTypes.ENUM('PENDING', 'APPROVED', 'REJECTED', 'REVOKED'),
        defaultValue: 'PENDING'
    }
});

module.exports = Student;
