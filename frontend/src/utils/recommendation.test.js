import { describe, expect, it } from 'vitest'
import { getCalibrationRecommendation } from './recommendation.js'

describe('getCalibrationRecommendation', () => {
  it('reduces sensitivity during stormy weather', () => {
    const recommendation = getCalibrationRecommendation({
      windSpeed: 28,
      rainfall: 9,
      humidity: 90,
      temperature: 18,
      storm: true,
    })

    expect(recommendation.action).toBe('Reduce sensitivity')
    expect(recommendation.severity).toBe('High')
    expect(recommendation.riskScore).toBeGreaterThan(70)
  })

  it('keeps baseline tuning in calm conditions', () => {
    const recommendation = getCalibrationRecommendation({
      windSpeed: 6,
      rainfall: 0.4,
      humidity: 45,
      temperature: 24,
      storm: false,
    })

    expect(recommendation.action).toBe('Maintain baseline')
    expect(recommendation.severity).toBe('Low')
    expect(recommendation.riskScore).toBeLessThan(45)
  })
})
