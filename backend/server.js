import express from 'express'
import cors from 'cors'
import {
  fetchWeatherForLocation,
  normalizeCurrentWeather,
  analyzeWeather,
  buildHourlyHistory,
  reverseGeocode,
  searchLocation,
  getLocationLabel,
} from './utils/weatherUtils.js'

const app = express()
const port = process.env.PORT || 5000

app.use(cors())
app.use(express.json())

app.get('/api/weather', async (req, res) => {
  try {
    const latitude = Number(req.query.lat ?? req.query.latitude)
    const longitude = Number(req.query.lon ?? req.query.longitude)

    if (!latitude || !longitude) {
      return res.status(400).json({ error: 'Latitude and longitude are required.' })
    }

    const rawWeather = await fetchWeatherForLocation(latitude, longitude)
    const current = normalizeCurrentWeather(rawWeather)
    const analysis = analyzeWeather(current)
    const locationData = await reverseGeocode(latitude, longitude).catch(() => null)
    const location = getLocationLabel(locationData) || `${rawWeather.latitude?.toFixed(5) ?? latitude}, ${rawWeather.longitude?.toFixed(5) ?? longitude}`

    res.json({
      location,
      geo: locationData,
      current,
      analysis,
      raw: rawWeather,
      meta: {
        requestedLatitude: latitude,
        requestedLongitude: longitude,
        providerLatitude: rawWeather.latitude,
        providerLongitude: rawWeather.longitude,
        timezone: rawWeather.timezone,
      },
    })
  } catch (error) {
    res.status(502).json({ error: error.message || 'Weather service unavailable' })
  }
})

app.get('/api/weather/history', async (req, res) => {
  try {
    const latitude = Number(req.query.lat ?? req.query.latitude)
    const longitude = Number(req.query.lon ?? req.query.longitude)
    const hours = Number(req.query.hours ?? 24)

    if (!latitude || !longitude) {
      return res.status(400).json({ error: 'Latitude and longitude are required.' })
    }

    const rawWeather = await fetchWeatherForLocation(latitude, longitude)
    const hourly = buildHourlyHistory(rawWeather, hours)
    res.json({ hourly, meta: { latitude, longitude, hours } })
  } catch (error) {
    res.status(502).json({ error: error.message || 'Weather history unavailable' })
  }
})

app.post('/api/analyze', (req, res) => {
  try {
    const weather = req.body
    if (!weather) {
      return res.status(400).json({ error: 'Weather data is required for analysis.' })
    }
    const analysis = analyzeWeather(weather)
    res.json({ analysis })
  } catch (error) {
    res.status(500).json({ error: error.message || 'Analysis failed' })
  }
})

app.get('/api/location/search', async (req, res) => {
  try {
    const query = String(req.query.q || '')
    if (!query.trim()) {
      return res.status(400).json({ error: 'Search query is required.' })
    }
    const results = await searchLocation(query)
    res.json({ results })
  } catch (error) {
    res.status(502).json({ error: error.message || 'Location search failed' })
  }
})

app.get('/api/location/reverse', async (req, res) => {
  try {
    const latitude = Number(req.query.lat ?? req.query.latitude)
    const longitude = Number(req.query.lon ?? req.query.longitude)
    if (!latitude || !longitude) {
      return res.status(400).json({ error: 'Latitude and longitude are required.' })
    }
    const result = await reverseGeocode(latitude, longitude)
    res.json({ result })
  } catch (error) {
    res.status(502).json({ error: error.message || 'Reverse geocoding failed' })
  }
})

app.get('/health', (_req, res) => {
  res.json({ status: 'ok' })
})

app.listen(port, () => {
  console.log(`Backend listening on http://localhost:${port}`)
})
