const Project = require('../models/Project');
const bcrypt = require('bcryptjs');
const logger = require('../config/logger');

const verifyApiKey = async (req, res, next) => {
  const apiKey = req.headers['x-api-key'];

  if (!apiKey) {
    return res.status(401).json({ status: 'fail', message: 'API Key is missing' });
  }

  // Expecting format: dv_live_[projectId]_[token]
  const parts = apiKey.split('_');
  if (parts.length !== 4 || parts[0] !== 'dv' || parts[1] !== 'live') {
    return res.status(401).json({ status: 'fail', message: 'Invalid API Key format' });
  }

  const projectId = parts[2];
  const token = parts[3];

  try {
    const project = await Project.findById(projectId).populate('apiKeys.createdBy');
    if (!project) {
      return res.status(401).json({ status: 'fail', message: 'Invalid API Key: Project not found' });
    }

    let validKeyId = null;
    let validKeyObj = null;

    // We must compare the token hash
    for (const keyObj of project.apiKeys) {
      const isMatch = await bcrypt.compare(token, keyObj.keyHash);
      if (isMatch) {
        validKeyId = keyObj._id;
        validKeyObj = keyObj;
        break;
      }
    }

    if (!validKeyId) {
      return res.status(401).json({ status: 'fail', message: 'Unauthorized API Key' });
    }

    // Update last used timestamp
    await Project.updateOne(
      { _id: project._id, 'apiKeys._id': validKeyId },
      { $set: { 'apiKeys.$.lastUsedAt': new Date() } }
    );

    // Provide the project context to the next controller
    req.project = project;
    req.apiKeyOwner = validKeyObj.createdBy;
    req.apiKeyId = validKeyObj._id;
    next();
  } catch (err) {
    logger.error('API Key verification error:', err);
    return res.status(500).json({ status: 'error', message: 'Failed to verify API Key' });
  }
};

module.exports = verifyApiKey;
