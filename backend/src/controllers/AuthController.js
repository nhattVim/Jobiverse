const Account = require('../models/Account')
const bcrypt = require('bcryptjs')
const crypto = require('crypto')
const jwt = require('jsonwebtoken')
const { OAuth2Client } = require('google-auth-library')
const fs = require('fs')
const axios = require('axios')
const path = require('path')

const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID)
const JWT_SECRET = process.env.JWT_SECRET
const DefaultAvatar = fs.readFileSync(path.join(__dirname, '../../public', 'default-avatar.png'))
const ALLOWED_PUBLIC_ROLES = ['student', 'employer']

const getCookieOptions = (req) => {
  const isHttps = process.env.NODE_ENV === 'production' || Boolean(req?.secure) || req?.headers?.['x-forwarded-proto'] === 'https'
  return {
    httpOnly: true,
    secure: isHttps,
    sameSite: isHttps ? 'none' : 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000
  }
}

class AuthController {
  // [POST] /register
  register = async (req, res) => {
    try {
      const { authProvider } = req.body
      if (authProvider === 'local') {
        return this.registerLocal(req, res)
      } else if (authProvider === 'google') {
        return this.registerGoogle(req, res)
      } else {
        return res.status(400).json({ message: 'Phương thức đăng ký không hợp lệ' })
      }
    } catch (err) {
      res.status(500).json({ message: 'Lỗi khi tạo tài khoản: ' + err.message })
    }
  }

  // handle register for local account
  registerLocal = async (req, res) => {
    const { role, email, password, phoneNumber } = req.body
    const trimmedEmail = email?.trim().toLowerCase()
    const trimmedPhone = phoneNumber?.trim()
    if (!trimmedEmail || !trimmedPhone || !password || !role) {
      return res.status(400).json({ message: 'Thiếu thông tin bắt buộc' })
    }
    if (!ALLOWED_PUBLIC_ROLES.includes(role)) {
      return res.status(403).json({ message: 'Loại tài khoản không hợp lệ' })
    }
    if (password.length < 6) {
      return res.status(400).json({ message: 'Mật khẩu phải có ít nhất 6 ký tự' })
    }

    const [emailExists, phoneExists] = await Promise.all([
      Account.findOne({ email: trimmedEmail, deleted: false }),
      Account.findOne({ phoneNumber: trimmedPhone, deleted: false })
    ])
    if (emailExists) return res.status(400).json({ message: 'Email đã được sử dụng' })
    if (phoneExists) return res.status(400).json({ message: 'Số điện thoại đã được sử dụng' })

    const avatar = req.file
      ? { data: req.file.buffer, contentType: req.file.mimetype }
      : { data: DefaultAvatar, contentType: 'image/png' }

    const account = await Account.create({
      role,
      email: trimmedEmail,
      password,
      phoneNumber: trimmedPhone,
      authProvider: 'local',
      avatar
    })

    return res.status(201).json({ message: 'Tạo tài khoản thành công', accountID: account._id })
  }

  // handle register for Google account
  registerGoogle = async (req, res) => {
    const { ggToken, role } = req.body
    if (!ggToken || !role) return res.status(400).json({ message: 'Thiếu thông tin bắt buộc' })
    if (!ALLOWED_PUBLIC_ROLES.includes(role)) {
      return res.status(403).json({ message: 'Loại tài khoản không hợp lệ' })
    }

    const ticket = await client.verifyIdToken({ idToken: ggToken, audience: process.env.GOOGLE_CLIENT_ID })
    const payload = ticket.getPayload()
    const { email, picture } = payload

    let account = await Account.findOne({ email: email.toLowerCase(), deleted: false })
    if (!account) {
      const avatar = await this.fetchImage(picture)
      account = await Account.create({
        role,
        email: email.toLowerCase(),
        password: null,
        phoneNumber: null,
        authProvider: 'google',
        avatar
      })
    }

    this.createAndSetToken(req, res, account)
    res.json({ message: 'Đăng ký bằng Google thành công' })
  }

  // [POST] /login
  login = async (req, res) => {
    try {
      const { authProvider } = req.body
      if (authProvider === 'local') {
        return this.loginLocal(req, res)
      } else if (authProvider === 'google') {
        return this.loginGoogle(req, res)
      } else {
        return res.status(400).json({ message: 'Phương thức đăng nhập không hợp lệ' })
      }
    } catch (err) {
      res.status(500).json({ message: 'Lỗi khi đăng nhập', error: err.message })
    }
  }

  // handle login for local account
  loginLocal = async (req, res) => {
    const { emailOrPhone, password } = req.body
    if (!emailOrPhone || !password) return res.status(400).json({ message: 'Thiếu thông tin bắt buộc' })

    const trimmed = emailOrPhone.trim()
    const isEmail = trimmed.includes('@')
    const account = await Account.findOne({
      [isEmail ? 'email' : 'phoneNumber']: isEmail ? trimmed.toLowerCase() : trimmed
    })

    if (!account) return res.status(404).json({ message: 'Tài khoản không tồn tại' })
    if (account.deleted) {
      return res.status(403).json({
        message: account.lockReason
          ? `Tài khoản đã bị khóa: ${account.lockReason}`
          : 'Tài khoản đã bị khóa hoặc vô hiệu hóa'
      })
    }
    if (!account.password) return res.status(400).json({ message: 'Tài khoản này đăng nhập bằng Google và chưa thiết lập mật khẩu' })

    const match = await bcrypt.compare(password, account.password)
    if (!match) return res.status(401).json({ message: 'Sai mật khẩu' })

    this.createAndSetToken(req, res, account)
    res.json({ message: 'Đăng nhập thành công' })
  }

  // handle login for Google account
  loginGoogle = async (req, res) => {
    const { ggToken } = req.body
    if (!ggToken) return res.status(400).json({ message: 'Thiếu token Google' })

    const ticket = await client.verifyIdToken({ idToken: ggToken, audience: process.env.GOOGLE_CLIENT_ID })
    const { email } = ticket.getPayload()

    const account = await Account.findOne({ email: email.toLowerCase() })
    if (!account) return res.status(401).json({ message: 'Tài khoản Google chưa đăng ký' })
    if (account.deleted) {
      return res.status(403).json({
        message: account.lockReason
          ? `Tài khoản đã bị khóa: ${account.lockReason}`
          : 'Tài khoản đã bị khóa hoặc vô hiệu hóa'
      })
    }

    this.createAndSetToken(req, res, account)
    res.json({ message: 'Đăng nhập Google thành công' })
  }

  // [POST] /forgot-password
  forgotPassword = async (req, res) => {
    try {
      const email = req.body.email?.trim().toLowerCase()
      if (!email) return res.status(400).json({ message: 'Vui lòng nhập email của bạn' })

      const account = await Account.findOne({ email, deleted: false })
      if (!account) {
        return res.status(404).json({ message: 'Không tìm thấy tài khoản với email này' })
      }

      const code = String(crypto.randomInt(100000, 999999))
      account.resetPasswordCode = await bcrypt.hash(code, 8)
      account.resetPasswordExpires = new Date(Date.now() + 15 * 60 * 1000)
      await account.save()

      // In production integrate an SMTP mailer; in non-prod return devCode for immediate testing
      const response = {
        message: 'Mã xác nhận đặt lại mật khẩu đã được tạo và có hiệu lực trong 15 phút.'
      }
      if (process.env.NODE_ENV !== 'production') {
        response.devResetCode = code
      }
      return res.status(200).json(response)
    } catch (err) {
      return res.status(500).json({ message: 'Lỗi xử lý yêu cầu đặt lại mật khẩu', error: err.message })
    }
  }

  // [POST] /reset-password
  resetPassword = async (req, res) => {
    try {
      const { email, code, newPassword } = req.body
      const trimmedEmail = email?.trim().toLowerCase()
      if (!trimmedEmail || !code || !newPassword) {
        return res.status(400).json({ message: 'Vui lòng điền đầy đủ email, mã xác nhận và mật khẩu mới' })
      }
      if (newPassword.length < 6) {
        return res.status(400).json({ message: 'Mật khẩu mới phải có ít nhất 6 ký tự' })
      }

      const account = await Account.findOne({ email: trimmedEmail, deleted: false })
      if (!account || !account.resetPasswordCode || !account.resetPasswordExpires) {
        return res.status(400).json({ message: 'Yêu cầu đặt lại mật khẩu không hợp lệ hoặc đã hết hạn' })
      }
      if (account.resetPasswordExpires < new Date()) {
        return res.status(400).json({ message: 'Mã xác nhận đã hết hạn, vui lòng yêu cầu mã mới' })
      }

      const validCode = await bcrypt.compare(String(code).trim(), account.resetPasswordCode)
      if (!validCode) {
        return res.status(400).json({ message: 'Mã xác nhận không chính xác' })
      }

      account.password = newPassword
      account.resetPasswordCode = null
      account.resetPasswordExpires = null
      await account.save()

      return res.status(200).json({ message: 'Đặt lại mật khẩu thành công. Bạn có thể đăng nhập ngay.' })
    } catch (err) {
      return res.status(500).json({ message: 'Lỗi đặt lại mật khẩu', error: err.message })
    }
  }

  // [POST] /logout
  logout = async (req, res) => {
    try {
      const opts = getCookieOptions(req)
      res.clearCookie('token', {
        httpOnly: opts.httpOnly,
        secure: opts.secure,
        sameSite: opts.sameSite
      })
      res.json({ message: 'Đăng xuất thành công' })
    } catch (err) {
      res.status(500).json({ message: 'Lỗi khi đăng xuất', error: err.message })
    }
  }

  // create and set JWT token in cookie
  createAndSetToken = (req, res, account) => {
    const token = jwt.sign({ id: account._id, type: account.role }, JWT_SECRET, { expiresIn: '7d' })
    res.cookie('token', token, getCookieOptions(req))
  }

  // fetch image from URL and return as Buffer
  fetchImage = async (url) => {
    try {
      const response = await axios.get(url, { responseType: 'arraybuffer' })
      return {
        data: Buffer.from(response.data, 'binary'),
        contentType: response.headers['content-type']
      }
    } catch {
      return { data: DefaultAvatar, contentType: 'image/png' }
    }
  }
}

module.exports = new AuthController()
