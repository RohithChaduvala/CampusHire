const express = require('express');
const router = express.Router();
const studentController = require('../controllers/studentController');
const { authenticateToken, authorizeRole } = require('../middleware/auth');

router.use(authenticateToken, authorizeRole(['STUDENT']));

router.get('/profile', studentController.getProfile);
router.put('/profile', studentController.updateProfile);
router.post('/request-approval', studentController.requestApproval);
router.get('/jobs', studentController.getEligibleJobs);
router.post('/apply', studentController.applyForJob);
router.get('/applications', studentController.getMyApplications);

module.exports = router;
