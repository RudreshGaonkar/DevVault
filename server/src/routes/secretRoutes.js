const express = require('express');
const secretController = require('../controllers/secretController');
const { protect } = require('../middleware/auth');
const { restrictTo } = require('../middleware/rbac');

const router = express.Router();

router.use(protect);

router.post('/', restrictTo('Super_Admin', 'Senior_Engineer'), secretController.createSecret);
router.get('/project/:projectId', secretController.getProjectSecrets);
router.get('/:id/reveal', secretController.revealSecret);
router.delete('/:id', restrictTo('Super_Admin', 'Senior_Engineer'), secretController.deleteSecret);

module.exports = router;
