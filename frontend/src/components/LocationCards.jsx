import { MapPin, Wind, Droplets, Gauge } from "lucide-react";
import { getConditionEmoji } from "../utils/weatherService";

/**
 * Right sidebar — location weather cards
 * Shows current location + recent search history
 */
export default function LocationCards({ weather, history = [] }) {
  // Build cards from history or fallback to single card
  const cards =
    history.length > 0
      ? history.slice(0, 5).map((h) => ({
          // Prefer explicit history location, fall back to any available name or current weather location
          location:
            h.location || h.name || weather.location || "Unknown location",
          temperature: h.temperature ?? weather.temperature,
          condition: h.condition || weather.condition,
          code: h.weatherCode ?? weather.weatherCode,
          humidity: h.humidity ?? weather.humidity,
          windSpeed: h.windSpeed ?? weather.windSpeed,
          rainfall: h.rainfall ?? weather.rainfall,
          time: h.timestamp,
          riskLevel: h.riskLevel || "LOW",
        }))
      : [
          {
            location: weather.location || "Current Location",
            temperature: weather.temperature,
            condition: weather.condition,
            code: weather.weatherCode,
            humidity: weather.humidity,
            windSpeed: weather.windSpeed,
            rainfall: weather.rainfall,
            time: weather.timestamp,
            riskLevel: "LOW",
          },
        ];

  return (
    <div className="location-cards">
      <div className="loc-cards-title">
        <MapPin size={14} />
        <span>Weather Stations</span>
      </div>

      {cards.map((card, i) => (
        <div
          key={i}
          className={`location-card ${i === 0 ? "primary" : "secondary"}`}
        >
          {i === 0 ? (
            // Primary card — full detail
            <>
              <div className="loc-card-header">
                <MapPin size={14} />
                <span>{card.location}</span>
              </div>
              <div className="loc-card-temp">
                <span className="temp-value">{card.temperature}</span>
                <span className="temp-unit">°C</span>
                <span className="temp-emoji">
                  {getConditionEmoji(card.code)}
                </span>
              </div>
              <div className="loc-card-condition">{card.condition}</div>
              <div className="loc-card-details">
                <div className="loc-detail">
                  <Wind size={12} />
                  <span>{card.windSpeed} km/h</span>
                </div>
                <div className="loc-detail">
                  <Droplets size={12} />
                  <span>{card.humidity}%</span>
                </div>
                <div className="loc-detail">
                  <Gauge size={12} />
                  <span>{card.rainfall}mm</span>
                </div>
              </div>
            </>
          ) : (
            // Secondary card — compact
            <>
              <div className="loc-card-meta">
                <span className="loc-name">{card.location}</span>
                <span className="loc-condition">{card.condition}</span>
                {card.time && (
                  <span className="loc-time">
                    {new Date(card.time).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                )}
              </div>
              <div className="loc-card-right">
                <span className="loc-temp">{card.temperature}°</span>
                <span className="loc-emoji">
                  {getConditionEmoji(card.code)}
                </span>
              </div>
            </>
          )}
        </div>
      ))}

      {cards.length === 1 && (
        <div className="loc-empty-hint">
          Search for cities to see them appear here.
        </div>
      )}
    </div>
  );
}
