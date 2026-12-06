const jwt = require('jsonwebtoken')
const Account = require('../models/Account')
const JWT_SECRET = process.env.JWT_SECRET

const verifyToken = ([...role]) => {
  return async (req, res, next) => {
    // const token = req.headers.authorization?.split(' ')[1]
    const token = req.cookies.token

    if (!token) return res.status(498).json({ message: 'Invalid Token' })

    try {
      const decoded = jwt.verify(token, JWT_SECRET)
      const account = await Account.findById(decoded.id)
      if (!account || account.deleted) return res.status(498).json({ message: 'Tài khoản không hợp lệ hoặc đã bị khóa' })

      if (role.length > 0 && !role.includes(account.role)) {
        return res.status(403).json({ message: 'Account không có quyền truy cập' })
      }

      req.account = account
      next()
    } catch (err) {
      if (err.name === 'TokenExpiredError') {
        return res.status(498).json({ message: 'Token đã hết hạn' })
      } else {
        return res.status(498).json({ message: 'Token không hợp lệ' })
      }
    }
  }
}

module.exports = verifyToken
