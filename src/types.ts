/**
 * Core TypeScript types for the Weather App.
 * Keeping API data normalized into one WeatherData shape lets the UI
 * work identically with Open-Meteo and OpenWeatherMap.
 */

export type WeatherProvider = 'open-meteo' | 'openweather';

export type TemperatureUnit = 'C' | 'F';

export type ConditionGroup =
  | 'clear'
  | 'partly-cloudy'
  | 'cloudy'
  | 'rain'
  | 'drizzle'
  | 'thunderstorm'
  | 'snow'
  | 'fog';

export interface CitySuggestion {
  id: string;
  name: string;
  country: string;
  admin1?: string;
  latitude: number;
  longitude: number;
}

export interface HourlyForecastPoint {
  timeLabel: string;
  temperatureC: number;
  conditionGroup: ConditionGroup;
  conditionLabel: string;
  isDay: boolean;
}

export interface WeatherData {
  city: string;
  region: string;
  country: string;
  latitude: number;
  longitude: number;
  temperatureC: number;
  feelsLikeC: number;
  tempMinC: number | null;
  tempMaxC: number | null;
  humidity: number;
  windSpeedKmh: number;
  pressureHpa: number;
  visibilityKm: number | null;
  isDay: boolean;
  conditionLabel: string;
  conditionDescription: string;
  conditionGroup: ConditionGroup;
  observedAt: string;
  timezone: string;
  provider: WeatherProvider;
  hourlyPreview: HourlyForecastPoint[];
}

export interface WeatherTheme {
  background: string;
  orbPrimary: string;
  orbSecondary: string;
  accentBadge: string;
}
