const express = require('express');
const router = express.Router();
const collegeController = require('../controllers/collegeController');
const { authenticateToken, authorizeRole } = require('../middleware/auth');

router.use(authenticateToken, authorizeRole(['COLLEGE']));

// Students
router.get('/students', collegeController.getStudents);
router.post('/students', collegeController.createStudent);
router.put('/students/:id/status', collegeController.verifyStudent);
router.put('/students/:id', collegeController.updateStudent);
router.delete('/students/:id', collegeController.deleteStudent);
router.get('/approval-requests', collegeController.getApprovalRequests);

// Jobs
router.get('/jobs', collegeController.getJobApplications);
router.put('/jobs/:id/status', collegeController.updateJobStatus);

// Stats
router.get('/stats', collegeController.getStats);
router.post('/stats', collegeController.createStat);

module.exports = router;
