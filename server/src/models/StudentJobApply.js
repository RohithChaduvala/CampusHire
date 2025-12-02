const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const StudentJobApply = sequelize.define('StudentJobApply', {
    apply_id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    job_id: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    student_id: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    application_responses: {
        type: DataTypes.JSON,
        defaultValue: {} // Object of { "Question": "Answer" }
    },
    status: {
        type: DataTypes.ENUM('PENDING', 'SELECTED', 'REJECTED'),
        defaultValue: 'PENDING'
    },
    applied_at: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW
    }
});

module.exports = StudentJobApply;
