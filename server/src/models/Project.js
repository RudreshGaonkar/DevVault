const mongoose = require('mongoose');
const logger = require('../config/logger');

const projectSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Project name is required'],
    unique: true,
    trim: true,
    maxlength: [50, 'Project name cannot exceed 50 characters']
  },
  description: {
    type: String,
    maxlength: [200, 'Description cannot exceed 200 characters']
  },
  owner: {
    type: mongoose.Schema.ObjectId,
    ref: 'User',
    required: true
  },
  members: [{
    user: {
      type: mongoose.Schema.ObjectId,
      ref: 'User'
    },
    role: {
      type: String,
      enum: ['Super_Admin', 'Senior_Engineer', 'Software_Engineer'],
      required: true
    }
  }],
  apiKeys: [{
    name: {
      type: String,
      required: true,
      trim: true
    },
    keyHash: {
      type: String,
      required: true
    },
    createdBy: {
      type: mongoose.Schema.ObjectId,
      ref: 'User',
      required: true
    },
    createdAt: {
      type: Date,
      default: Date.now
    },
    lastUsedAt: {
      type: Date
    }
  }]
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Log project creation
projectSchema.post('save', function(doc) {
  logger.info(`Project created/updated: ${doc.name} (ID: ${doc._id})`);
});

const Project = mongoose.model('Project', projectSchema);
module.exports = Project;
