const Account = require('../models/Account')
const Student = require('../models/Student')
const Employer = require('../models/Employer')
const Project = require('../models/Project')
const Major = require('../models/Major')
const Specialization = require('../models/Specialization')
const Notification = require('../models/Notification')
const Report = require('../models/Report')
const ContactMessage = require('../models/ContactMessage')
const Newsletter = require('../models/Newsletter')
const fs = require('fs')
const path = require('path')
const { getPagination, paginatedResponse } = require('../utils/pagination')

const DefaultAvatar = fs.readFileSync(path.join(__dirname, '../../public', 'default-avatar.png'))

class AdminController {
  // [GET] /admin/stats
  async getDashboardStats(req, res) {
    try {
      const [
        totalAccounts,
        studentCount,
        employerCount,
        adminCount,
        lockedCount,
        totalProjects,
        openProjects,
        pendingProjects,
        closedProjects,
        pendingEmployers,
        verifiedEmployers,
        pendingReports,
        unreadContacts,
        newsletterCount,
        recentAccounts,
        recentProjects,
        projectAppsAgg,
        majorBreakdown
      ] = await Promise.all([
        Account.countDocuments({}),
        Account.countDocuments({ role: 'student', deleted: false }),
        Account.countDocuments({ role: 'employer', deleted: false }),
        Account.countDocuments({ role: 'admin', deleted: false }),
        Account.countDocuments({ deleted: true }),
        Project.countDocuments({}),
        Project.countDocuments({ status: 'open', approvalStatus: { $ne: 'rejected' } }),
        Project.countDocuments({ approvalStatus: 'pending' }),
        Project.countDocuments({ status: 'closed' }),
        Employer.countDocuments({ $or: [{ verificationStatus: 'pending' }, { verificationStatus: { $exists: false } }] }),
        Employer.countDocuments({ verificationStatus: 'verified' }),
        Report.countDocuments({ status: 'pending' }),
        ContactMessage.countDocuments({ status: 'new' }),
        Newsletter.countDocuments({ active: true }),
        Account.find({}).select('email role authProvider deleted createdAt').sort({ createdAt: -1 }).limit(6).lean(),
        Project.find({}).select('title status approvalStatus workType salary createdAt applicants').sort({ createdAt: -1 }).limit(6).lean(),
        Project.aggregate([
          { $unwind: { path: '$applicants', preserveNullAndEmptyArrays: false } },
          { $group: { _id: '$applicants.status', count: { $sum: 1 } } }
        ]),
        Project.aggregate([
          { $unwind: '$major' },
          { $group: { _id: '$major', count: { $sum: 1 } } },
          { $sort: { count: -1 } },
          { $limit: 6 },
          { $lookup: { from: 'majors', localField: '_id', foreignField: '_id', as: 'majorInfo' } },
          { $unwind: { path: '$majorInfo', preserveNullAndEmptyArrays: true } },
          { $project: { name: { $ifNull: ['$majorInfo.name', 'Khác'] }, count: 1 } }
        ])
      ])

      const applicationFunnel = {
        total: 0,
        pending: 0,
        reviewing: 0,
        interviewing: 0,
        accepted: 0,
        rejected: 0,
        invited: 0
      }
      for (const row of projectAppsAgg) {
        applicationFunnel.total += row.count
        if (row._id in applicationFunnel) applicationFunnel[row._id] = row.count
      }

      res.status(200).json({
        accounts: { total: totalAccounts, student: studentCount, employer: employerCount, admin: adminCount, locked: lockedCount },
        projects: { total: totalProjects, open: openProjects, pending: pendingProjects, closed: closedProjects },
        employers: { pendingVerification: pendingEmployers, verified: verifiedEmployers },
        moderation: { pendingReports, unreadContacts, newsletterCount },
        applicationFunnel,
        majorBreakdown,
        recentAccounts,
        recentProjects: recentProjects.map(p => ({
          _id: p._id,
          title: p.title,
          status: p.status,
          approvalStatus: p.approvalStatus || 'approved',
          workType: p.workType,
          salary: p.salary,
          applicantCount: p.applicants?.length || 0,
          createdAt: p.createdAt
        }))
      })
    } catch (err) {
      res.status(500).json({ message: 'Lỗi tải thống kê hệ thống', error: err.message })
    }
  }

  // [GET] /admin/accounts
  async getAccounts(req, res) {
    try {
      const { search, role, status } = req.query
      const pagination = getPagination(req.query)

      const filter = {}
      if (role && role !== 'all') filter.role = role
      if (status === 'active') filter.deleted = false
      else if (status === 'locked') filter.deleted = true
      if (search) {
        const regex = new RegExp(search.trim(), 'i')
        filter.$or = [{ email: regex }, { phoneNumber: regex }]
      }

      const [total, accounts] = await Promise.all([
        Account.countDocuments(filter),
        Account.find(filter)
          .select('-password -avatar -__v -resetPasswordCode -resetPasswordExpires')
          .sort({ createdAt: -1 })
          .skip(pagination.skip)
          .limit(pagination.limit)
          .lean()
      ])

      const accountIds = accounts.map(a => a._id)
      const [students, employers] = await Promise.all([
        Student.find({ account: { $in: accountIds } }).select('account name university mssv').lean(),
        Employer.find({ account: { $in: accountIds } }).select('account companyName verificationStatus industry prove').lean()
      ])

      const studentMap = new Map(students.map(s => [s.account.toString(), s]))
      const employerMap = new Map(employers.map(e => [e.account.toString(), e]))

      const enriched = accounts.map(acc => {
        const id = acc._id.toString()
        const studentProfile = studentMap.get(id)
        const employerProfile = employerMap.get(id)
        return {
          ...acc,
          displayName: acc.role === 'admin'
            ? 'Quản trị viên'
            : studentProfile?.name || employerProfile?.companyName || 'Chưa cập nhật hồ sơ',
          profileDetail: studentProfile || employerProfile || null
        }
      })

      res.status(200).json(paginatedResponse(enriched, total, pagination))
    } catch (err) {
      res.status(500).json({ message: 'Lỗi tải danh sách tài khoản', error: err.message })
    }
  }

  // [POST] /admin/accounts
  async createAccount(req, res) {
    try {
      const { email, phoneNumber, password, role } = req.body
      const trimmedEmail = email?.trim().toLowerCase()
      if (!trimmedEmail || !password || !role) {
        return res.status(400).json({ message: 'Vui lòng nhập email, mật khẩu và vai trò' })
      }
      if (!['student', 'employer', 'admin'].includes(role)) {
        return res.status(400).json({ message: 'Vai trò không hợp lệ' })
      }
      const existing = await Account.findOne({ email: trimmedEmail })
      if (existing) return res.status(400).json({ message: 'Email đã tồn tại trong hệ thống' })

      const account = await Account.create({
        email: trimmedEmail,
        phoneNumber: phoneNumber?.trim() || undefined,
        password,
        role,
        authProvider: 'local',
        profile: role === 'admin',
        avatar: { data: DefaultAvatar, contentType: 'image/png' }
      })
      res.status(201).json({ message: 'Tạo tài khoản thành công', account })
    } catch (err) {
      res.status(500).json({ message: 'Lỗi tạo tài khoản', error: err.message })
    }
  }

  // [PUT] /admin/accounts/:id/role
  async updateAccountRole(req, res) {
    try {
      const { role } = req.body
      if (!['student', 'employer', 'admin'].includes(role)) {
        return res.status(400).json({ message: 'Vai trò không hợp lệ' })
      }
      if (req.params.id === req.account._id.toString() && role !== 'admin') {
        return res.status(400).json({ message: 'Không thể tự hạ quyền tài khoản quản trị đang đăng nhập' })
      }
      const updated = await Account.findByIdAndUpdate(req.params.id, { role }, { new: true }).select('-password -avatar')
      if (!updated) return res.status(404).json({ message: 'Tài khoản không tồn tại' })
      res.status(200).json({ message: 'Cập nhật vai trò thành công', account: updated })
    } catch (err) {
      res.status(500).json({ message: 'Lỗi cập nhật vai trò', error: err.message })
    }
  }

  // [PUT] /admin/accounts/:id/lock
  async toggleAccountLock(req, res) {
    try {
      const { locked, reason } = req.body
      if (req.params.id === req.account._id.toString()) {
        return res.status(400).json({ message: 'Không thể tự khóa tài khoản của chính mình' })
      }
      const updated = await Account.findByIdAndUpdate(
        req.params.id,
        { deleted: Boolean(locked), lockReason: locked ? (reason || 'Vi phạm quy chế hệ thống') : '' },
        { new: true }
      ).select('-password -avatar')
      if (!updated) return res.status(404).json({ message: 'Tài khoản không tồn tại' })

      res.status(200).json({
        message: locked ? 'Đã khóa tài khoản thành công' : 'Đã mở khóa tài khoản thành công',
        account: updated
      })
    } catch (err) {
      res.status(500).json({ message: 'Lỗi cập nhật trạng thái tài khoản', error: err.message })
    }
  }

  // [DELETE] /admin/accounts/:id
  async forceDeleteAccount(req, res) {
    try {
      if (req.params.id === req.account._id.toString()) {
        return res.status(400).json({ message: 'Không thể xóa tài khoản đang đăng nhập' })
      }
      const deleted = await Account.findByIdAndDelete(req.params.id)
      if (!deleted) return res.status(404).json({ message: 'Tài khoản không tồn tại' })
      res.status(200).json({ message: 'Đã xóa vĩnh viễn tài khoản' })
    } catch (err) {
      res.status(500).json({ message: 'Lỗi xóa tài khoản', error: err.message })
    }
  }

  // [GET] /admin/employers
  async getEmployers(req, res) {
    try {
      const { status, search } = req.query
      const filter = {}
      if (status === 'pending') {
        filter.$or = [{ verificationStatus: 'pending' }, { verificationStatus: { $exists: false } }]
      } else if (status && status !== 'all') {
        filter.verificationStatus = status
      }
      if (search) {
        const regex = new RegExp(search.trim(), 'i')
        const searchOr = [{ companyName: regex }, { representativeName: regex }, { industry: regex }, { prove: regex }]
        if (filter.$or) {
          filter.$and = [{ $or: filter.$or }, { $or: searchOr }]
          delete filter.$or
        } else {
          filter.$or = searchOr
        }
      }
      const employers = await Employer.find(filter)
        .populate({ path: 'account', select: 'email phoneNumber deleted createdAt' })
        .sort({ createdAt: -1 })
        .lean()
      res.status(200).json(employers)
    } catch (err) {
      res.status(500).json({ message: 'Lỗi tải danh sách doanh nghiệp', error: err.message })
    }
  }

  // [PUT] /admin/employers/:id/verify
  async verifyEmployer(req, res) {
    try {
      const { verificationStatus, verificationNote } = req.body
      if (!['verified', 'rejected', 'pending'].includes(verificationStatus)) {
        return res.status(400).json({ message: 'Trạng thái xác minh không hợp lệ' })
      }
      const employer = await Employer.findByIdAndUpdate(
        req.params.id,
        {
          verificationStatus,
          verificationNote: verificationNote || '',
          verifiedAt: verificationStatus === 'verified' ? new Date() : null
        },
        { new: true }
      )
      if (!employer) return res.status(404).json({ message: 'Không tìm thấy hồ sơ doanh nghiệp' })

      const msg = verificationStatus === 'verified'
        ? `Doanh nghiệp "${employer.companyName}" đã được xác minh uy tín trên Jobiverse.`
        : verificationStatus === 'rejected'
          ? `Yêu cầu xác minh "${employer.companyName}" bị từ chối${verificationNote ? `: ${verificationNote}` : '.'}`
          : `Trạng thái xác minh "${employer.companyName}" đã chuyển về chờ duyệt.`

      await Notification.create({
        account: employer.account,
        type: 'moderation',
        link: '/set-infomation',
        content: msg
      })

      res.status(200).json({ message: 'Cập nhật xác minh doanh nghiệp thành công', employer })
    } catch (err) {
      res.status(500).json({ message: 'Lỗi xác minh doanh nghiệp', error: err.message })
    }
  }

  // [GET] /admin/projects
  async getProjects(req, res) {
    try {
      const { search, status, approvalStatus } = req.query
      const pagination = getPagination(req.query)

      const filter = {}
      if (status && status !== 'all') filter.status = status
      if (approvalStatus && approvalStatus !== 'all') filter.approvalStatus = approvalStatus
      if (search) {
        const regex = new RegExp(search.trim(), 'i')
        filter.$or = [{ title: regex }, { 'location.province': regex }]
      }

      const [total, projects] = await Promise.all([
        Project.countDocuments(filter),
        Project.find(filter)
          .populate({ path: 'account', select: 'email role deleted' })
          .populate({ path: 'major', select: 'name' })
          .sort({ createdAt: -1 })
          .skip(pagination.skip)
          .limit(pagination.limit)
          .lean()
      ])

      const accountIds = projects.map(p => p.account?._id).filter(Boolean)
      const [students, employers] = await Promise.all([
        Student.find({ account: { $in: accountIds } }).select('account name').lean(),
        Employer.find({ account: { $in: accountIds } }).select('account companyName verificationStatus').lean()
      ])
      const ownerMap = new Map()
      students.forEach(s => ownerMap.set(s.account.toString(), s.name))
      employers.forEach(e => ownerMap.set(e.account.toString(), e.companyName))

      const formatted = projects.map(p => ({
        ...p,
        ownerName: ownerMap.get(p.account?._id?.toString()) || p.account?.email || 'Ẩn danh',
        applicantCount: p.applicants?.length || 0,
        acceptedCount: p.applicants?.filter(a => a.status === 'accepted').length || 0
      }))

      res.status(200).json(paginatedResponse(formatted, total, pagination))
    } catch (err) {
      res.status(500).json({ message: 'Lỗi tải danh sách tin tuyển dụng', error: err.message })
    }
  }

  // [PUT] /admin/projects/:id/moderate
  async moderateProject(req, res) {
    try {
      const { approvalStatus, rejectionReason, status, isFeatured } = req.body
      const update = {}
      if (approvalStatus && ['pending', 'approved', 'rejected'].includes(approvalStatus)) {
        update.approvalStatus = approvalStatus
        update.rejectionReason = approvalStatus === 'rejected' ? (rejectionReason || '') : ''
      }
      if (status && ['open', 'closed', 'in-progress'].includes(status)) update.status = status
      if (typeof isFeatured === 'boolean') update.isFeatured = isFeatured

      const project = await Project.findByIdAndUpdate(req.params.id, update, { new: true })
      if (!project) return res.status(404).json({ message: 'Không tìm thấy tin tuyển dụng' })

      if (approvalStatus) {
        const content = approvalStatus === 'approved'
          ? `Tin tuyển dụng "${project.title}" đã được quản trị viên phê duyệt.`
          : approvalStatus === 'rejected'
            ? `Tin tuyển dụng "${project.title}" không được duyệt${rejectionReason ? `: ${rejectionReason}` : '.'}`
            : `Tin tuyển dụng "${project.title}" đã được chuyển sang trạng thái chờ duyệt.`
        await Notification.create({
          account: project.account,
          type: 'moderation',
          link: `/job-detail/${project._id}`,
          content
        })
      }

      res.status(200).json({ message: 'Cập nhật kiểm duyệt tin thành công', project })
    } catch (err) {
      res.status(500).json({ message: 'Lỗi kiểm duyệt tin tuyển dụng', error: err.message })
    }
  }

  // [DELETE] /admin/projects/:id
  async deleteProject(req, res) {
    try {
      const project = await Project.findByIdAndDelete(req.params.id)
      if (!project) return res.status(404).json({ message: 'Không tìm thấy tin tuyển dụng' })
      await Notification.create({
        account: project.account,
        type: 'moderation',
        content: `Tin tuyển dụng "${project.title}" đã bị gỡ bỏ do vi phạm quy định cộng đồng.`
      })
      res.status(200).json({ message: 'Đã xóa tin tuyển dụng' })
    } catch (err) {
      res.status(500).json({ message: 'Lỗi xóa tin tuyển dụng', error: err.message })
    }
  }

  // Majors & Specializations CRUD
  async createMajor(req, res) {
    try {
      const { name, description } = req.body
      if (!name?.trim()) return res.status(400).json({ message: 'Tên ngành không được để trống' })
      const major = await Major.create({ name: name.trim(), description: description?.trim() || '' })
      res.status(201).json(major)
    } catch (err) {
      res.status(400).json({ message: 'Không thể tạo ngành (có thể đã tồn tại)', error: err.message })
    }
  }

  async updateMajor(req, res) {
    try {
      const { name, description } = req.body
      const major = await Major.findByIdAndUpdate(
        req.params.id,
        { name: name?.trim(), description: description?.trim() || '' },
        { new: true }
      )
      if (!major) return res.status(404).json({ message: 'Không tìm thấy ngành' })
      res.status(200).json(major)
    } catch (err) {
      res.status(400).json({ message: 'Lỗi cập nhật ngành', error: err.message })
    }
  }

  async deleteMajor(req, res) {
    try {
      const major = await Major.findByIdAndDelete(req.params.id)
      if (!major) return res.status(404).json({ message: 'Không tìm thấy ngành' })
      await Specialization.deleteMany({ major: req.params.id })
      res.status(200).json({ message: 'Đã xóa ngành và các chuyên ngành liên quan' })
    } catch (err) {
      res.status(500).json({ message: 'Lỗi xóa ngành', error: err.message })
    }
  }

  async createSpec(req, res) {
    try {
      const { name, description, major } = req.body
      if (!name?.trim() || !major) return res.status(400).json({ message: 'Vui lòng nhập tên chuyên ngành và chọn ngành' })
      const spec = await Specialization.create({ name: name.trim(), description: description?.trim() || '', major })
      res.status(201).json(spec)
    } catch (err) {
      res.status(400).json({ message: 'Lỗi tạo chuyên ngành', error: err.message })
    }
  }

  async updateSpec(req, res) {
    try {
      const { name, description, major } = req.body
      const spec = await Specialization.findByIdAndUpdate(
        req.params.id,
        { name: name?.trim(), description: description?.trim() || '', major },
        { new: true }
      )
      if (!spec) return res.status(404).json({ message: 'Không tìm thấy chuyên ngành' })
      res.status(200).json(spec)
    } catch (err) {
      res.status(400).json({ message: 'Lỗi cập nhật chuyên ngành', error: err.message })
    }
  }

  async deleteSpec(req, res) {
    try {
      const spec = await Specialization.findByIdAndDelete(req.params.id)
      if (!spec) return res.status(404).json({ message: 'Không tìm thấy chuyên ngành' })
      res.status(200).json({ message: 'Đã xóa chuyên ngành' })
    } catch (err) {
      res.status(500).json({ message: 'Lỗi xóa chuyên ngành', error: err.message })
    }
  }

  // [GET] /admin/reports
  async getReports(req, res) {
    try {
      const { status } = req.query
      const filter = status && status !== 'all' ? { status } : {}
      const reports = await Report.find(filter)
        .populate({ path: 'reporter', select: 'email role' })
        .populate({ path: 'project', select: 'title status approvalStatus account' })
        .sort({ createdAt: -1 })
        .lean()
      res.status(200).json(reports)
    } catch (err) {
      res.status(500).json({ message: 'Lỗi tải báo cáo vi phạm', error: err.message })
    }
  }

  // [PUT] /admin/reports/:id
  async resolveReport(req, res) {
    try {
      const { status, resolutionNote, closeProject } = req.body
      if (!['resolved', 'dismissed', 'pending'].includes(status)) {
        return res.status(400).json({ message: 'Trạng thái không hợp lệ' })
      }
      const report = await Report.findByIdAndUpdate(
        req.params.id,
        {
          status,
          resolutionNote: resolutionNote || '',
          resolvedBy: req.account._id,
          resolvedAt: new Date()
        },
        { new: true }
      ).populate('project')
      if (!report) return res.status(404).json({ message: 'Không tìm thấy báo cáo' })

      if (closeProject && report.project) {
        await Project.findByIdAndUpdate(report.project._id, {
          status: 'closed',
          approvalStatus: 'rejected',
          rejectionReason: resolutionNote || 'Bị đóng do báo cáo vi phạm'
        })
        await Notification.create({
          account: report.project.account,
          type: 'moderation',
          link: `/job-detail/${report.project._id}`,
          content: `Tin tuyển dụng "${report.project.title}" đã bị đóng sau khi xác minh báo cáo vi phạm.`
        })
      }

      await Notification.create({
        account: report.reporter,
        type: 'system',
        content: `Báo cáo của bạn về tin "${report.project?.title || 'dự án'}" đã được xử lý (${status === 'resolved' ? 'Đã giải quyết' : 'Đã từ chối'}).`
      })

      res.status(200).json({ message: 'Xử lý báo cáo thành công', report })
    } catch (err) {
      res.status(500).json({ message: 'Lỗi xử lý báo cáo', error: err.message })
    }
  }

  // [GET] /admin/contacts
  async getContacts(req, res) {
    try {
      const { status } = req.query
      const filter = status && status !== 'all' ? { status } : {}
      const contacts = await ContactMessage.find(filter).sort({ createdAt: -1 }).lean()
      res.status(200).json(contacts)
    } catch (err) {
      res.status(500).json({ message: 'Lỗi tải danh sách liên hệ', error: err.message })
    }
  }

  // [PUT] /admin/contacts/:id
  async updateContact(req, res) {
    try {
      const { status, adminReply } = req.body
      const updated = await ContactMessage.findByIdAndUpdate(
        req.params.id,
        {
          status: status || 'replied',
          adminReply: adminReply || '',
          repliedAt: new Date()
        },
        { new: true }
      )
      if (!updated) return res.status(404).json({ message: 'Không tìm thấy tin nhắn liên hệ' })
      res.status(200).json({ message: 'Cập nhật phản hồi thành công', contact: updated })
    } catch (err) {
      res.status(500).json({ message: 'Lỗi cập nhật liên hệ', error: err.message })
    }
  }

  // [GET] /admin/newsletter
  async getNewsletter(req, res) {
    try {
      const list = await Newsletter.find({}).sort({ createdAt: -1 }).lean()
      res.status(200).json(list)
    } catch (err) {
      res.status(500).json({ message: 'Lỗi tải danh sách đăng ký nhận tin', error: err.message })
    }
  }

  // [DELETE] /admin/newsletter/:id
  async deleteNewsletter(req, res) {
    try {
      await Newsletter.findByIdAndDelete(req.params.id)
      res.status(200).json({ message: 'Đã xóa email khỏi danh sách' })
    } catch (err) {
      res.status(500).json({ message: 'Lỗi xóa đăng ký', error: err.message })
    }
  }

  // [POST] /admin/notifications/broadcast
  async broadcastNotification(req, res) {
    try {
      const { targetRole, content, link } = req.body
      if (!content?.trim()) return res.status(400).json({ message: 'Nội dung thông báo không được để trống' })

      const filter = { deleted: false }
      if (targetRole && targetRole !== 'all') filter.role = targetRole

      const accounts = await Account.find(filter).select('_id').lean()
      if (!accounts.length) return res.status(400).json({ message: 'Không có tài khoản nào phù hợp' })

      const docs = accounts.map(acc => ({
        account: acc._id,
        content: content.trim(),
        type: 'system',
        link: link?.trim() || ''
      }))
      await Notification.insertMany(docs)

      res.status(201).json({ message: `Đã gửi thông báo đến ${accounts.length} tài khoản`, sentCount: accounts.length })
    } catch (err) {
      res.status(500).json({ message: 'Lỗi gửi thông báo hệ thống', error: err.message })
    }
  }
}

module.exports = new AdminController()
