import { useEffect, useMemo, useState, useCallback } from 'react'
import {
  Plus, Search, Bell, MapPin, Wind, Droplets, Gauge, Thermometer,
  ShieldCheck, Activity, BarChart3, AlertTriangle, ChevronDown,
  Settings, RefreshCw,
} from 'lucide-react'
import Sidebar from './Sidebar'
import WeatherParticles from './WeatherParticles'
import ForecastStrip from './ForecastStrip'
import RiskGauge from './RiskGauge'
import LocationCards from './LocationCards'
import { fetchLiveWeather, searchLocation, fetchAirQuality, fetchUVIndex, getConditionLabel, getConditionEmoji } from '../utils/weatherService'
import { getCalibrationRecommendation } from '../utils/recommendation'
import { getWeatherBackground, getRiskColor } from '../utils/weatherBackgrounds'
import { getCityBackgroundUrl } from '../utils/cityBackgrounds'

const DEFAULT_COORDS = { latitude: 30.7333, longitude: 76.7794 }

const SCENARIOS = [
  { key: 'live', title: 'Live Weather', icon: '📡' },
  { key: 'rainy', title: 'Heavy Rainfall', icon: '🌧️', payload: { temperature: 16, humidity: 92, windSpeed: 18, rainfall: 12, precipitationProbability: 75, storm: false, condition: 'Rain', weatherCode: 80 } },
  { key: 'windy', title: 'High Wind', icon: '💨', payload: { temperature: 21, humidity: 70, windSpeed: 34, rainfall: 0, precipitationProbability: 15, storm: false, condition: 'Windy', weatherCode: 3 } },
  { key: 'storm', title: 'Storm Risk', icon: '⛈️', payload: { temperature: 18, humidity: 89, windSpeed: 40, rainfall: 18, precipitationProbability: 95, storm: true, condition: 'Storm', weatherCode: 95 } },
]

export default function WeatherDashboard() {
  const [weather, setWeather] = useState({
    location: 'Detecting location...', country: '', temperature: 22, humidity: 61, windSpeed: 13,
    rainfall: 1.2, storm: false, condition: 'Cloudy', weatherCode: 0, timestamp: null,
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [coordinates, setCoordinates] = useState(DEFAULT_COORDS)
  const [scenario, setScenario] = useState('live')
  const [locationQuery, setLocationQuery] = useState('')
  const [locationResults, setLocationResults] = useState([])
  const [roomTemp, setRoomTemp] = useState('')
  const [showDebug, setShowDebug] = useState(false)
  const [rawResponse, setRawResponse] = useState(null)
  const [bgImage, setBgImage] = useState('')
  const [bgLoaded, setBgLoaded] = useState(false)
  const [airQuality, setAirQuality] = useState(null)
  const [uvData, setUvData] = useState(null)
  const [showSearch, setShowSearch] = useState(false)
  const [manualLat, setManualLat] = useState('')
  const [manualLon, setManualLon] = useState('')
  const [searchedCityName, setSearchedCityName] = useState('')
  const [historyRecords, setHistoryRecords] = useState([])

  // Load history from localStorage
  useEffect(() => {
    const stored = localStorage.getItem('vigilsense_history')
    if (stored) setHistoryRecords(JSON.parse(stored))
  }, [])

  const saveHistory = (record) => {
    setHistoryRecords(prev => {
      const updated = [record, ...prev].slice(0, 10)
      localStorage.setItem('vigilsense_history', JSON.stringify(updated))
      return updated
    })
  }

  const loadWeather = useCallback(async (lat, lon, cityName = '') => {
    setLoading(true)
    setError('')
    try {
      const data = await fetchLiveWeather(lat, lon)
      setRawResponse(data)

      const current = data.current || {}
      const geo = data.geo || {}
      const meta = data.meta || {}
      const returnedLat = meta.providerLatitude ?? lat
      const returnedLon = meta.providerLongitude ?? lon

      // Use searched city name if provided, otherwise resolve from API
      const locationLabel = cityName || data.location || geo.name || formatCoord(returnedLat, returnedLon)
      const country = geo.country || ''
      const condition = current.condition || getConditionLabel(current.weatherCode ?? current.weather_code ?? 0)

      const w = {
        location: locationLabel,
        country,
        admin1: geo.admin1 || '',
        temperature: Math.round(current.temperature ?? current.temperature_2m ?? 22),
        humidity: Math.round(current.humidity ?? current.relative_humidity_2m ?? 50),
        windSpeed: Math.round(current.windSpeed ?? current.wind_speed_10m ?? 0),
        windDirection: current.windDirection ?? current.wind_direction_10m ?? 0,
        rainfall: Number((current.rainfall ?? current.precipitation ?? 0).toFixed(1)),
        precipitationProbability: current.precipitationProbability ?? current.precipitation_probability ?? 0,
        weatherCode: current.weatherCode ?? current.weather_code ?? current.weathercode ?? 0,
        condition,
        storm: current.storm ?? ((current.weatherCode ?? 0) >= 95),
        timestamp: current.timestamp || new Date().toISOString(),
      }

      setWeather(w)
      setCoordinates({ latitude: returnedLat, longitude: returnedLon })

      // City background
      const bgUrl = getCityBackgroundUrl(locationLabel, condition)
      setBgLoaded(false)
      setBgImage(bgUrl)

      // Additional APIs
      fetchAirQuality(returnedLat, returnedLon).then(setAirQuality).catch(() => setAirQuality(null))
      fetchUVIndex(returnedLat, returnedLon).then(setUvData).catch(() => setUvData(null))

      // Save to history
      saveHistory({
        id: Date.now(),
        location: locationLabel,
        temperature: w.temperature,
        humidity: w.humidity,
        windSpeed: w.windSpeed,
        rainfall: w.rainfall,
        condition: w.condition,
        weatherCode: w.weatherCode,
        timestamp: w.timestamp,
        riskLevel: 'LOW',
      })
    } catch (err) {
      setError(err.message || 'Failed to load weather data')
    } finally {
      setLoading(false)
    }
  }, [])

  // Initial load — try geolocation, fallback to default
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        ({ coords }) => {
          setCoordinates({ latitude: coords.latitude, longitude: coords.longitude })
          loadWeather(coords.latitude, coords.longitude)
        },
        () => {
          setError('Location permission denied. Using default location.')
          loadWeather(DEFAULT_COORDS.latitude, DEFAULT_COORDS.longitude)
        },
        { enableHighAccuracy: true, timeout: 8000 },
      )
    } else {
      loadWeather(DEFAULT_COORDS.latitude, DEFAULT_COORDS.longitude)
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  // Scenario changes
  useEffect(() => {
    if (scenario === 'live') {
      loadWeather(coordinates.latitude, coordinates.longitude, searchedCityName)
    } else {
      const sc = SCENARIOS.find(s => s.key === scenario)
      if (sc?.payload) {
        setWeather(prev => ({
          ...prev,
          location: searchedCityName || `Simulation: ${sc.title}`,
          timestamp: new Date().toISOString(),
          ...sc.payload,
        }))
      }
    }
  }, [scenario]) // eslint-disable-line react-hooks/exhaustive-deps

  const recommendation = useMemo(
    () => getCalibrationRecommendation({
      ...weather,
      temperature: roomTemp !== '' ? Number(roomTemp) : weather.temperature,
    }),
    [weather, roomTemp],
  )

  const safeRec = recommendation || { riskLevel: 'LOW', riskScore: 0, factors: [], sensitivity: 'HIGH', threshold: '', filter: '', alertQueue: '' }
  const riskColor = getRiskColor(safeRec.riskLevel)
  const bg = getWeatherBackground(weather.condition, weather.weatherCode)

  // Handle location search select
  const handleLocationSelect = (loc) => {
    const name = `${loc.name}${loc.admin1 ? ', ' + loc.admin1 : ''}, ${loc.country || ''}`
    setSearchedCityName(name)
    setCoordinates({ latitude: Number(loc.latitude), longitude: Number(loc.longitude) })
    setScenario('live')
    setShowSearch(false)
    setLocationResults([])
    setLocationQuery('')
    loadWeather(Number(loc.latitude), Number(loc.longitude), name)
  }

  return (
    <div className="app-root" style={{ background: bg.gradient }}>
      {/* City background image */}
      {bgImage && (
        <div className={`city-bg ${bgLoaded ? 'loaded' : ''}`} style={{ backgroundImage: `url(${bgImage})` }}>
          <img src={bgImage} alt="" onLoad={() => setBgLoaded(true)} onError={() => setBgLoaded(false)} style={{ display: 'none' }} />
        </div>
      )}
      <div className="bg-overlay" />
      <WeatherParticles weatherCode={weather.weatherCode} condition={weather.condition} />

      {/* LEFT SIDEBAR */}
      <Sidebar active="dashboard" onRefresh={() => scenario === 'live' && loadWeather(coordinates.latitude, coordinates.longitude, searchedCityName)} />

      {/* MAIN CONTENT */}
      <main className="main-area">
        {/* Header */}
        <header className="main-header">
          <div className="header-left">
            <p className="header-welcome">Welcome</p>
            <h1 className="header-title">
              {weather.condition}
              {(weather.weatherCode >= 61 || weather.storm) && (
                <span className="header-sub"> with {weather.storm ? 'Heavy Rain' : 'Precipitation'}</span>
              )}
            </h1>
            <span className="header-badge">Weather Forecast</span>
          </div>
          <div className="header-right">
            <button className="icon-btn" onClick={() => setShowSearch(!showSearch)} title="Search location">
              <Search size={18} />
            </button>
            <button className="icon-btn" title="Notifications">
              <Bell size={18} />
            </button>
            <div className="header-avatar"><span>VS</span></div>
          </div>
        </header>

        {/* ── SEARCH BOX (styled in container) ── */}
        {showSearch && (
          <div className="search-box glass-panel">
            <div className="search-box-header">
              <MapPin size={16} />
              <span>Search Location</span>
            </div>
            <div className="search-box-row">
              <input
                className="search-box-input"
                value={locationQuery}
                onChange={(e) => setLocationQuery(e.target.value)}
                placeholder="Enter city, region, or country..."
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && locationQuery.trim()) {
                    searchLocation(locationQuery)
                      .then(r => setLocationResults(r.results || r))
                      .catch(err => setError(err.message))
                  }
                }}
                autoFocus
              />
              <button
                className="search-box-btn"
                disabled={!locationQuery.trim()}
                onClick={async () => {
                  try {
                    const r = await searchLocation(locationQuery)
                    setLocationResults(r.results || r)
                  } catch (err) { setError(err.message) }
                }}
              >
                <Search size={16} />
                Search
              </button>
            </div>
            {locationResults.length > 0 && (
              <div className="search-box-results">
                {locationResults.map((loc) => (
                  <button
                    key={`${loc.latitude}-${loc.longitude}`}
                    className="search-box-result"
                    onClick={() => handleLocationSelect(loc)}
                  >
                    <MapPin size={14} />
                    <div>
                      <strong>{loc.name}</strong>
                      <span>{loc.admin1 || ''} {loc.country || ''}</span>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Weather description */}
        <p className="weather-desc">
          {getWeatherDescription(weather.condition, weather.weatherCode, weather.windSpeed, weather.humidity, weather.temperature)}
        </p>

        {/* Forecast strip */}
        <ForecastStrip currentTemp={weather.temperature} weatherCode={weather.weatherCode} />

        {/* Bottom panels */}
        <div className="bottom-panels">
          {/* Risk Assessment */}
          <div className="glass-panel risk-panel">
            <div className="panel-header">
              <h3>Sensor Calibration</h3>
              <span className="risk-badge" style={{ background: `${riskColor}20`, color: riskColor, borderColor: `${riskColor}40` }}>
                {safeRec.riskLevel}
              </span>
            </div>
            <div className="risk-body">
              <RiskGauge score={safeRec.riskScore || 0} level={safeRec.riskLevel} />
              <div className="risk-details">
                <div className="risk-action" style={{ color: riskColor }}>{safeRec.sensitivity} Sensitivity</div>
                <p className="risk-threshold">{safeRec.threshold}</p>
                <div className="risk-factors">
                  {(safeRec.factors || []).map((f) => {
                    const c = getFactorColor(f.status)
                    return (
                      <div key={f.name} className="factor-row">
                        <span className="factor-dot" style={{ background: c }} />
                        <span className="factor-name">{f.name}</span>
                        <span className="factor-status" style={{ color: c }}>{f.status}</span>
                      </div>
                    )
                  })}
                </div>
              </div>
            </div>
            <div className="cal-actions">
              <div className="cal-item">
                <ShieldCheck size={16} />
                <div>
                  <strong>Threshold</strong>
                  <p>{safeRec.riskLevel === 'SEVERE' ? 'Lower to minimum, enhanced filtering' : safeRec.riskLevel === 'HIGH' ? 'Reduce sensitivity' : 'Maintain high sensitivity'}</p>
                </div>
              </div>
              <div className="cal-item">
                <Activity size={16} />
                <div>
                  <strong>Signal Filter</strong>
                  <p>{safeRec.riskLevel === 'SEVERE' ? 'Aggressive wind/rain filtering' : 'Standard filtering'}</p>
                </div>
              </div>
              <div className="cal-item">
                <BarChart3 size={16} />
                <div>
                  <strong>Alert Queue</strong>
                  <p>{safeRec.riskLevel === 'SEVERE' ? 'Hold for manual review' : 'Process normally'}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Right panels */}
          <div className="right-panels">
            <div className="glass-panel scenario-panel">
              <div className="panel-header"><h3>Scenario</h3></div>
              <div className="scenario-grid">
                {SCENARIOS.map((sc) => (
                  <button key={sc.key} className={`scenario-btn ${scenario === sc.key ? 'active' : ''}`} onClick={() => setScenario(sc.key)}>
                    <span className="sc-icon">{sc.icon}</span>
                    <span className="sc-title">{sc.title}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="glass-panel room-temp-panel">
              <label htmlFor="roomTemp"><Thermometer size={14} /> Indoor Temp Override</label>
              <input id="roomTemp" type="number" placeholder="e.g. 24" value={roomTemp} onChange={(e) => setRoomTemp(e.target.value)} />
            </div>

            {airQuality && (
              <div className="glass-panel aqi-panel">
                <div className="panel-header"><h3>Air Quality</h3></div>
                <div className="aqi-grid">
                  <div className="aqi-item">
                    <span className="aqi-label">PM2.5</span>
                    <span className="aqi-value">{airQuality.pm2_5 ?? '—'}</span>
                    <span className="aqi-unit">µg/m³</span>
                  </div>
                  <div className="aqi-item">
                    <span className="aqi-label">PM10</span>
                    <span className="aqi-value">{airQuality.pm10 ?? '—'}</span>
                    <span className="aqi-unit">µg/m³</span>
                  </div>
                  <div className="aqi-item">
                    <span className="aqi-label">US AQI</span>
                    <span className="aqi-value" style={{ color: getAQIColor(airQuality.us_aqi) }}>{airQuality.us_aqi ?? '—'}</span>
                  </div>
                  {uvData && (
                    <div className="aqi-item">
                      <span className="aqi-label">UV Index</span>
                      <span className="aqi-value">{uvData.uv_index ?? '—'}</span>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Status banners */}
        {loading && <div className="banner loading"><RefreshCw size={14} className="spin" /> Loading weather data…</div>}
        {error && <div className="banner error"><AlertTriangle size={14} /> {error}</div>}

        {/* Debug */}
        <div className="debug-section">
          <button className="debug-toggle" onClick={() => setShowDebug(!showDebug)}>
            <Settings size={14} /> Debug / Raw Data <ChevronDown size={14} style={{ transform: showDebug ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }} />
          </button>
          {showDebug && (
            <div className="debug-panel glass-panel">
              <div className="debug-coords">
                <span>Coords: {coordinates.latitude.toFixed(4)}, {coordinates.longitude.toFixed(4)}</span>
                <input placeholder="lat" value={manualLat} onChange={e => setManualLat(e.target.value)} />
                <input placeholder="lon" value={manualLon} onChange={e => setManualLon(e.target.value)} />
                <button className="btn-sm" onClick={() => {
                  const lat = Number(manualLat), lon = Number(manualLon)
                  if (Number.isFinite(lat) && Number.isFinite(lon)) loadWeather(lat, lon)
                }}>Fetch</button>
              </div>
              <pre>{rawResponse ? JSON.stringify(rawResponse, null, 2) : 'No data'}</pre>
            </div>
          )}
        </div>
      </main>

      {/* RIGHT SIDEBAR */}
      <aside className="right-sidebar">
        <LocationCards weather={weather} history={historyRecords} />
      </aside>

      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } } .spin { animation: spin 1s linear infinite; }`}</style>
    </div>
  )
}

function formatCoord(lat, lon) {
  return `${lat.toFixed(4)}°, ${lon.toFixed(4)}°`
}

function getFactorColor(status) {
  switch (status) {
    case 'Normal': case 'Dry': case 'None': return '#22c55e'
    case 'Elevated': case 'Light': case 'Possible': return '#eab308'
    case 'High': case 'Heavy': return '#f97316'
    case 'Severe': case 'Extreme': return '#ef4444'
    default: return '#94a3b8'
  }
}

function getAQIColor(aqi) {
  if (!aqi) return '#94a3b8'
  if (aqi <= 50) return '#22c55e'
  if (aqi <= 100) return '#eab308'
  if (aqi <= 150) return '#f97316'
  return '#ef4444'
}

function getWeatherDescription(condition, code, wind, humidity, temp) {
  if (code >= 95) return 'Thunderstorm conditions detected. Lightning and heavy precipitation expected. Strongly recommend reducing sensor sensitivity and enabling aggressive filtering.'
  if (code >= 80) return 'Heavy rainfall is impacting visibility and sensor reliability. Consider lowering sensitivity to reduce false alarms.'
  if (code >= 61) return 'Moderate to heavy precipitation. Sensor readings may be affected by rain noise.'
  if (code >= 51) return 'Light drizzle present. Minor impact on sensor accuracy expected.'
  if (code >= 45) return 'Foggy conditions reducing visibility. Sensors may need adjusted thresholds.'
  if (code >= 3) return 'Overcast skies with cloud cover. Conditions are within normal operating parameters.'
  return 'Clear skies with good visibility. Optimal conditions for perimeter detection systems.'
}
