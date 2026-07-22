const express = require('express');
const adminController = require('../controllers/adminController');
const { protect } = require('../middleware/auth');
const { restrictTo } = require('../middleware/rbac');

const router = express.Router();

// Only system-wide admins can access these
router.use(protect);
router.use(restrictTo('Super_Admin'));

router.get('/logs', adminController.getAllLogs);
router.route('/users')
  .get(adminController.getAllUsers)
  .post(adminController.createUser);

router.route('/users/:id')
  .patch(adminController.updateUser)
  .delete(adminController.deleteUser);

module.exports = router;
