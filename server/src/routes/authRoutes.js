const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

router.post('/admin/login', authController.adminLogin);
router.get('/companies', authController.getPublicCompanies);
router.get('/colleges', authController.getPublicColleges);
router.post('/college/login', authController.collegeLogin);
router.post('/company/login', authController.companyLogin); // Recruiter login
router.post('/student/login', authController.studentLogin);
router.post('/company/register', authController.registerCompany);

module.exports = router;
