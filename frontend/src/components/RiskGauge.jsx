import { getRiskColor } from '../utils/weatherBackgrounds'

/**
 * Circular SVG risk gauge
 */
export default function RiskGauge({ score = 0, level = 'LOW' }) {
  const radius = 52
  const circumference = 2 * Math.PI * radius
  const progress = (score / 100) * circumference
  const color = getRiskColor(level)

  return (
    <div className="risk-gauge">
      <svg width="130" height="130" viewBox="0 0 130 130">
        <circle
          cx="65" cy="65" r={radius}
          fill="none"
          stroke="rgba(255,255,255,0.06)"
          strokeWidth="6"
        />
        <circle
          cx="65" cy="65" r={radius}
          fill="none"
          stroke={color}
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference - progress}
          style={{
            transform: 'rotate(-90deg)',
            transformOrigin: '65px 65px',
            transition: 'stroke-dashoffset 1s ease, stroke 0.5s ease',
            filter: `drop-shadow(0 0 6px ${color}40)`,
          }}
        />
      </svg>
      <div className="risk-gauge-center">
        <span className="risk-gauge-score" style={{ color }}>{score}</span>
        <span className="risk-gauge-label">RISK</span>
      </div>
    </div>
  )
}
