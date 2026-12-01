import type { ConditionGroup, TemperatureUnit, WeatherTheme } from './types';

export const POPULAR_CITIES: string[];

export function mapWmoCodeToCondition(
  code: number,
  isDay: boolean
): {
  label: string;
  description: string;
  group: ConditionGroup;
};

export function mapOpenWeatherIdToGroup(weatherId: number): ConditionGroup;

export function formatTemperature(tempC: number, unit: TemperatureUnit): number;

export function formatWindSpeed(kmh: number, unit: TemperatureUnit): string;

export function formatHourLabel(isoString: string): string;

export function formatObservedTime(isoString: string): string;

export function getHumidityComfort(humidity: number): string;

export function getWeatherTheme(
  conditionGroup: ConditionGroup,
  isDay: boolean
): WeatherTheme;
