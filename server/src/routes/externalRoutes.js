const express = require('express');
const externalController = require('../controllers/externalController');
const verifyApiKey = require('../middleware/verifyApiKey');

const router = express.Router();

router.get('/secrets', verifyApiKey, externalController.getProjectSecrets);
router.get('/bootstrap', verifyApiKey, externalController.bootstrapSecrets);

module.exports = router;
