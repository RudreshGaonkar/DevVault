const Secret = require('../models/Secret');
const Log = require('../models/Log');
const cryptoService = require('../services/cryptoService');
const catchAsync = require('../utils/catchAsync');
const logger = require('../config/logger');

/**
 * Create a new secret (Encrypted)
 */
exports.createSecret = catchAsync(async (req, res, next) => {
  const { key, value, projectId, tags } = req.body;

  // GOD MODE: Super_Admin bypasses project membership checks.
  // All other roles must be an active member of the target project.
  if (req.user.role !== 'Super_Admin') {
    const Project = require('../models/Project');
    const project = await Project.findOne({
      _id: projectId,
      'members.user': req.user.id
    });
    if (!project) {
      return res.status(403).json({
        status: 'fail',
        message: 'Access denied: you are not a member of this project'
      });
    }
  }

  // Fetch existing secrets and check for duplicate plaintext key manually
  // because random encryption IV bypasses MongoDB's unique index on the 'key' field
  const existingSecrets = await Secret.find({ project: projectId });
  const isDuplicate = existingSecrets.some(sec => sec.key === key);
  if (isDuplicate) {
    return res.status(400).json({
      status: 'fail',
      message: 'A secret with this identifier already exists in the project'
    });
  }

  // Encrypt the value before saving
  const encryptedValue = cryptoService.encrypt(value);

  const secret = await Secret.create({
    key,
    encryptedValue,
    project: projectId,
    createdBy: req.user.id,
    tags
  });

  // Audit Log
  await Log.create({
    action: 'CREATE_SECRET',
    user: req.user.id,
    project: projectId,
    secret: secret._id,
    details: `Secret created: ${key}`,
    ipAddress: req.ip,
    userAgent: req.headers['user-agent']
  });

  logger.info(`Secret '${key}' created in project ${projectId} by ${req.user.email}`);

  res.status(201).json({
    status: 'success',
    data: { 
      secret: {
        id: secret._id,
        key: secret.key,
        project: secret.project,
        tags: secret.tags,
        createdAt: secret.createdAt
      }
    }
  });
});

/**
 * Get all secrets for a project (Decrypted values for frontend to mask)
 */
exports.getProjectSecrets = catchAsync(async (req, res, next) => {
  const secretsDoc = await Secret.find({ project: req.params.projectId })
    .populate('createdBy', 'name email');

  const secrets = secretsDoc.map(secret => {
    // Convert to plain object to attach decrypted value
    const doc = secret.toObject();
    try {
      doc.value = cryptoService.decrypt(secret.encryptedValue);
    } catch (e) {
      doc.value = 'Error decrypting value';
    }
    // Remove the encrypted payload before sending to frontend
    delete doc.encryptedValue;
    return doc;
  });

  res.status(200).json({
    status: 'success',
    results: secrets.length,
    data: { secrets }
  });
});


/**
 * Reveal a secret (Decrypt)
 */
exports.revealSecret = catchAsync(async (req, res, next) => {
  const secret = await Secret.findById(req.params.id);

  if (!secret) {
    return res.status(404).json({ status: 'fail', message: 'Secret not found' });
  }

  // Decrypt the value
  const plaintextValue = cryptoService.decrypt(secret.encryptedValue);

  // Audit Log
  await Log.create({
    action: 'VIEW_SECRET',
    user: req.user.id,
    project: secret.project,
    secret: secret._id,
    details: `Secret revealed: ${secret.key}`,
    ipAddress: req.ip,
    userAgent: req.headers['user-agent']
  });

  logger.info(`Secret '${secret.key}' accessed by ${req.user.email}`);

  res.status(200).json({
    status: 'success',
    data: {
      key: secret.key,
      value: plaintextValue
    }
  });
});

/**
 * Delete a secret
 */
exports.deleteSecret = catchAsync(async (req, res, next) => {
  const secret = await Secret.findByIdAndDelete(req.params.id);

  if (!secret) {
    return res.status(404).json({ status: 'fail', message: 'Secret not found' });
  }

  // Audit Log
  await Log.create({
    action: 'DELETE_SECRET',
    user: req.user.id,
    project: secret.project,
    details: `Secret deleted: ${secret.key}`,
    ipAddress: req.ip,
    userAgent: req.headers['user-agent']
  });

  logger.info(`Secret '${secret.key}' deleted by ${req.user.email}`);

  res.status(204).json({
    status: 'success',
    data: null
  });
});
