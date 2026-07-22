const mongoose = require('mongoose');
const logger = require('../config/logger');
const cryptoService = require('../services/cryptoService');

const secretSchema = new mongoose.Schema({
  key: {
    type: String,
    required: [true, 'Secret key name is required'],
    trim: true
  },
  encryptedValue: {
    type: String,
    required: [true, 'Encrypted value is required']
  },
  project: {
    type: mongoose.Schema.ObjectId,
    ref: 'Project',
    required: [true, 'Secret must belong to a project']
  },
  createdBy: {
    type: mongoose.Schema.ObjectId,
    ref: 'User',
    required: true
  },
  version: {
    type: Number,
    default: 1
  },
  tags: [String]
}, {
  timestamps: true
});

// Compound index to ensure uniqueness of keys within a project
secretSchema.index({ project: 1, key: 1 }, { unique: true });

// Pre-save middleware to encrypt key names (obfuscation)
secretSchema.pre('save', function() {
  if (this.isModified('key') && !this.key.startsWith('ENC:')) {
    this.key = 'ENC:' + cryptoService.encrypt(this.key);
  }
});

// Decrypt key after fetching from DB
secretSchema.post('init', function(doc) {
  if (doc.key && doc.key.startsWith('ENC:')) {
    try {
      doc.key = cryptoService.decrypt(doc.key.slice(4));
    } catch (e) {
      // Leave as is if decryption fails
    }
  }
});

// Log secret activity and decrypt key for the response object
secretSchema.post('save', function(doc) {
  logger.info(`Secret modified: ${doc.key} in Project ${doc.project}`);
  if (doc.key && doc.key.startsWith('ENC:')) {
    try {
      doc.key = cryptoService.decrypt(doc.key.slice(4));
    } catch (e) {
      // Leave as is
    }
  }
});

const Secret = mongoose.model('Secret', secretSchema);
module.exports = Secret;
