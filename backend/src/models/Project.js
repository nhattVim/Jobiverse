const mongoose = require('mongoose')

const ProjectSchema = new mongoose.Schema({
  account: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Account',
    required: true
  },
  title: String,
  description: String,
  location: {
    province: String,
    district: String,
    ward: String
  },
  major: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Major'
  }],
  specialization: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Specialization'
  }],
  content: String,
  workingTime: String,
  status: {
    type: String,
    enum: ['open', 'closed', 'in-progress'],
    default: 'open'
  },
  approvalStatus: {
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: 'approved'
  },
  rejectionReason: {
    type: String,
    default: ''
  },
  isFeatured: {
    type: Boolean,
    default: false
  },
  education: {
    type: String,
    default: ''
  },
  gpa: {
    type: String,
    default: ''
  },
  viewsCount: {
    type: Number,
    default: 0
  },
  applicants: [{
    _id: false,
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
      required: true
    },
    cv: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'CV',
      required: true
    },
    cvType: String,
    coverLetter: String,
    status: {
      type: String,
      enum: ['pending', 'reviewing', 'interviewing', 'rejected', 'accepted', 'invited', 'declinedInvitation'],
      default: 'pending'
    },
    interviewDate: Date,
    interviewLocation: String,
    employerNote: String,
    appliedAt: {
      type: Date,
      default: Date.now
    }
  }],
  salary: Number,
  expRequired: Number,
  deadline: Date,
  hiringCount: {
    type: Number,
    default: 1
  },
  workType: {
    type: String,
    enum: ['online', 'offline'],
    default: 'online'
  }
}, { timestamps: true })

module.exports = mongoose.model('Project', ProjectSchema)
