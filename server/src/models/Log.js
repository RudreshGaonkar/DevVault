const mongoose = require('mongoose');

const logSchema = new mongoose.Schema({
  action: {
    type: String,
    required: true,
    enum: ['CREATE_SECRET', 'UPDATE_SECRET', 'DELETE_SECRET', 'VIEW_SECRET', 'LOGIN', 'LOGOUT', 'PROJECT_CREATE', 'PROJECT_UPDATE', 'PROJECT_DELETE', 'EXTERNAL_FETCH', 'EXTERNAL_BOOTSTRAP']
  },
  user: {
    type: mongoose.Schema.ObjectId,
    ref: 'User',
    required: true
  },
  project: {
    type: mongoose.Schema.ObjectId,
    ref: 'Project'
  },
  secret: {
    type: mongoose.Schema.ObjectId,
    ref: 'Secret'
  },
  details: {
    type: String
  },
  metadata: {
    type: mongoose.Schema.Types.Mixed
  },
  ipAddress: String,
  userAgent: String
}, {
  timestamps: { createdAt: true, updatedAt: false }
});

const Log = mongoose.model('Log', logSchema);
module.exports = Log;
