const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const JobApplication = sequelize.define('JobApplication', {
    job_id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    company_id: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    college_id: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    role: {
        type: DataTypes.STRING,
        allowNull: false
    },
    job_description: {
        type: DataTypes.TEXT,
        allowNull: false
    },
    eligibility: {
        type: DataTypes.JSON, // min_cgpa, max_backlogs, eligible_branches, graduation_year, required_skills
        defaultValue: {}
    },
    application_schema: {
        type: DataTypes.JSON,
        defaultValue: [] // Array of { label, type, required }
    },
    start_date: {
        type: DataTypes.DATEONLY
    },
    end_date: {
        type: DataTypes.DATEONLY
    },
    status: {
        type: DataTypes.ENUM('PENDING', 'APPROVED', 'REJECTED'),
        defaultValue: 'PENDING'
    }
});

module.exports = JobApplication;
