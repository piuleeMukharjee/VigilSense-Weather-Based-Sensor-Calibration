# VigilSense Prototype

This frontend prototype demonstrates a weather-based sensor calibration recommendation system for a perimeter intrusion detection platform.

## Features
- Fetches live weather data from Open-Meteo
- Evaluates wind, rainfall, humidity, temperature, and storm conditions
- Recommends whether to maintain baseline, moderate, or reduce sensitivity
- Presents an operator-friendly dashboard with calibration guidance

## Run locally
1. Install dependencies: `npm install`
2. Start the app: `npm run dev`
3. Open the local URL shown by Vite

## Recommendation logic
The recommendation engine combines weather pressure factors into a risk score:
- Wind above 20 km/h adds risk
- Rainfall above 4 mm adds risk
- High humidity above 75% adds risk
- Extreme temperatures below 10°C or above 35°C add risk
- Storm conditions add significant risk

## Notes
This prototype uses the Open-Meteo free API and is intended for demonstration and educational purposes.
