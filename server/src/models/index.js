const sequelize = require('../config/database');
const Admin = require('./Admin');
const College = require('./College');
const Company = require('./Company');
const Student = require('./Student');
const JobApplication = require('./JobApplication');
const StudentJobApply = require('./StudentJobApply');
const Notification = require('./Notification');
const CollegeStats = require('./CollegeStats');

// Associations

// College <-> Student
College.hasMany(Student, { foreignKey: 'college_id' });
Student.belongsTo(College, { foreignKey: 'college_id' });

// College <-> JobApplication
College.hasMany(JobApplication, { foreignKey: 'college_id' });
JobApplication.belongsTo(College, { foreignKey: 'college_id' });

// Company <-> JobApplication
Company.hasMany(JobApplication, { foreignKey: 'company_id' });
JobApplication.belongsTo(Company, { foreignKey: 'company_id' });

// JobApplication <-> StudentJobApply
JobApplication.hasMany(StudentJobApply, { foreignKey: 'job_id' });
StudentJobApply.belongsTo(JobApplication, { foreignKey: 'job_id' });

// Student <-> StudentJobApply
Student.hasMany(StudentJobApply, { foreignKey: 'student_id' });
StudentJobApply.belongsTo(Student, { foreignKey: 'student_id' });

// College <-> CollegeStats
College.hasMany(CollegeStats, { foreignKey: 'college_id' });
CollegeStats.belongsTo(College, { foreignKey: 'college_id' });

module.exports = {
    sequelize,
    Admin,
    College,
    Company,
    Student,
    JobApplication,
    StudentJobApply,
    Notification,
    CollegeStats
};
