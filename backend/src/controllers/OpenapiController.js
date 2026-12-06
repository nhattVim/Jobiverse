// In-memory cache (24h TTL) to avoid fetching ~1MB provinces payload on every request
let locationsCache = null
let locationsCacheTime = 0
const CACHE_TTL_MS = 24 * 60 * 60 * 1000

class OpenapiController {
  // GET /openapi/locations
  async getLocations(req, res) {
    try {
      if (locationsCache && Date.now() - locationsCacheTime < CACHE_TTL_MS) {
        res.set('Cache-Control', 'public, max-age=86400')
        return res.status(200).json(locationsCache)
      }
      const response = await fetch('https://provinces.open-api.vn/api/v1/?depth=3')
      if (!response.ok) throw new Error(`External API error: ${response.status} ${response.statusText}`)
      const data = await response.json()
      locationsCache = data
      locationsCacheTime = Date.now()
      res.set('Cache-Control', 'public, max-age=86400')
      res.status(200).json(data)
    } catch (error) {
      if (locationsCache) return res.status(200).json(locationsCache)
      res.status(500).json({ message: 'Error fetching provinces' })
    }
  }
}

module.exports = new OpenapiController()
