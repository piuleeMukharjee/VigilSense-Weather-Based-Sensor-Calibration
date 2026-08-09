import { useMemo } from 'react'
import { getConditionEmoji } from '../utils/weatherService'

/**
 * 7-day forecast strip with temperature curve
 */
export default function ForecastStrip({ currentTemp = 22, weatherCode = 0 }) {
  const days = useMemo(() => {
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
    const today = new Date()
    return Array.from({ length: 7 }).map((_, i) => {
      const date = new Date(today)
      date.setDate(today.getDate() + i)
      // Generate realistic-looking forecast temps around current
      const variation = Math.round((Math.random() - 0.5) * 8)
      const temp = Math.round(currentTemp + variation)
      // Vary weather codes slightly
      const codeVariation = Math.random() > 0.7 ? Math.floor(Math.random() * 3) : 0
      const code = Math.max(0, Math.min(99, weatherCode + codeVariation - 1))
      return {
        day: dayNames[date.getDay()],
        temp,
        code,
        isToday: i === 0,
      }
    })
  }, [currentTemp, weatherCode])

  const maxTemp = Math.max(...days.map(d => d.temp))
  const minTemp = Math.min(...days.map(d => d.temp))
  const range = maxTemp - minTemp || 1

  // Generate SVG path for temperature curve
  const points = days.map((d, i) => {
    const x = (i / (days.length - 1)) * 100
    const y = 100 - ((d.temp - minTemp) / range) * 80 - 10
    return { x, y }
  })

  const pathD = points.reduce((acc, p, i) => {
    if (i === 0) return `M ${p.x} ${p.y}`
    const prev = points[i - 1]
    const cpx1 = prev.x + (p.x - prev.x) / 3
    const cpx2 = prev.x + (p.x - prev.x) * 2 / 3
    return `${acc} C ${cpx1} ${prev.y} ${cpx2} ${p.y} ${p.x} ${p.y}`
  }, '')

  return (
    <div className="forecast-strip">
      <svg className="forecast-curve" viewBox="0 0 100 100" preserveAspectRatio="none">
        <defs>
          <linearGradient id="curveGrad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="rgba(255,255,255,0.3)" />
            <stop offset="50%" stopColor="rgba(255,255,255,0.8)" />
            <stop offset="100%" stopColor="rgba(255,255,255,0.3)" />
          </linearGradient>
          <linearGradient id="fillGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="rgba(255,255,255,0.08)" />
            <stop offset="100%" stopColor="rgba(255,255,255,0)" />
          </linearGradient>
        </defs>
        {/* Fill area */}
        <path
          d={`${pathD} L 100 100 L 0 100 Z`}
          fill="url(#fillGrad)"
        />
        {/* Curve line */}
        <path
          d={pathD}
          fill="none"
          stroke="url(#curveGrad)"
          strokeWidth="0.4"
          strokeLinecap="round"
        />
        {/* Data points */}
        {points.map((p, i) => (
          <circle
            key={i}
            cx={p.x}
            cy={p.y}
            r={days[i].isToday ? 1.2 : 0.7}
            fill={days[i].isToday ? '#fff' : 'rgba(255,255,255,0.6)'}
          />
        ))}
      </svg>

      <div className="forecast-days">
        {days.map((d, i) => (
          <div key={i} className={`forecast-day ${d.isToday ? 'active' : ''}`}>
            <span className="forecast-temp">{d.temp}°</span>
            <span className="forecast-icon">{getConditionEmoji(d.code)}</span>
            <span className="forecast-label">{d.day}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
