const Favorite = require('../models/Favorite')
const Project = require('../models/Project')
const Student = require('../models/Student')
const Employer = require('../models/Employer')

class FavoriteController {
  // [POST] /favorites
  async saveFavorite(req, res) {
    try {
      const accountId = req.account._id
      const { projectId } = req.body

      const project = await Project.findById(projectId)
      if (!project) {
        return res.status(404).json({ message: 'Project not found' })
      }

      const existingFavorite = await Favorite.findOne({ account: accountId, project: projectId })
      if (existingFavorite) {
        return res.status(400).json({ message: 'This project is already in your favorites' })
      }

      const favorite = await Favorite.create({ account: accountId, project: projectId })
      res.status(201).json({ message: 'Project saved to favorites successfully', favorite })
    } catch (err) {
      res.status(500).json({ message: 'Error saving favorite', error: err.message })
    }
  }

  // [GET] /favorites
  async getFavorites(req, res) {
    try {
      const accountId = req.account._id

      const favorites = await Favorite.find({ account: accountId })
        .populate({
          path: 'project',
          select: '-__v',
          populate: { path: 'account', select: 'role avatar deleted' }
        })
        .sort({ createdAt: -1 })
        .lean()

      const validFavorites = favorites.filter(fav => fav.project && fav.project.account && !fav.project.account.deleted)

      // Batch profile lookup instead of N+1
      const studentAccountIds = []
      const employerAccountIds = []
      for (const fav of validFavorites) {
        const acc = fav.project.account
        if (acc.role === 'student') studentAccountIds.push(acc._id)
        else if (acc.role === 'employer') employerAccountIds.push(acc._id)
      }

      const [students, employers] = await Promise.all([
        studentAccountIds.length ? Student.find({ account: { $in: studentAccountIds } }).select('account name').lean() : [],
        employerAccountIds.length ? Employer.find({ account: { $in: employerAccountIds } }).select('account companyName verificationStatus').lean() : []
      ])

      const studentMap = new Map(students.map(s => [s.account.toString(), { name: s.name }]))
      const employerMap = new Map(employers.map(e => [e.account.toString(), { companyName: e.companyName, verificationStatus: e.verificationStatus }]))

      const favoritesWithProfile = validFavorites.map(fav => {
        const acc = fav.project.account
        const profile = acc.role === 'student'
          ? studentMap.get(acc._id.toString()) || null
          : employerMap.get(acc._id.toString()) || null
        return {
          ...fav,
          project: {
            ...fav.project,
            profile
          }
        }
      })

      res.status(200).json(favoritesWithProfile)
    } catch (err) {
      res.status(500).json({ message: 'Error retrieving favorites', error: err.message })
    }
  }

  // [DELETE] /favorites/:id
  async removeFavorite(req, res) {
    try {
      const accountId = req.account._id
      const { id } = req.params

      const deletedFavorite = await Favorite.findOneAndDelete({ account: accountId, project: id })
      if (!deletedFavorite) {
        return res.status(404).json({ message: 'Favorite not found' })
      }

      res.status(200).json({ message: 'Favorite removed successfully' })
    } catch (err) {
      res.status(500).json({ message: 'Error removing favorite', error: err.message })
    }
  }
}

module.exports = new FavoriteController()
