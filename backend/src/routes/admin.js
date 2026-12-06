const express = require('express')
const router = express.Router()
const adminController = require('../controllers/AdminController')
const verifyToken = require('../middlewares/verifyToken')

router.use(verifyToken(['admin']))

router.get('/stats', adminController.getDashboardStats)

router.get('/accounts', adminController.getAccounts)
router.post('/accounts', adminController.createAccount)
router.put('/accounts/:id/role', adminController.updateAccountRole)
router.put('/accounts/:id/lock', adminController.toggleAccountLock)
router.delete('/accounts/:id', adminController.forceDeleteAccount)

router.get('/employers', adminController.getEmployers)
router.put('/employers/:id/verify', adminController.verifyEmployer)

router.get('/projects', adminController.getProjects)
router.put('/projects/:id/moderate', adminController.moderateProject)
router.delete('/projects/:id', adminController.deleteProject)

router.post('/majors', adminController.createMajor)
router.put('/majors/:id', adminController.updateMajor)
router.delete('/majors/:id', adminController.deleteMajor)

router.post('/specs', adminController.createSpec)
router.put('/specs/:id', adminController.updateSpec)
router.delete('/specs/:id', adminController.deleteSpec)

router.get('/reports', adminController.getReports)
router.put('/reports/:id', adminController.resolveReport)

router.get('/contacts', adminController.getContacts)
router.put('/contacts/:id', adminController.updateContact)

router.get('/newsletter', adminController.getNewsletter)
router.delete('/newsletter/:id', adminController.deleteNewsletter)

router.post('/notifications/broadcast', adminController.broadcastNotification)

module.exports = router
