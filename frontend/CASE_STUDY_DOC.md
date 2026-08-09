# VigilSense Case Study Documentation

## Project overview
VigilSense is a prototype weather-aware calibration module for a perimeter intrusion detection system (PIDS). It uses live weather data to recommend whether operators should maintain baseline sensitivity, moderate sensitivity, or reduce sensitivity to avoid false alerts.

## System architecture
- Frontend: React + Vite dashboard
- Weather source: Open-Meteo free API
- Recommendation engine: custom logic implemented in the frontend utilities layer
- UI: operator dashboard showing weather metrics, risk score, and calibration actions

## Recommendation logic
The recommendation engine evaluates the following signals:
- Wind speed above 20 km/h raises risk
- Rainfall above 4 mm raises risk
- Humidity above 75% raises risk
- Temperature below 10°C or above 35°C raises risk
- Storm conditions add significant risk

The resulting score maps to:
- 0–44: Maintain baseline
- 45–69: Moderate sensitivity
- 70–100: Reduce sensitivity

## API integration
The dashboard calls the Open-Meteo forecast endpoint for current weather conditions:
- Endpoint: https://api.open-meteo.com/v1/forecast
- Parameters: latitude, longitude, current weather values, timezone

## User workflow
1. The dashboard loads live weather data.
2. The system calculates a weather risk score.
3. The operator sees a recommendation and suggested calibration actions.
4. The dashboard displays a simple operator-ready summary for quick decision-making.

## Presentation summary
This prototype demonstrates how open-source weather data can support perimeter security operators by reducing false alarms caused by environmental noise.
