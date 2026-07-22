const User = require('../models/User');
const catchAsync = require('../utils/catchAsync');
const logger = require('../config/logger');

exports.updatePassword = catchAsync(async (req, res, next) => {
  const { currentPassword, newPassword } = req.body;

  if (!currentPassword || !newPassword) {
    return res.status(400).json({ status: 'fail', message: 'Please provide current and new password' });
  }

  // Fetch user explicitly with password field
  const user = await User.findById(req.user.id).select('+password');

  // Verify current password
  if (!(await user.comparePassword(currentPassword))) {
    logger.warn(`Failed password update attempt for user: ${user.email}`);
    return res.status(401).json({ status: 'fail', message: 'Incorrect current password' });
  }

  // Set new password and save (triggers pre-save bcrypt hook implicitly)
  user.password = newPassword;
  await user.save();

  logger.info(`Password successfully updated for user: ${user.email}`);

  // Return success
  res.status(200).json({
    status: 'success',
    message: 'Password updated successfully. Please log in again.'
  });
});
