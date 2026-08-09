export function getCalibrationRecommendation(weather) {
  const {
    windSpeed = 0,
    rainfall = 0,
    humidity = 0,
    temperature = 0,
    storm = false,
  } = weather || {}

  let riskScore = 0
  let action = 'Maintain baseline'
  let severity = 'Low'
  let rationale = 'Weather remains within normal operating limits for perimeter sensing.'
  const factors = []

  if (windSpeed > 20) riskScore += 25
  if (rainfall > 4) riskScore += 20
  if (humidity > 75) riskScore += 15
  if (temperature < 10 || temperature > 35) riskScore += 10
  if (storm) riskScore += 25

  if (riskScore >= 70) {
    action = 'Reduce sensitivity'
    severity = 'High'
    rationale = 'Strong wind, rainfall, and storm conditions can trigger false alarms, so sensors should be dampened.'
  } else if (riskScore >= 45) {
    action = 'Moderate sensitivity'
    severity = 'Medium'
    rationale = 'Weather is creating moderate interference; a cautious adjustment is recommended.'
  } else {
    action = 'Maintain baseline'
    severity = 'Low'
    rationale = 'Weather remains within normal operating limits for perimeter sensing.'
  }

  // Build a more detailed recommendation shape expected by the dashboard
  // Factors and simple explanations
  if (windSpeed <= 15) {
    factors.push({ name: 'Wind', value: windSpeed, status: 'Normal', detail: 'Wind is steady and unlikely to cause false alarms.' })
  } else if (windSpeed <= 25) {
    factors.push({ name: 'Wind', value: windSpeed, status: 'Elevated', detail: 'Moderate wind may create sensor noise.' })
  } else if (windSpeed <= 40) {
    factors.push({ name: 'Wind', value: windSpeed, status: 'High', detail: 'Strong wind increases false alarm risk.' })
  } else {
    factors.push({ name: 'Wind', value: windSpeed, status: 'Severe', detail: 'Very strong wind may trigger perimeter sensors.' })
  }

  if (rainfall === 0) {
    factors.push({ name: 'Rain', value: rainfall, status: 'Dry', detail: 'No rainfall detected.' })
  } else if (rainfall <= 4) {
    factors.push({ name: 'Rain', value: rainfall, status: 'Light', detail: 'Light rain may create intermittent noise.' })
  } else if (rainfall <= 15) {
    factors.push({ name: 'Rain', value: rainfall, status: 'Heavy', detail: 'Heavy rain likely impacts sensor reliability.' })
  } else {
    factors.push({ name: 'Rain', value: rainfall, status: 'Severe', detail: 'Very heavy rain is a high false alarm risk.' })
  }

  if (humidity <= 65) {
    factors.push({ name: 'Humidity', value: humidity, status: 'Normal', detail: 'Humidity within normal operating limits.' })
  } else if (humidity <= 80) {
    factors.push({ name: 'Humidity', value: humidity, status: 'Elevated', detail: 'Humidity is elevated and may influence sensors.' })
  } else if (humidity <= 90) {
    factors.push({ name: 'Humidity', value: humidity, status: 'High', detail: 'High humidity can affect sensors.' })
  } else {
    factors.push({ name: 'Humidity', value: humidity, status: 'Severe', detail: 'Very high humidity increases false alarm risk.' })
  }

  if (temperature < 10 || temperature > 33) {
    factors.push({ name: 'Temperature', value: temperature, status: 'Extreme', detail: 'Temperature outside ideal operating range.' })
  } else if (temperature < 15 || temperature > 30) {
    factors.push({ name: 'Temperature', value: temperature, status: 'Elevated', detail: 'Temperature slightly outside optimal range.' })
  } else {
    factors.push({ name: 'Temperature', value: temperature, status: 'Normal', detail: 'Temperature within optimal range.' })
  }

  if (storm) {
    factors.push({ name: 'Storm', value: 1, status: 'Severe', detail: 'Storm or thunderstorm conditions detected.' })
  } else {
    factors.push({ name: 'Storm', value: 0, status: 'None', detail: 'No storm conditions detected.' })
  }

  const riskLevel = riskScore >= 80 ? 'SEVERE' : riskScore >= 60 ? 'HIGH' : riskScore >= 35 ? 'MODERATE' : 'LOW'
  const sensitivity = riskLevel === 'SEVERE' ? 'LOW' : riskLevel === 'HIGH' ? 'MEDIUM' : riskLevel === 'MODERATE' ? 'MEDIUM' : 'HIGH'
  const threshold = riskLevel === 'SEVERE' ? 'Lower sensitivity to minimum and apply enhanced filtering.' : riskLevel === 'HIGH' ? 'Reduce sensitivity to avoid false alarms during harsh weather.' : riskLevel === 'MODERATE' ? 'Slightly reduce sensitivity and monitor conditions.' : 'Maintain high sensitivity for reliable detection.'
  const filter = riskLevel === 'SEVERE' ? 'Use aggressive wind and rain filtering.' : riskLevel === 'HIGH' ? 'Enable enhanced noise filtering.' : 'Use normal signal filtering.'
  const alertQueue = riskLevel === 'SEVERE' ? 'Hold suspicious alerts for manual validation.' : riskLevel === 'HIGH' ? 'Review alerts before escalation.' : 'Process alerts normally.'
  const manualOverride = riskLevel === 'SEVERE' ? 'Force operator acknowledgement for alerts.' : 'Manual override optional.'

  const explanation = factors.map((f) => `${f.name}: ${f.status} — ${f.detail}`)

  return {
    action,
    severity,
    riskScore: Math.min(100, Math.round(riskScore)),
    rationale,
    // dashboard expected fields
    riskLevel,
    sensitivity,
    threshold,
    filter,
    alertQueue,
    manualOverride,
    factors,
    explanation,
  }
}
