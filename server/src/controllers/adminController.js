const User = require('../models/User');
const Log = require('../models/Log');
const Project = require('../models/Project');
const catchAsync = require('../utils/catchAsync');
const logger = require('../config/logger');

/**
 * Get all system logs (Audit Trail)
 */
exports.getAllLogs = catchAsync(async (req, res, next) => {
  const logs = await Log.find()
    .populate('user', 'name email role')
    .populate('project', 'name')
    .sort('-createdAt')
    .limit(100);

  res.status(200).json({
    status: 'success',
    results: logs.length,
    data: { logs }
  });
});

/**
 * Get all users in the system
 */
exports.getAllUsers = catchAsync(async (req, res, next) => {
  const users = await User.find({ role: { $ne: 'Super_Admin' } });

  res.status(200).json({
    status: 'success',
    results: users.length,
    data: { users }
  });
});

/**
 * Update user role or status
 */
exports.updateUser = catchAsync(async (req, res, next) => {
  // Explicitly check for admin privileges before allowing role changes
  if (req.user.role !== 'Super_Admin') {
    return res.status(403).json({ status: 'fail', message: 'Forbidden. Only administrators can modify users.' });
  }

  const { role, active } = req.body;
  
  const user = await User.findByIdAndUpdate(
    req.params.id, 
    { role, active }, 
    { new: true, runValidators: true }
  );

  if (!user) {
    return res.status(404).json({ status: 'fail', message: 'User not found' });
  }

  logger.info(`User ${user.email} updated by admin ${req.user.email}`);

  res.status(200).json({
    status: 'success',
    data: { user }
  });
});

/**
 * Admin directly creates a new user
 */
exports.createUser = catchAsync(async (req, res, next) => {
  if (req.user.role !== 'Super_Admin') {
    return res.status(403).json({ status: 'fail', message: 'Forbidden. Only administrators can create users.' });
  }

  const { name, email, password, role } = req.body;

  const newUser = await User.create({
    name,
    email,
    password,
    role
  });

  logger.info(`Admin ${req.user.email} created new user: ${email} with role: ${role}`);

  res.status(201).json({
    status: 'success',
    data: { user: newUser }
  });
});

/**
 * Delete a user from the system
 */
exports.deleteUser = catchAsync(async (req, res, next) => {
  if (req.user.role !== 'Super_Admin') {
    return res.status(403).json({ status: 'fail', message: 'Forbidden. Only administrators can delete users.' });
  }

  const user = await User.findById(req.params.id);

  if (!user) {
    return res.status(404).json({ status: 'fail', message: 'User not found' });
  }

  if (user.role === 'Super_Admin') {
    return res.status(403).json({ status: 'fail', message: 'Cannot delete an administrator account.' });
  }

  // Cascade delete: Remove the user from all project 'members' arrays
  await Project.updateMany({}, { $pull: { members: { user: req.params.id } } });

  await user.deleteOne();

  logger.info(`User ${user.email} (ID: ${user._id}) completely deleted from the system by admin ${req.user.email}`);

  res.status(204).json({
    status: 'success',
    data: null
  });
});
