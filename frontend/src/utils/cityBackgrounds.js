/**
 * City Background Service
 * Uses Picsum (no API key) with a seeded image per city for deterministic
 * city backgrounds. Falls back to weather-condition-based images (CSS
 * gradients) when appropriate. Picsum does not support semantic search,
 * so we derive a unique seed from the city name to provide distinct imagery.
 */

const PICSUM_SEED_BASE = "https://picsum.photos/seed";

// City-specific search terms for Unsplash
const CITY_KEYWORDS = {
  chandigarh: "chandigarh india city",
  agra: "taj mahal agra india",
  delhi: "delhi india gate",
  mumbai: "mumbai skyline india",
  bangalore: "bangalore india city",
  kolkata: "kolkata india howrah",
  jaipur: "jaipur india pink city",
  hyderabad: "hyderabad india charminar",
  chennai: "chennai india marina beach",
  pune: "pune india city",
  london: "london big ben skyline",
  paris: "paris eiffel tower",
  "new york": "new york manhattan skyline",
  tokyo: "tokyo skyline japan",
  dubai: "dubai skyline burj khalifa",
  singapore: "singapore skyline marina bay",
  sydney: "sydney opera house",
  rome: "rome colosseum",
  barcelona: "barcelona spain",
  istanbul: "istanbul turkey",
  bangkok: "bangkok thailand temple",
  seoul: "seoul korea skyline",
  beijing: "beijing china",
  shanghai: "shanghai skyline",
  "hong kong": "hong kong skyline",
  "los angeles": "los angeles hollywood",
  "san francisco": "san francisco golden gate",
  chicago: "chicago skyline",
  toronto: "toronto cn tower",
  dubai: "dubai skyline",
  moscow: "moscow red square",
  berlin: "berlin brandenburg gate",
  amsterdam: "amsterdam canal",
  vienna: "vienna austria",
  prague: "prague czech republic",
  lisbon: "lisbon portugal",
  athens: "athens greece acropolis",
  cairo: "cairo pyramids egypt",
  nairobi: "nairobi kenya",
  "cape town": "cape town table mountain",
  "rio de janeiro": "rio de janeiro christ redeemer",
  "buenos aires": "buenos aires argentina",
  "mexico city": "mexico city",
  jakarta: "jakarta indonesia",
  manila: "manila philippines",
  "kuala lumpur": "kuala lumpur petronas towers",
  hanoi: "hanoi vietnam",
  taipei: "taipei 101 taiwan",
  osaka: "osaka japan castle",
  kyoto: "kyoto japan temple",
  melbourne: "melbourne australia",
  auckland: "auckland new zealand",
  perth: "perth australia",
  doha: "doha qatar skyline",
  riyadh: "riyadh saudi arabia",
  tehran: "tehran iran",
  karachi: "karachi pakistan",
  lahore: "lahore pakistan",
  dhaka: "dhaka bangladesh",
  colombo: "colombo sri lanka",
  kathmandu: "kathmandu nepal",
  "ho chi minh": "ho chi minh city vietnam",
  guangzhou: "guangzhou china",
  shenzhen: "shenzhen china",
  chengdu: "chengdu china",
  warsaw: "warsaw poland",
  budapest: "budapest hungary",
  zurich: "zurich switzerland",
  stockholm: "stockholm sweden",
  oslo: "oslo norway",
  helsinki: "helsinki finland",
  copenhagen: "copenhagen denmark",
  dublin: "dublin ireland",
  edinburgh: "edinburgh scotland castle",
  mumbai: "mumbai gateway of india",
};

// Weather condition fallback images
const WEATHER_IMAGES = {
  storm: "storm,thunderstorm,dark clouds",
  rain: "rain,heavy rain,storm clouds",
  snow: "snow,winter,snowfall",
  cloudy: "clouds,overcast,gray sky",
  clear: "clear sky,blue sky,sunny",
  fog: "fog,mist,foggy",
  drizzle: "light rain,drizzle",
  default: "weather,sky,landscape",
};

/**
 * Get a background image URL for a given city and weather condition.
 * Returns an Unsplash image URL (no API key needed).
 */
export function getCityBackgroundUrl(cityName, condition = "clear") {
  if (!cityName) return getWeatherFallbackUrl(condition);

  const normalizedCity = cityName.toLowerCase().trim();

  // Build a deterministic picsum seed based on the city name. This avoids
  // relying on third-party search APIs and works without API keys.
  const seed =
    encodeURIComponent(normalizedCity.replace(/\s+/g, "-")) || "city";
  // Use a slightly smaller image size for performance on some networks
  return `${PICSUM_SEED_BASE}/${seed}/1920/1080`;
}

function getWeatherFallbackUrl(condition) {
  const lower = (condition || "").toLowerCase();
  let searchTerm = WEATHER_IMAGES.default;

  if (lower.includes("storm") || lower.includes("thunder"))
    searchTerm = WEATHER_IMAGES.storm;
  else if (lower.includes("rain") || lower.includes("heavy"))
    searchTerm = WEATHER_IMAGES.rain;
  else if (lower.includes("snow") || lower.includes("sleet"))
    searchTerm = WEATHER_IMAGES.snow;
  else if (lower.includes("fog") || lower.includes("mist"))
    searchTerm = WEATHER_IMAGES.fog;
  else if (lower.includes("drizzle")) searchTerm = WEATHER_IMAGES.drizzle;
  else if (lower.includes("cloud") || lower.includes("overcast"))
    searchTerm = WEATHER_IMAGES.cloudy;
  else if (lower.includes("clear") || lower.includes("sun"))
    searchTerm = WEATHER_IMAGES.clear;

  return `${UNSPLASH_BASE}/?${encodeURIComponent(searchTerm)}&fit=crop&q=80`;
}

/**
 * Preload an image and return a promise
 */
export function preloadImage(url) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(url);
    img.onerror = () => reject(new Error("Image load failed"));
    img.src = url;
  });
}
