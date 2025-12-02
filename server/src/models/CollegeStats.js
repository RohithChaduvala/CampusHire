const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const CollegeStats = sequelize.define('CollegeStats', {
    stats_id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    college_id: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    title: {
        type: DataTypes.STRING,
        allowNull: false
    },
    description: {
        type: DataTypes.TEXT
    }
});

module.exports = CollegeStats;
