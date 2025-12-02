const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { authenticateToken, authorizeRole } = require('../middleware/auth');

// All routes require Admin role
router.use(authenticateToken, authorizeRole(['ADMIN']));

// Colleges
router.post('/colleges', adminController.registerCollege);
router.get('/colleges', adminController.getColleges);
router.put('/colleges/:id/status', adminController.updateCollegeStatus);

// Companies
router.post('/companies', adminController.registerCompany);
router.get('/companies', adminController.getCompanies);
router.put('/companies/:id/status', adminController.updateCompanyStatus);

module.exports = router;
