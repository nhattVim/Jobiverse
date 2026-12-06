const mongoose = require('mongoose')
const bcrypt = require('bcryptjs')

const AccountSchema = new mongoose.Schema({
  role: {
    type: String,
    enum: ['student', 'employer', 'admin'],
    required: true
  },
  authProvider: {
    type: String,
    enum: ['local', 'google'],
    required: true
  },
  email: {
    type: String,
    unique: true
  },
  avatar: {
    data: Buffer,
    contentType: String
  },
  phoneNumber: {
    type: String,
    trim: true
  },
  password: String,
  deleted: {
    type: Boolean,
    default: false
  },
  lockReason: {
    type: String,
    default: ''
  },
  profile: {
    type: Boolean,
    default: false
  },
  resetPasswordCode: {
    type: String,
    default: null
  },
  resetPasswordExpires: {
    type: Date,
    default: null
  }
}, { timestamps: true })

// Middleware to check before validating
AccountSchema.pre('validate', function (next) {
  if (this.authProvider === 'local' && !this.password) {
    this.invalidate('password', 'Password is required for local accounts')
  }
  next()
})

// Hash password before saving
AccountSchema.pre('save', async function (next) {
  if (this.isModified('password') && this.password) {
    this.password = await bcrypt.hash(this.password, 10)
  }
  next()
})

// Hide sensitive fields when converting to JSON
AccountSchema.methods.toJSON = function () {
  const obj = this.toObject()
  delete obj.password
  delete obj.resetPasswordCode
  delete obj.resetPasswordExpires
  return obj
}

module.exports = mongoose.model('Account', AccountSchema)
