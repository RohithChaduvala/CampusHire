const express = require('express');
const router = express.Router();
const recruiterController = require('../controllers/recruiterController');
const { authenticateToken, authorizeRole } = require('../middleware/auth');

router.use(authenticateToken, authorizeRole(['RECRUITER']));

router.get('/colleges', recruiterController.getApprovedColleges);
router.post('/jobs', recruiterController.createJob);
router.get('/jobs', recruiterController.getMyJobs);
router.get('/jobs/:job_id/applicants', recruiterController.getJobApplicants);
router.put('/applications/:apply_id/status', recruiterController.updateApplicantStatus);

module.exports = router;
