const express = require('express');
const projectController = require('../controllers/projectController');
const { protect } = require('../middleware/auth');
const { restrictTo } = require('../middleware/rbac');

const router = express.Router();

router.use(protect);

router.route('/')
  .get(projectController.getAllProjects)
  .post(projectController.createProject);

router.route('/stats')
  .get(projectController.getDashboardStats);

router.route('/:id')
  .get(projectController.getProject);

router.post('/:id/members', restrictTo('Super_Admin', 'Senior_Engineer'), projectController.addMember);
router.delete('/:id/members/:userId', restrictTo('Super_Admin', 'Senior_Engineer'), projectController.removeMember);

// API Key Management Routes
router.post('/:id/api-keys', restrictTo('Super_Admin', 'Senior_Engineer'), projectController.generateApiKey);
router.delete('/:id/api-keys/:keyId', restrictTo('Super_Admin', 'Senior_Engineer'), projectController.revokeApiKey);

module.exports = router;
