const mongoose = require('mongoose')

const ContactMessageSchema = new mongoose.Schema({
  fullName: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    trim: true,
    lowercase: true
  },
  subject: {
    type: String,
    required: true,
    trim: true
  },
  message: {
    type: String,
    required: true,
    trim: true
  },
  status: {
    type: String,
    enum: ['new', 'replied', 'resolved'],
    default: 'new'
  },
  adminReply: {
    type: String,
    default: ''
  },
  repliedAt: {
    type: Date,
    default: null
  }
}, { timestamps: true })

module.exports = mongoose.model('ContactMessage', ContactMessageSchema)
