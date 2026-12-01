import {
  Clock,
  Droplets,
  Eye,
  Gauge,
  MapPin,
  Moon,
  Sun,
  Thermometer,
  Wind,
} from 'lucide-react';
import type { TemperatureUnit, WeatherData } from './types';
import {
  formatObservedTime,
  formatTemperature,
  formatWindSpeed,
  getHumidityComfort,
  getWeatherTheme,
} from './weatherHelpers.js';
import {
  HourlyTemperatureChart,
  WeatherIllustration,
} from './WeatherVisuals';

/**
 * WeatherCard
 * -----------
 * Main Bento-grid weather dashboard showing:
 * - Hero card (city, time, oversized temperature, custom SVG illustration)
 * - Detail cards (Temperature, Condition, Humidity meter, Wind & Pressure)
 * - Next 8 Hours Temperature Trend chart
 */

interface WeatherCardProps {
  weather: WeatherData;
  unit: TemperatureUnit;
}

export function WeatherCard({ weather, unit }: WeatherCardProps) {
  const theme = getWeatherTheme(weather.conditionGroup, weather.isDay);
  const displayTemp = formatTemperature(weather.temperatureC, unit);
  const displayFeelsLike = formatTemperature(weather.feelsLikeC, unit);
  const displayMin =
    weather.tempMinC !== null
      ? formatTemperature(weather.tempMinC, unit)
      : null;
  const displayMax =
    weather.tempMaxC !== null
      ? formatTemperature(weather.tempMaxC, unit)
      : null;

  const locationSubtitle = [weather.region, weather.country]
    .filter(Boolean)
    .join(', ');

  return (
    <section
      aria-label="Current weather dashboard"
      className="animate-fade-in-up grid grid-cols-1 gap-4 lg:grid-cols-12"
    >
      {/* Hero Summary Card */}
      <div className="relative flex flex-col justify-between overflow-hidden rounded-3xl border border-white/15 bg-white/[0.07] p-6 shadow-2xl backdrop-blur-2xl sm:p-8 lg:col-span-7">
        <div
          className={`pointer-events-none absolute -right-14 -top-14 h-64 w-64 rounded-full blur-3xl ${theme.orbPrimary}`}
          aria-hidden="true"
        />

        <div className="relative flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <MapPin className="h-5 w-5 shrink-0 text-sky-300" />
              <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
                {weather.city}
              </h2>
            </div>
            {locationSubtitle && (
              <p className="mt-1 pl-7 text-sm text-white/65">
                {locationSubtitle}
              </p>
            )}
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.08] px-3 py-1 text-xs font-medium text-white/80">
            <Clock className="h-3.5 w-3.5 text-sky-300" />
            {formatObservedTime(weather.observedAt)}
          </span>
        </div>

        <div className="relative my-6 flex flex-col-reverse items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-start gap-1">
              <span className="font-mono text-7xl font-bold leading-none tracking-tighter text-white tabular-nums sm:text-8xl">
                {displayTemp}
              </span>
              <span className="mt-1 font-mono text-3xl font-semibold text-white/75">
                °{unit}
              </span>
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-2.5">
              <span
                className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${theme.accentBadge}`}
              >
                {weather.conditionLabel}
              </span>
              <span className="text-sm text-white/75">
                {weather.conditionDescription}
              </span>
            </div>
          </div>

          <WeatherIllustration
            conditionGroup={weather.conditionGroup}
            isDay={weather.isDay}
          />
        </div>

        <div className="relative flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4 text-xs text-white/65">
          <div className="flex items-center gap-4 font-mono">
            {displayMax !== null && displayMin !== null && (
              <span>
                H: <strong className="text-white">{displayMax}°</strong> · L:{' '}
                <strong className="text-white">{displayMin}°</strong>
              </span>
            )}
            <span>
              Feels like{' '}
              <strong className="text-white">
                {displayFeelsLike}°{unit}
              </strong>
            </span>
          </div>
          <span className="font-mono text-white/45">
            {weather.latitude.toFixed(2)}°N, {weather.longitude.toFixed(2)}°E
          </span>
        </div>
      </div>

      {/* Weather Details Stack */}
      <div className="flex flex-col gap-3.5 lg:col-span-5">
        <div className="rounded-2xl border border-white/15 bg-white/[0.07] p-4 backdrop-blur-2xl transition hover:border-white/25 hover:bg-white/[0.1]">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-white/60">
              <Thermometer className="h-4 w-4 text-amber-300" />
              Temperature
            </span>
            <span className="text-xs text-white/55">
              Feels like {displayFeelsLike}°{unit}
            </span>
          </div>
          <div className="mt-2.5 flex items-baseline justify-between">
            <p className="font-mono text-2xl font-bold text-white tabular-nums">
              {displayTemp}°{unit}
            </p>
            {displayMax !== null && displayMin !== null && (
              <p className="font-mono text-xs text-white/65">
                Today {displayMin}° / {displayMax}°
              </p>
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-white/15 bg-white/[0.07] p-4 backdrop-blur-2xl transition hover:border-white/25 hover:bg-white/[0.1]">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-white/60">
              {weather.isDay ? (
                <Sun className="h-4 w-4 text-amber-300" />
              ) : (
                <Moon className="h-4 w-4 text-sky-300" />
              )}
              Condition
            </span>
            <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-medium text-white/75">
              {weather.isDay ? 'Daytime' : 'Nighttime'}
            </span>
          </div>
          <p className="mt-2.5 text-2xl font-bold text-white">
            {weather.conditionLabel}
          </p>
          <p className="mt-0.5 text-xs text-white/60">
            {weather.conditionDescription}
          </p>
        </div>

        <div className="rounded-2xl border border-white/15 bg-white/[0.07] p-4 backdrop-blur-2xl transition hover:border-white/25 hover:bg-white/[0.1]">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-white/60">
              <Droplets className="h-4 w-4 text-sky-300" />
              Humidity
            </span>
            <span className="text-xs font-medium text-sky-200/85">
              {getHumidityComfort(weather.humidity)}
            </span>
          </div>
          <div className="mt-2.5 flex items-baseline justify-between">
            <p className="font-mono text-2xl font-bold text-white tabular-nums">
              {weather.humidity}%
            </p>
            <span className="text-xs text-white/50">Relative moisture</span>
          </div>
          <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-gradient-to-r from-sky-400 to-cyan-300 transition-all duration-500"
              style={{
                width: `${Math.min(100, Math.max(0, weather.humidity))}%`,
              }}
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3.5">
          <div className="rounded-2xl border border-white/15 bg-white/[0.07] p-4 backdrop-blur-2xl">
            <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-white/60">
              <Wind className="h-3.5 w-3.5 text-teal-300" />
              Wind
            </div>
            <p className="mt-2 font-mono text-lg font-bold text-white tabular-nums">
              {formatWindSpeed(weather.windSpeedKmh, unit)}
            </p>
          </div>

          <div className="rounded-2xl border border-white/15 bg-white/[0.07] p-4 backdrop-blur-2xl">
            <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-white/60">
              {weather.visibilityKm !== null ? (
                <Eye className="h-3.5 w-3.5 text-indigo-300" />
              ) : (
                <Gauge className="h-3.5 w-3.5 text-indigo-300" />
              )}
              {weather.visibilityKm !== null ? 'Visibility' : 'Pressure'}
            </div>
            <p className="mt-2 font-mono text-lg font-bold text-white tabular-nums">
              {weather.visibilityKm !== null
                ? `${weather.visibilityKm} km`
                : `${weather.pressureHpa} hPa`}
            </p>
          </div>
        </div>
      </div>

      {/* Hourly Forecast Trend */}
      {weather.hourlyPreview.length >= 2 && (
        <div className="lg:col-span-12">
          <HourlyTemperatureChart points={weather.hourlyPreview} unit={unit} />
        </div>
      )}
    </section>
  );
}
