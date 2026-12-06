const express = require('express')
const router = express.Router()
const notificationController = require('../controllers/NotificationController')
const verifyToken = require('../middlewares/verifyToken')

router.use(verifyToken(['student', 'employer', 'admin']))
router.get('/', notificationController.getNotifications)
router.get('/unread-count', notificationController.getUnreadCount)
router.put('/mark-as-read', notificationController.markAsRead)
router.put('/:id/read', notificationController.markOneAsRead)
router.delete('/:id', notificationController.deleteNotification)
router.delete('/', notificationController.deleteAllNotifications)

module.exports = router
