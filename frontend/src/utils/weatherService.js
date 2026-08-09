/**
 * Weather Service — handles all API calls with proper error handling and fallbacks.
 */

const API_BASE = import.meta.env.VITE_API_BASE || '/api'

/**
 * Fetch live weather for coordinates
 */
export async function fetchLiveWeather(lat, lon) {
  const response = await fetch(`${API_BASE}/weather?lat=${lat}&lon=${lon}`)
  if (!response.ok) {
    const err = await response.json().catch(() => ({}))
    throw new Error(err.error || `Weather API error (${response.status})`)
  }
  return response.json()
}

/**
 * Fetch hourly weather history
 */
export async function fetchWeatherHistory(lat, lon, hours = 24) {
  const response = await fetch(`${API_BASE}/weather/history?lat=${lat}&lon=${lon}&hours=${hours}`)
  if (!response.ok) {
    const err = await response.json().catch(() => ({}))
    throw new Error(err.error || `Weather history error (${response.status})`)
  }
  return response.json()
}

/**
 * Search for locations by name
 */
export async function searchLocation(query) {
  const response = await fetch(`${API_BASE}/location/search?q=${encodeURIComponent(query)}`)
  if (!response.ok) {
    const err = await response.json().catch(() => ({}))
    throw new Error(err.error || `Location search error (${response.status})`)
  }
  return response.json()
}

/**
 * Reverse geocode coordinates to get location name
 */
export async function reverseGeocode(lat, lon) {
  const response = await fetch(`${API_BASE}/location/reverse?lat=${lat}&lon=${lon}`)
  if (!response.ok) {
    const err = await response.json().catch(() => ({}))
    throw new Error(err.error || `Reverse geocode error (${response.status})`)
  }
  return response.json()
}

/**
 * Get air quality data from Open-Meteo (free, no key)
 */
export async function fetchAirQuality(lat, lon) {
  try {
    const url = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lat}&longitude=${lon}&current=pm2_5,pm10,us_aqi,european_aqi`
    const response = await fetch(url)
    if (!response.ok) return null
    const data = await response.json()
    return data.current || null
  } catch {
    return null
  }
}

/**
 * Get UV index from Open-Meteo (free, no key)
 */
export async function fetchUVIndex(lat, lon) {
  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=uv_index,uv_index_clear_sky&timezone=auto`
    const response = await fetch(url)
    if (!response.ok) return null
    const data = await response.json()
    return data.current || null
  } catch {
    return null
  }
}

/**
 * Normalize weather data from API response
 */
export function normalizeWeatherResponse(data) {
  const current = data.current || {}
  const location = data.location || 'Unknown'
  const geo = data.geo || {}
  const meta = data.meta || {}

  return {
    location,
    country: geo.country || '',
    admin1: geo.admin1 || '',
    temperature: current.temperature ?? current.temperature_2m ?? 22,
    humidity: current.humidity ?? current.relative_humidity_2m ?? 50,
    windSpeed: current.windSpeed ?? current.wind_speed_10m ?? 0,
    windDirection: current.windDirection ?? current.wind_direction_10m ?? 0,
    rainfall: current.rainfall ?? current.precipitation ?? 0,
    precipitationProbability: current.precipitationProbability ?? current.precipitation_probability ?? 0,
    weatherCode: current.weatherCode ?? current.weather_code ?? current.weathercode ?? 0,
    condition: current.condition || getConditionLabel(current.weatherCode ?? current.weather_code ?? 0),
    storm: current.storm ?? ((current.weatherCode ?? 0) >= 95),
    timestamp: current.timestamp || new Date().toISOString(),
    raw: data,
    meta,
  }
}

export function getConditionLabel(code) {
  if (code >= 95) return 'Storm'
  if (code >= 80) return 'Heavy Rain'
  if (code >= 71) return 'Snow'
  if (code >= 61) return 'Rain'
  if (code >= 51) return 'Drizzle'
  if (code >= 45) return 'Fog'
  if (code >= 3) return 'Cloudy'
  return 'Clear'
}

export function getConditionEmoji(code) {
  if (code >= 95) return '⛈️'
  if (code >= 80) return '🌧️'
  if (code >= 71) return '❄️'
  if (code >= 61) return '🌧️'
  if (code >= 51) return '🌦️'
  if (code >= 45) return '🌫️'
  if (code >= 3) return '☁️'
  return '☀️'
}
