import { useEffect, useState, useRef } from 'react'

/**
 * Animated weather particles — rain, snow, storm lightning, clear sun rays
 */
export default function WeatherParticles({ weatherCode = 0, condition = '' }) {
  const [particles, setParticles] = useState([])
  const containerRef = useRef(null)

  const animation = getAnimationType(weatherCode, condition)

  useEffect(() => {
    const count = animation === 'storm' ? 80 : animation === 'rain' ? 60 : animation === 'snow' ? 50 : animation === 'drizzle' ? 30 : 0
    const items = Array.from({ length: count }).map((_, i) => ({
      id: i,
      left: Math.random() * 100,
      delay: Math.random() * 3,
      duration: animation === 'snow' ? 3 + Math.random() * 4 : 0.3 + Math.random() * 0.5,
      size: animation === 'snow' ? 2 + Math.random() * 4 : 1 + Math.random() * 2,
      opacity: 0.15 + Math.random() * 0.35,
    }))
    setParticles(items)
  }, [animation])

  if (animation === 'none') return null

  return (
    <div ref={containerRef} className="weather-particles-container">
      {/* Lightning flash for storms */}
      {animation === 'storm' && <div className="lightning-overlay" />}

      {/* Rain / Snow particles */}
      {particles.map((p) => (
        <div
          key={p.id}
          className={animation === 'snow' ? 'snow-particle' : 'rain-particle'}
          style={{
            left: `${p.left}%`,
            animationDelay: `${p.delay}s`,
            animationDuration: `${p.duration}s`,
            opacity: p.opacity,
            width: `${p.size}px`,
            height: animation === 'snow' ? `${p.size}px` : `${10 + p.size * 6}px`,
          }}
        />
      ))}

      {/* Sun rays for clear weather */}
      {animation === 'clear' && <div className="sun-rays" />}
    </div>
  )
}

function getAnimationType(code, condition) {
  const lower = (condition || '').toLowerCase()
  if (code >= 95 || lower.includes('storm') || lower.includes('thunder')) return 'storm'
  if (code >= 61 || lower.includes('heavy rain')) return 'rain'
  if (code >= 51 || lower.includes('drizzle')) return 'drizzle'
  if (code >= 71 || lower.includes('snow')) return 'snow'
  if (code >= 45 || lower.includes('fog')) return 'fog'
  if (code < 3 && (lower.includes('clear') || lower.includes('sun'))) return 'clear'
  return 'none'
}
