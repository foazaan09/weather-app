import type {
  CitySuggestion,
  HourlyForecastPoint,
  WeatherData,
  WeatherProvider,
} from './types';
import {
  formatHourLabel,
  mapOpenWeatherIdToGroup,
  mapWmoCodeToCondition,
} from './weatherHelpers.js';

/**
 * Weather API Service
 * -------------------
 * Handles city geocoding and real-time weather fetching.
 * Uses Open-Meteo by default (free, no key needed) and supports OpenWeatherMap.
 */

interface FetchWeatherOptions {
  provider?: WeatherProvider;
  openWeatherApiKey?: string;
  coordinates?: {
    latitude: number;
    longitude: number;
    city?: string;
    region?: string;
    country?: string;
  };
}

interface OpenMeteoGeoResult {
  id: number;
  name: string;
  country: string;
  admin1?: string;
  latitude: number;
  longitude: number;
}

interface OpenMeteoForecastResponse {
  timezone: string;
  current: {
    time: string;
    temperature_2m: number;
    relative_humidity_2m: number;
    apparent_temperature: number;
    is_day: number;
    weather_code: number;
    wind_speed_10m: number;
    surface_pressure: number;
  };
  daily?: {
    temperature_2m_max: number[];
    temperature_2m_min: number[];
  };
  hourly?: {
    time: string[];
    temperature_2m: number[];
    weather_code: number[];
    is_day: number[];
  };
}

interface OpenWeatherResponse {
  name: string;
  coord: { lat: number; lon: number };
  dt: number;
  visibility?: number;
  sys: {
    country: string;
    sunrise: number;
    sunset: number;
  };
  main: {
    temp: number;
    feels_like: number;
    temp_min?: number;
    temp_max?: number;
    humidity: number;
    pressure: number;
  };
  wind: {
    speed: number;
  };
  weather: Array<{
    id: number;
    main: string;
    description: string;
  }>;
}

const GEOCODING_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast';
const OPENWEATHER_URL = 'https://api.openweathermap.org/data/2.5/weather';

/**
 * Searches up to 5 matching cities for the autocomplete dropdown.
 */
export async function searchCities(query: string): Promise<CitySuggestion[]> {
  const trimmed = query.trim();
  if (trimmed.length < 2) {
    return [];
  }

  const url = `${GEOCODING_URL}?name=${encodeURIComponent(
    trimmed
  )}&count=5&language=en&format=json`;

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error('Unable to load city suggestions right now.');
  }

  const data = (await response.json()) as { results?: OpenMeteoGeoResult[] };
  if (!data.results || data.results.length === 0) {
    return [];
  }

  return data.results.map((item) => ({
    id: String(item.id),
    name: item.name,
    country: item.country,
    admin1: item.admin1,
    latitude: item.latitude,
    longitude: item.longitude,
  }));
}

/**
 * Resolves GPS coordinates into a friendly city name when using "Locate".
 */
async function reverseLookupCityName(
  latitude: number,
  longitude: number
): Promise<{ city: string; region: string; country: string }> {
  try {
    const response = await fetch(
      `https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json`,
      { headers: { Accept: 'application/json' } }
    );
    if (!response.ok) {
      throw new Error('Reverse geocoding failed');
    }
    const data = (await response.json()) as {
      address?: {
        city?: string;
        town?: string;
        village?: string;
        state?: string;
        country?: string;
      };
    };
    const addr = data.address ?? {};
    return {
      city: addr.city || addr.town || addr.village || 'Your Location',
      region: addr.state || '',
      country: addr.country || '',
    };
  } catch {
    return {
      city: 'Current Location',
      region: `${latitude.toFixed(2)}°, ${longitude.toFixed(2)}°`,
      country: '',
    };
  }
}

/**
 * Fetches live weather, daily high/low, and next 8 hours from Open-Meteo.
 */
async function fetchFromOpenMeteo(
  cityQuery: string,
  coordinates?: FetchWeatherOptions['coordinates']
): Promise<WeatherData> {
  let targetLat: number;
  let targetLon: number;
  let cityName: string;
  let region: string;
  let country: string;

  if (coordinates) {
    targetLat = coordinates.latitude;
    targetLon = coordinates.longitude;
    if (coordinates.city) {
      cityName = coordinates.city;
      region = coordinates.region ?? '';
      country = coordinates.country ?? '';
    } else {
      const place = await reverseLookupCityName(targetLat, targetLon);
      cityName = place.city;
      region = place.region;
      country = place.country;
    }
  } else {
    const suggestions = await searchCities(cityQuery);
    if (suggestions.length === 0) {
      throw new Error(
        `No matching city found for "${cityQuery}". Check the spelling or include a country name.`
      );
    }
    const bestMatch = suggestions[0];
    targetLat = bestMatch.latitude;
    targetLon = bestMatch.longitude;
    cityName = bestMatch.name;
    region = bestMatch.admin1 ?? '';
    country = bestMatch.country;
  }

  const forecastUrl = `${FORECAST_URL}?latitude=${targetLat}&longitude=${targetLon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code,wind_speed_10m,surface_pressure&daily=temperature_2m_max,temperature_2m_min&hourly=temperature_2m,weather_code,is_day&forecast_days=2&timezone=auto`;

  const response = await fetch(forecastUrl);
  if (!response.ok) {
    throw new Error('Failed to fetch real-time weather data from Open-Meteo.');
  }

  const data = (await response.json()) as OpenMeteoForecastResponse;
  const isDay = data.current.is_day === 1;
  const condition = mapWmoCodeToCondition(data.current.weather_code, isDay);

  const hourlyPreview: HourlyForecastPoint[] = [];
  if (data.hourly && data.hourly.time.length > 0) {
    const currentTime = data.current.time;
    const startIdx = Math.max(
      0,
      data.hourly.time.findIndex((t) => t > currentTime)
    );
    const sliceEnd = Math.min(data.hourly.time.length, startIdx + 8);

    for (let i = startIdx; i < sliceEnd; i += 1) {
      const hourIsDay = data.hourly.is_day[i] === 1;
      const hourCond = mapWmoCodeToCondition(
        data.hourly.weather_code[i],
        hourIsDay
      );
      hourlyPreview.push({
        timeLabel: formatHourLabel(data.hourly.time[i]),
        temperatureC: data.hourly.temperature_2m[i],
        conditionGroup: hourCond.group,
        conditionLabel: hourCond.label,
        isDay: hourIsDay,
      });
    }
  }

  return {
    city: cityName,
    region,
    country,
    latitude: targetLat,
    longitude: targetLon,
    temperatureC: data.current.temperature_2m,
    feelsLikeC: data.current.apparent_temperature,
    tempMinC: data.daily?.temperature_2m_min?.[0] ?? null,
    tempMaxC: data.daily?.temperature_2m_max?.[0] ?? null,
    humidity: data.current.relative_humidity_2m,
    windSpeedKmh: data.current.wind_speed_10m,
    pressureHpa: Math.round(data.current.surface_pressure),
    visibilityKm: null,
    isDay,
    conditionLabel: condition.label,
    conditionDescription: condition.description,
    conditionGroup: condition.group,
    observedAt: data.current.time,
    timezone: data.timezone,
    provider: 'open-meteo',
    hourlyPreview,
  };
}

/**
 * Fetches live weather from OpenWeatherMap when an API key is configured.
 */
async function fetchFromOpenWeather(
  cityQuery: string,
  apiKey: string,
  coordinates?: FetchWeatherOptions['coordinates']
): Promise<WeatherData> {
  if (!apiKey.trim()) {
    throw new Error(
      'An OpenWeatherMap API key is required when using the OpenWeather provider.'
    );
  }

  const queryParam = coordinates
    ? `lat=${coordinates.latitude}&lon=${coordinates.longitude}`
    : `q=${encodeURIComponent(cityQuery.trim())}`;

  const url = `${OPENWEATHER_URL}?${queryParam}&units=metric&appid=${encodeURIComponent(
    apiKey.trim()
  )}`;

  const response = await fetch(url);
  if (!response.ok) {
    if (response.status === 401) {
      throw new Error(
        'Invalid OpenWeather API key. Check your key in API Settings or switch back to Open-Meteo.'
      );
    }
    if (response.status === 404) {
      throw new Error(`City "${cityQuery}" was not found on OpenWeatherMap.`);
    }
    throw new Error('Failed to fetch weather data from OpenWeatherMap.');
  }

  const data = (await response.json()) as OpenWeatherResponse;
  const primary = data.weather[0] ?? {
    id: 800,
    main: 'Clear',
    description: 'clear sky',
  };
  const isDay = data.dt >= data.sys.sunrise && data.dt <= data.sys.sunset;
  const conditionGroup = mapOpenWeatherIdToGroup(primary.id);
  const capitalizedDesc =
    primary.description.charAt(0).toUpperCase() + primary.description.slice(1);

  return {
    city: data.name,
    region: '',
    country: data.sys.country,
    latitude: data.coord.lat,
    longitude: data.coord.lon,
    temperatureC: data.main.temp,
    feelsLikeC: data.main.feels_like,
    tempMinC: data.main.temp_min ?? null,
    tempMaxC: data.main.temp_max ?? null,
    humidity: data.main.humidity,
    windSpeedKmh: data.wind.speed * 3.6,
    pressureHpa: data.main.pressure,
    visibilityKm:
      typeof data.visibility === 'number'
        ? Math.round((data.visibility / 1000) * 10) / 10
        : null,
    isDay,
    conditionLabel: primary.main,
    conditionDescription: capitalizedDesc,
    conditionGroup,
    observedAt: new Date(data.dt * 1000).toISOString(),
    timezone: 'UTC',
    provider: 'openweather',
    hourlyPreview: [],
  };
}

/**
 * Main entry point called by React to fetch weather for a city or coordinates.
 */
export async function fetchWeatherByCity(
  cityQuery: string,
  options: FetchWeatherOptions = {}
): Promise<WeatherData> {
  const provider = options.provider ?? 'open-meteo';
  const trimmed = cityQuery.trim();

  if (!trimmed && !options.coordinates) {
    throw new Error('Please enter a city name to search.');
  }

  if (provider === 'openweather') {
    const key =
      options.openWeatherApiKey ||
      import.meta.env.VITE_OPENWEATHER_API_KEY ||
      '';
    return fetchFromOpenWeather(trimmed, key, options.coordinates);
  }

  return fetchFromOpenMeteo(trimmed, options.coordinates);
}
