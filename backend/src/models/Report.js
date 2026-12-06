const mongoose = require('mongoose')

const ReportSchema = new mongoose.Schema({
  reporter: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Account',
    required: true
  },
  project: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Project',
    required: true
  },
  reason: {
    type: String,
    enum: ['scam', 'inappropriate', 'misleading', 'duplicate', 'spam', 'other'],
    required: true
  },
  details: {
    type: String,
    default: '',
    trim: true
  },
  status: {
    type: String,
    enum: ['pending', 'resolved', 'dismissed'],
    default: 'pending'
  },
  resolutionNote: {
    type: String,
    default: ''
  },
  resolvedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Account',
    default: null
  },
  resolvedAt: {
    type: Date,
    default: null
  }
}, { timestamps: true })

module.exports = mongoose.model('Report', ReportSchema)
