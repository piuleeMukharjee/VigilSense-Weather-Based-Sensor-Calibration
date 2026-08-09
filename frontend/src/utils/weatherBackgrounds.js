/**
 * Weather background utilities — maps weather conditions to atmospheric gradients and SVGs.
 * No external images needed; everything is generated via CSS gradients and inline SVG.
 */

const BACKGROUNDS = {
  clear: {
    gradient: 'linear-gradient(135deg, #0f2027 0%, #203a43 40%, #2c5364 100%)',
    overlay: 'radial-gradient(ellipse at 70% 20%, rgba(255, 200, 87, 0.15) 0%, transparent 60%)',
    accent: '#ffd76e',
    emoji: '☀️',
  },
  cloudy: {
    gradient: 'linear-gradient(135deg, #0d1b2a 0%, #1b2838 40%, #2a3f54 100%)',
    overlay: 'radial-gradient(ellipse at 50% 30%, rgba(148, 163, 184, 0.12) 0%, transparent 70%)',
    accent: '#94a3b8',
    emoji: '☁️',
  },
  fog: {
    gradient: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #1a1a2e 100%)',
    overlay: 'radial-gradient(ellipse at 50% 50%, rgba(200, 200, 220, 0.1) 0%, transparent 70%)',
    accent: '#c8c8dc',
    emoji: '🌫️',
  },
  drizzle: {
    gradient: 'linear-gradient(135deg, #0d1b2a 0%, #1b2838 40%, #2d3a4a 100%)',
    overlay: 'radial-gradient(ellipse at 40% 40%, rgba(100, 160, 220, 0.1) 0%, transparent 70%)',
    accent: '#64a0dc',
    emoji: '🌦️',
  },
  rain: {
    gradient: 'linear-gradient(135deg, #0a1628 0%, #152238 40%, #1a2d4a 100%)',
    overlay: 'radial-gradient(ellipse at 30% 60%, rgba(59, 130, 246, 0.12) 0%, transparent 60%)',
    accent: '#3b82f6',
    emoji: '🌧️',
  },
  snow: {
    gradient: 'linear-gradient(135deg, #1a1f36 0%, #2a3050 40%, #3a4060 100%)',
    overlay: 'radial-gradient(ellipse at 50% 30%, rgba(200, 220, 255, 0.12) 0%, transparent 70%)',
    accent: '#c8dcff',
    emoji: '❄️',
  },
  storm: {
    gradient: 'linear-gradient(135deg, #070d1a 0%, #111b2e 40%, #1a1030 100%)',
    overlay: 'radial-gradient(ellipse at 60% 30%, rgba(139, 92, 246, 0.15) 0%, transparent 60%)',
    accent: '#a78bfa',
    emoji: '⛈️',
  },
}

export function getWeatherBackground(condition = '', weatherCode = 0) {
  const lower = condition.toLowerCase()

  if (weatherCode >= 95 || lower.includes('storm') || lower.includes('thunder')) return BACKGROUNDS.storm
  if (weatherCode >= 80 || lower.includes('heavy rain')) return BACKGROUNDS.rain
  if (weatherCode >= 71 || lower.includes('snow') || lower.includes('sleet')) return BACKGROUNDS.snow
  if (weatherCode >= 61 || lower.includes('rain')) return BACKGROUNDS.rain
  if (weatherCode >= 51 || lower.includes('drizzle')) return BACKGROUNDS.drizzle
  if (weatherCode >= 45 || lower.includes('fog')) return BACKGROUNDS.fog
  if (weatherCode >= 1 || lower.includes('cloud') || lower.includes('overcast')) return BACKGROUNDS.cloudy
  return BACKGROUNDS.clear
}

export function getWeatherAnimation(condition = '', weatherCode = 0) {
  const lower = condition.toLowerCase()
  if (weatherCode >= 95 || lower.includes('storm')) return 'storm'
  if (weatherCode >= 61 || lower.includes('rain') || lower.includes('heavy rain')) return 'rain'
  if (weatherCode >= 51 || lower.includes('drizzle')) return 'drizzle'
  if (weatherCode >= 71 || lower.includes('snow')) return 'snow'
  return 'none'
}

export function getRiskColor(level) {
  switch ((level || '').toUpperCase()) {
    case 'SEVERE': return '#ef4444'
    case 'HIGH': return '#f97316'
    case 'MODERATE': return '#eab308'
    case 'LOW':
    default: return '#22c55e'
  }
}

export function getRiskGradient(level) {
  switch ((level || '').toUpperCase()) {
    case 'SEVERE': return 'linear-gradient(90deg, #ef4444, #dc2626)'
    case 'HIGH': return 'linear-gradient(90deg, #f97316, #ea580c)'
    case 'MODERATE': return 'linear-gradient(90deg, #eab308, #ca8a04)'
    case 'LOW':
    default: return 'linear-gradient(90deg, #22c55e, #16a34a)'
  }
}

export { BACKGROUNDS }
