const WEATHER_API_BASE =
  process.env.WEATHER_API_BASE || "https://api.open-meteo.com";
const GEOCODING_API_BASE =
  process.env.GEOCODING_API_BASE || "https://geocoding-api.open-meteo.com";

/**
 * Map Open-Meteo / WMO weather codes to human labels.
 * Uses explicit matching per WMO codes instead of broad numeric ranges
 * to avoid misclassification of partly-clear / clear codes.
 */
export function getWeatherConditionLabel(code) {
  // handle null/undefined
  if (code === null || code === undefined) return "Unknown";

  // WMO-based mapping (common Open-Meteo codes)
  // 0: Clear sky
  // 1: Mainly clear
  // 2: Partly cloudy
  // 3: Overcast
  // 45,48: Fog/mist
  // 51,53,55: Drizzle
  // 61,63,65: Rain
  // 71,73,75: Snow
  // 80,81,82: Rain showers
  // 95,96,99: Thunderstorm / hail

  if (code === 0) return "Clear";
  if (code === 1) return "Mainly Clear";
  if (code === 2) return "Partly Cloudy";
  if (code === 3) return "Overcast";
  if (code === 45 || code === 48) return "Fog";
  if (code === 51 || code === 53 || code === 55) return "Drizzle";
  if (code === 61 || code === 63 || code === 65) return "Rain";
  if (code === 71 || code === 73 || code === 75) return "Snow";
  if (code === 80 || code === 81 || code === 82) return "Showers";
  if (code >= 95) return "Storm";

  // Fallback
  return "Cloudy";
}

export function isStormCondition(code) {
  return code >= 95;
}

function findClosestHourlyIndex(timestamp, hourlyTimes = []) {
  if (!timestamp || !Array.isArray(hourlyTimes)) return -1;
  const target = Date.parse(timestamp);
  if (Number.isNaN(target)) return -1;

  let bestIndex = -1;
  let bestDiff = Infinity;

  hourlyTimes.forEach((value, index) => {
    const timeValue = Date.parse(value);
    if (Number.isNaN(timeValue)) return;
    const diff = Math.abs(timeValue - target);
    if (diff < bestDiff) {
      bestDiff = diff;
      bestIndex = index;
    }
  });

  return bestIndex;
}

export function normalizeCurrentWeather(apiResponse) {
  const current = apiResponse.current_weather || {};
  const hourly = apiResponse.hourly || {};
  const timeIndex = findClosestHourlyIndex(current.time, hourly.time);

  const temperature = current.temperature ?? null;
  const apparentTemperature = hourly.apparent_temperature?.[timeIndex] ?? null;
  const humidity =
    current.humidity ?? hourly.relativehumidity_2m?.[timeIndex] ?? null;
  const windSpeed = current.windspeed ?? current.wind_speed_10m ?? null;
  const windDirection =
    current.winddirection ?? current.wind_direction_10m ?? null;
  const rainfall = hourly.precipitation?.[timeIndex] ?? null;
  const precipitationProbability =
    hourly.precipitation_probability?.[timeIndex] ?? null;
  const weatherCode =
    current.weathercode ?? hourly.weathercode?.[timeIndex] ?? null;
  const condition = getWeatherConditionLabel(weatherCode);
  const storm = isStormCondition(weatherCode);

  return {
    temperature,
    apparentTemperature,
    humidity,
    windSpeed,
    windDirection,
    rainfall,
    precipitationProbability,
    weatherCode,
    condition,
    storm,
    timestamp: current.time || hourly.time?.[timeIndex] || null,
  };
}

export function getLocationLabel(geo) {
  if (!geo) return "Unknown location";
  const parts = [geo.name, geo.admin1, geo.country].filter(Boolean);
  return parts.join(", ");
}

export function analyzeWeather(current) {
  const temperature = Number(current.temperature ?? 0);
  const apparentTemperature = Number(
    current.apparentTemperature ?? temperature,
  );
  const humidity = Number(current.humidity ?? 0);
  const windSpeed = Number(current.windSpeed ?? 0);
  const rainfall = Number(current.rainfall ?? 0);
  const precipitationProbability = Number(
    current.precipitationProbability ?? 0,
  );
  const storm = Boolean(current.storm);

  const factors = [];
  let score = 0;

  if (windSpeed <= 15) {
    factors.push({
      name: "Wind",
      value: windSpeed,
      status: "Normal",
      detail: "Wind is steady and unlikely to cause false alarms.",
    });
  } else if (windSpeed <= 25) {
    score += 15;
    factors.push({
      name: "Wind",
      value: windSpeed,
      status: "Elevated",
      detail: "Wind is moderate and may create sensor noise.",
    });
  } else if (windSpeed <= 40) {
    score += 30;
    factors.push({
      name: "Wind",
      value: windSpeed,
      status: "High",
      detail: "Strong wind increases the risk of false alarms.",
    });
  } else {
    score += 45;
    factors.push({
      name: "Wind",
      value: windSpeed,
      status: "Severe",
      detail: "Very strong wind may trigger perimeter sensors.",
    });
  }

  if (rainfall === 0) {
    factors.push({
      name: "Rain",
      value: rainfall,
      status: "Dry",
      detail: "No rainfall detected.",
    });
  } else if (rainfall <= 4) {
    score += 10;
    factors.push({
      name: "Rain",
      value: rainfall,
      status: "Light",
      detail: "Light rain may create intermittent noise.",
    });
  } else if (rainfall <= 15) {
    score += 25;
    factors.push({
      name: "Rain",
      value: rainfall,
      status: "Heavy",
      detail: "Heavy rain is likely to impact sensor reliability.",
    });
  } else {
    score += 35;
    factors.push({
      name: "Rain",
      value: rainfall,
      status: "Severe",
      detail: "Very heavy rain is a high false alarm risk.",
    });
  }

  if (humidity <= 65) {
    factors.push({
      name: "Humidity",
      value: humidity,
      status: "Normal",
      detail: "Humidity is within normal operating limits.",
    });
  } else if (humidity <= 80) {
    score += 10;
    factors.push({
      name: "Humidity",
      value: humidity,
      status: "Elevated",
      detail: "Humidity is elevated and may influence sensor behavior.",
    });
  } else if (humidity <= 90) {
    score += 15;
    factors.push({
      name: "Humidity",
      value: humidity,
      status: "High",
      detail: "High humidity can affect perimeter sensors.",
    });
  } else {
    score += 20;
    factors.push({
      name: "Humidity",
      value: humidity,
      status: "Severe",
      detail: "Very high humidity increases false alarm risk.",
    });
  }

  if (temperature < 10 || temperature > 33) {
    score += 15;
    factors.push({
      name: "Temperature",
      value: temperature,
      status: "Extreme",
      detail: "Temperature is outside the ideal operating range.",
    });
  } else if (temperature < 15 || temperature > 30) {
    score += 8;
    factors.push({
      name: "Temperature",
      value: temperature,
      status: "Elevated",
      detail: "Temperature is slightly outside the optimal range.",
    });
  } else {
    factors.push({
      name: "Temperature",
      value: temperature,
      status: "Normal",
      detail: "Temperature is within optimal range.",
    });
  }

  if (storm) {
    score += 30;
    factors.push({
      name: "Storm",
      value: storm ? 1 : 0,
      status: "Severe",
      detail: "Storm or thunderstorm conditions detected.",
    });
  } else if (precipitationProbability >= 50) {
    score += 10;
    factors.push({
      name: "Storm",
      value: precipitationProbability,
      status: "Possible",
      detail: "There is a high likelihood of precipitation.",
    });
  } else {
    factors.push({
      name: "Storm",
      value: precipitationProbability,
      status: "None",
      detail: "No storm conditions detected.",
    });
  }

  const riskScore = Math.min(100, Math.round(score));
  let riskLevel = "LOW";
  let sensitivity = "HIGH";
  let threshold = "Maintain or increase sensitivity as conditions are stable.";
  let filter = "Standard signal filtering.";
  let alertQueue = "Process alerts normally.";
  let manualOverride = "No mandatory operator override required.";

  if (riskScore >= 80) {
    riskLevel = "SEVERE";
    sensitivity = "LOW";
    threshold =
      "Lower sensitivity to the minimum and apply enhanced filtering.";
    filter = "Use aggressive wind and rain filtering.";
    alertQueue = "Hold suspicious alerts for manual validation.";
    manualOverride = "Force operator acknowledgement for alerts.";
  } else if (riskScore >= 60) {
    riskLevel = "HIGH";
    sensitivity = "MEDIUM";
    threshold =
      "Reduce sensitivity to avoid false alarms during harsh weather.";
    filter = "Enable enhanced noise filtering.";
    alertQueue = "Review alerts before escalation.";
    manualOverride = "Recommend operator confirmation for suspicious events.";
  } else if (riskScore >= 35) {
    riskLevel = "MODERATE";
    sensitivity = "MEDIUM";
    threshold = "Slightly reduce sensitivity and monitor conditions.";
    filter = "Use standard filtering with vigilance.";
    alertQueue = "Continue alert processing with caution.";
    manualOverride = "Optional manual review if alerts increase.";
  } else {
    riskLevel = "LOW";
    sensitivity = "HIGH";
    threshold = "Maintain high sensitivity for reliable detection.";
    filter = "Use normal signal filtering.";
    alertQueue = "Process alerts normally.";
    manualOverride = "Manual override optional.";
  }

  const explanation = factors.map(
    (factor) => `${factor.name}: ${factor.status} — ${factor.detail}`,
  );

  return {
    riskScore,
    riskLevel,
    sensitivity,
    threshold,
    filter,
    alertQueue,
    manualOverride,
    factors,
    explanation,
  };
}

export async function searchLocation(query) {
  const url = `${GEOCODING_API_BASE}/v1/search?name=${encodeURIComponent(query)}&count=6&language=en&format=json`;
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error("Location search failed");
  }
  const data = await response.json();
  return data.results || [];
}

export async function reverseGeocode(latitude, longitude) {
  const url = `${GEOCODING_API_BASE}/v1/reverse?latitude=${latitude}&longitude=${longitude}&language=en&count=1&format=json`;
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error("Reverse geocoding failed");
  }
  const data = await response.json();
  return data.results?.[0] ?? null;
}

export function buildHourlyHistory(apiResponse, hours = 24) {
  const hourly = apiResponse.hourly || {};
  const times = hourly.time || [];
  const result = [];

  for (let i = 0; i < times.length; i += 1) {
    result.push({
      time: times[i],
      temperature: hourly.temperature_2m?.[i] ?? null,
      apparentTemperature: hourly.apparent_temperature?.[i] ?? null,
      humidity: hourly.relativehumidity_2m?.[i] ?? null,
      windSpeed: hourly.wind_speed_10m?.[i] ?? null,
      windDirection: hourly.wind_direction_10m?.[i] ?? null,
      rainfall: hourly.precipitation?.[i] ?? null,
      precipitationProbability: hourly.precipitation_probability?.[i] ?? null,
      weatherCode: hourly.weathercode?.[i] ?? null,
    });
  }

  return result.slice(-hours);
}

export async function fetchWeatherForLocation(latitude, longitude, hours = 24) {
  const hourlyFields = [
    "temperature_2m",
    "apparent_temperature",
    "relativehumidity_2m",
    "wind_speed_10m",
    "wind_direction_10m",
    "precipitation",
    "precipitation_probability",
    "weathercode",
  ].join(",");

  const url = `${WEATHER_API_BASE}/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true&hourly=${hourlyFields}&forecast_days=1&timezone=auto`;
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error("Weather API request failed");
  }
  const data = await response.json();
  return data;
}
