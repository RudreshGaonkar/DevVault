const Secret = require('../models/Secret');
const cryptoService = require('../services/cryptoService');
const catchAsync = require('../utils/catchAsync');
const Log = require('../models/Log');

exports.getProjectSecrets = catchAsync(async (req, res, next) => {
  // req.project was injected by verifyApiKey middleware
  const secretsDoc = await Secret.find({ project: req.project._id });

  const secrets = secretsDoc.map(secret => {
    let value = '';
    try {
      value = cryptoService.decrypt(secret.encryptedValue);
    } catch (e) {
      value = 'Error decrypting value';
    }
    
    return {
      key: secret.key,
      value: value
    };
  });

  // Log external usage
  await Log.create({
    action: 'EXTERNAL_FETCH',
    user: req.apiKeyOwner._id,
    project: req.project._id,
    details: 'Secrets fetched via external API Key',
    metadata: { method: 'API_KEY', keyID: req.apiKeyId },
    ipAddress: req.ip,
    userAgent: 'API_CLIENT_SDK'
  });

  res.status(200).json({
    status: 'success',
    data: { secrets }
  });
});

exports.bootstrapSecrets = catchAsync(async (req, res, next) => {
  // req.project was injected by verifyApiKey middleware
  const secretsDoc = await Secret.find({ project: req.project._id });

  const envMap = {};

  secretsDoc.forEach(secret => {
    try {
      envMap[secret.key] = cryptoService.decrypt(secret.encryptedValue);
    } catch (e) {
      envMap[secret.key] = 'Error decrypting value';
    }
  });

  // Log external bootstrap usage
  await Log.create({
    action: 'EXTERNAL_BOOTSTRAP',
    user: req.apiKeyOwner._id, 
    project: req.project._id,
    details: 'Zero-Env bootstrap fetched via external API Key',
    metadata: { method: 'API_KEY', keyID: req.apiKeyId },
    ipAddress: req.ip,
    userAgent: 'ZERO_ENV_LOADER'
  });

  // Return exactly the flat object, so developers can iterate top-level keys
  res.status(200).json(envMap);
});
