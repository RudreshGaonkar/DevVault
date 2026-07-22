const Project = require('../models/Project');
const catchAsync = require('../utils/catchAsync');
const logger = require('../config/logger');

/**
 * Create a new project
 */
exports.createProject = catchAsync(async (req, res, next) => {
  const { name, description } = req.body;

  const project = await Project.create({
    name,
    description,
    owner: req.user.id,
    members: [{ user: req.user.id, role: 'Super_Admin' }]
  });

  logger.info(`Project created: ${name} by ${req.user.email}`);

  res.status(201).json({
    status: 'success',
    data: { project }
  });
});

/**
 * Get all projects where the user is a member
 */
exports.getAllProjects = catchAsync(async (req, res, next) => {
  let query = {};
  if (req.user.role !== 'Super_Admin') {
    query = { 'members.user': req.user.id };
  }

  const projects = await Project.find(query).populate('owner', 'name email');

  res.status(200).json({
    status: 'success',
    results: projects.length,
    data: { projects }
  });
});

/**
 * Get dashboard aggregated stats
 */
exports.getDashboardStats = catchAsync(async (req, res, next) => {
  let query = {};
  if (req.user.role !== 'Super_Admin') {
    query = { 'members.user': req.user.id };
  }

  // Find all authorized projects
  const projects = await Project.find(query).select('_id apiKeys');
  
  const totalProjects = projects.length;
  
  // Calculate total active API keys
  let totalKeys = 0;
  const projectIds = [];
  projects.forEach(p => {
    projectIds.push(p._id);
    if (p.apiKeys) {
      totalKeys += p.apiKeys.length;
    }
  });

  // Calculate total secrets associated with authorized projects
  const Secret = require('../models/Secret');
  const totalSecrets = await Secret.countDocuments({ project: { $in: projectIds } });

  res.status(200).json({
    status: 'success',
    data: {
      stats: {
        totalProjects,
        totalSecrets,
        totalKeys
      }
    }
  });
});

/**
 * Get single project detail
 */
exports.getProject = catchAsync(async (req, res, next) => {
  const project = await Project.findById(req.params.id)
    .populate('members.user', 'name email role')
    .populate('owner', 'name email');

  if (!project) {
    return res.status(404).json({ status: 'fail', message: 'Project not found' });
  }

  // Check if user is a member
  const isMember = project.members.some(m => m.user._id.toString() === req.user.id);
  if (!isMember && req.user.role !== 'Super_Admin') {
    return res.status(403).json({ status: 'fail', message: 'You are not a member of this project' });
  }

  res.status(200).json({
    status: 'success',
    data: { project }
  });
});

/**
 * Add a member to a project
 */
exports.addMember = catchAsync(async (req, res, next) => {
  const { userId, role } = req.body;
  const project = await Project.findById(req.params.id);

  if (!project) {
    return res.status(404).json({ status: 'fail', message: 'Project not found' });
  }

  // Check if current user is admin of this project
  const currentMember = project.members.find(m => m.user.toString() === req.user.id);
  if ((!currentMember || currentMember.role !== 'Super_Admin') && req.user.role !== 'Super_Admin') {
    return res.status(403).json({ status: 'fail', message: 'Only project admins can add members' });
  }

  project.members.push({ user: userId, role });
  await project.save();

  logger.info(`User ${userId} added to project ${project.name} as ${role}`);

  res.status(200).json({
    status: 'success',
    data: { project }
  });
});

/**
 * Remove a member from a project
 */
exports.removeMember = catchAsync(async (req, res, next) => {
  const { userId } = req.params; // Using params for user ID /api/projects/:id/members/:userId
  const project = await Project.findById(req.params.id);

  if (!project) {
    return res.status(404).json({ status: 'fail', message: 'Project not found' });
  }

  // Check if current user is admin of this project
  const currentMember = project.members.find(m => m.user.toString() === req.user.id);
  if ((!currentMember || currentMember.role !== 'Super_Admin') && req.user.role !== 'Super_Admin') {
    return res.status(403).json({ status: 'fail', message: 'Only project admins can remove members' });
  }

  // Prevent removing the owner
  if (project.owner.toString() === userId) {
    return res.status(400).json({ status: 'fail', message: 'Cannot remove the project owner' });
  }

  project.members = project.members.filter(m => m.user.toString() !== userId);
  await project.save();

  logger.info(`User ${userId} removed from project ${project.name}`);

  res.status(200).json({
    status: 'success',
    data: { project }
  });
});

/**
 * Generate a new API Key for a project
 */
exports.generateApiKey = catchAsync(async (req, res, next) => {
  const { name } = req.body;
  if (!name) return res.status(400).json({ status: 'fail', message: 'API Key name is required' });

  const project = await Project.findById(req.params.id);
  if (!project) return res.status(404).json({ status: 'fail', message: 'Project not found' });

  // Only project admin or system admin can generate keys
  const currentMember = project.members.find(m => m.user.toString() === req.user.id);
  // Actually, project routes already restricts to admin or Senior_Engineer, but let's make sure they are in the project
  if ((!currentMember || currentMember.role !== 'Super_Admin') && req.user.role !== 'Super_Admin') {
    return res.status(403).json({ status: 'fail', message: 'Only project admins can generate API keys' });
  }

  // Generate tokens
  const crypto = require('crypto');
  const bcrypt = require('bcryptjs');

  const randomString = crypto.randomBytes(32).toString('hex');
  const apiKey = `dv_live_${project._id}_${randomString}`;

  // We hash just the randomString part or the whole key? Let's hash the randomString part for security, but the verify middleware must do the exact same check.
  const salt = await bcrypt.genSalt(10);
  const keyHash = await bcrypt.hash(randomString, salt);

  project.apiKeys.push({
    name,
    keyHash,
    createdBy: req.user.id
  });
  await project.save();

  logger.info(`API Key '${name}' generated for project ${project.name} by ${req.user.email}`);

  // Return the raw key ONLY ONCE
  res.status(201).json({
    status: 'success',
    data: { apiKey }
  });
});

/**
 * Revoke an API Key
 */
exports.revokeApiKey = catchAsync(async (req, res, next) => {
  const { keyId } = req.params;
  const project = await Project.findById(req.params.id);

  if (!project) return res.status(404).json({ status: 'fail', message: 'Project not found' });

  const currentMember = project.members.find(m => m.user.toString() === req.user.id);
  if ((!currentMember || currentMember.role !== 'Super_Admin') && req.user.role !== 'Super_Admin') {
    return res.status(403).json({ status: 'fail', message: 'Only project admins can revoke API keys' });
  }

  project.apiKeys = project.apiKeys.filter(k => k._id.toString() !== keyId);
  await project.save();

  logger.info(`API Key revoked for project ${project.name} by ${req.user.email}`);

  res.status(204).json({
    status: 'success',
    data: null
  });
});
