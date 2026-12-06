const express = require('express')
const router = express.Router()
const ContactMessage = require('../models/ContactMessage')
const Newsletter = require('../models/Newsletter')
const Report = require('../models/Report')
const Project = require('../models/Project')
const verifyToken = require('../middlewares/verifyToken')

// [POST] /contacts
router.post('/contacts', async (req, res) => {
  try {
    const { fullName, email, subject, message } = req.body
    if (!fullName?.trim() || !email?.trim() || !subject?.trim() || !message?.trim()) {
      return res.status(400).json({ message: 'Vui lòng điền đầy đủ thông tin liên hệ' })
    }
    const created = await ContactMessage.create({ fullName, email, subject, message })
    res.status(201).json({ message: 'Gửi liên hệ thành công! Chúng tôi sẽ phản hồi sớm nhất.', data: created })
  } catch (err) {
    res.status(500).json({ message: 'Lỗi gửi liên hệ', error: err.message })
  }
})

// [POST] /newsletter
router.post('/newsletter', async (req, res) => {
  try {
    const email = req.body.email?.trim().toLowerCase()
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ message: 'Vui lòng nhập địa chỉ email hợp lệ' })
    }
    const existing = await Newsletter.findOne({ email })
    if (existing) {
      return res.status(200).json({ message: 'Email này đã được đăng ký nhận tin từ Jobiverse.' })
    }
    await Newsletter.create({ email })
    res.status(201).json({ message: 'Đăng ký nhận bản tin thành công!' })
  } catch (err) {
    res.status(500).json({ message: 'Lỗi đăng ký nhận tin', error: err.message })
  }
})

// [POST] /reports
router.post('/reports', verifyToken([]), async (req, res) => {
  try {
    const { projectId, reason, details } = req.body
    if (!projectId || !reason) {
      return res.status(400).json({ message: 'Thiếu thông tin báo cáo' })
    }
    const project = await Project.findById(projectId)
    if (!project) return res.status(404).json({ message: 'Tin tuyển dụng không tồn tại' })

    const existing = await Report.findOne({ reporter: req.account._id, project: projectId, status: 'pending' })
    if (existing) {
      return res.status(400).json({ message: 'Bạn đã gửi báo cáo cho tin tuyển dụng này và đang chờ xử lý.' })
    }

    const report = await Report.create({
      reporter: req.account._id,
      project: projectId,
      reason,
      details: details || ''
    })
    res.status(201).json({ message: 'Đã gửi báo cáo vi phạm tới quản trị viên.', report })
  } catch (err) {
    res.status(500).json({ message: 'Lỗi gửi báo cáo', error: err.message })
  }
})

// [GET] /reports/my
router.get('/reports/my', verifyToken([]), async (req, res) => {
  try {
    const reports = await Report.find({ reporter: req.account._id })
      .populate({ path: 'project', select: 'title status' })
      .sort({ createdAt: -1 })
      .lean()
    res.status(200).json(reports)
  } catch (err) {
    res.status(500).json({ message: 'Lỗi tải danh sách báo cáo', error: err.message })
  }
})

module.exports = router
