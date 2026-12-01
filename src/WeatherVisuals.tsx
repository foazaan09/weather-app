import {
  Cloud,
  CloudDrizzle,
  CloudFog,
  CloudLightning,
  CloudMoon,
  CloudRain,
  CloudSnow,
  CloudSun,
  Moon,
  Sun,
} from 'lucide-react';
import type {
  ConditionGroup,
  HourlyForecastPoint,
  TemperatureUnit,
} from './types';
import { formatTemperature } from './weatherHelpers.js';

/**
 * WeatherVisuals
 * --------------
 * Houses all visual weather elements in one place:
 * 1. WeatherIcon: Compact Lucide icons for hourly cards
 * 2. WeatherIllustration: Custom multi-layered SVG artwork for the hero card
 * 3. HourlyTemperatureChart: Smooth SVG temperature curve for the next 8 hours
 */

export function WeatherIcon({
  conditionGroup,
  isDay,
  className = 'w-6 h-6',
}: {
  conditionGroup: ConditionGroup;
  isDay: boolean;
  className?: string;
}) {
  switch (conditionGroup) {
    case 'clear':
      return isDay ? (
        <Sun className={`${className} text-amber-300`} />
      ) : (
        <Moon className={`${className} text-sky-200`} />
      );
    case 'partly-cloudy':
      return isDay ? (
        <CloudSun className={`${className} text-amber-200`} />
      ) : (
        <CloudMoon className={`${className} text-sky-200`} />
      );
    case 'cloudy':
      return <Cloud className={`${className} text-slate-200`} />;
    case 'drizzle':
      return <CloudDrizzle className={`${className} text-cyan-200`} />;
    case 'rain':
      return <CloudRain className={`${className} text-sky-300`} />;
    case 'thunderstorm':
      return <CloudLightning className={`${className} text-violet-300`} />;
    case 'snow':
      return <CloudSnow className={`${className} text-blue-100`} />;
    case 'fog':
      return <CloudFog className={`${className} text-slate-300`} />;
    default:
      return <Cloud className={`${className} text-slate-200`} />;
  }
}

export function WeatherIllustration({
  conditionGroup,
  isDay,
}: {
  conditionGroup: ConditionGroup;
  isDay: boolean;
}) {
  const showSun =
    isDay && (conditionGroup === 'clear' || conditionGroup === 'partly-cloudy');
  const showMoon =
    !isDay &&
    (conditionGroup === 'clear' || conditionGroup === 'partly-cloudy');
  const showCloud = conditionGroup !== 'clear';

  return (
    <div
      className="relative flex h-36 w-36 items-center justify-center sm:h-44 sm:w-44"
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 180 180"
        className="h-full w-full drop-shadow-[0_14px_28px_rgba(0,0,0,0.35)]"
      >
        <defs>
          <radialGradient id="sunGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fde047" />
            <stop offset="65%" stopColor="#f59e0b" />
            <stop offset="100%" stopColor="#ea580c" />
          </radialGradient>
          <linearGradient id="moonGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#f8fafc" />
            <stop offset="100%" stopColor="#93c5fd" />
          </linearGradient>
          <linearGradient id="cloudFront" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.96" />
            <stop offset="100%" stopColor="#cbd5e1" stopOpacity="0.88" />
          </linearGradient>
          <linearGradient id="cloudBack" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#e2e8f0" stopOpacity="0.7" />
            <stop offset="100%" stopColor="#94a3b8" stopOpacity="0.55" />
          </linearGradient>
          <linearGradient id="stormCloud" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#94a3b8" />
            <stop offset="100%" stopColor="#475569" />
          </linearGradient>
        </defs>

        {showSun && (
          <g
            transform={
              conditionGroup === 'partly-cloudy'
                ? 'translate(22, -16) scale(0.75)'
                : 'translate(0, 0)'
            }
          >
            <circle
              cx="90"
              cy="86"
              r="50"
              fill="#fbbf24"
              opacity="0.18"
              className="animate-pulse-soft"
            />
            <circle cx="90" cy="86" r="34" fill="url(#sunGlow)" />
          </g>
        )}

        {showMoon && (
          <g
            transform={
              conditionGroup === 'partly-cloudy'
                ? 'translate(24, -18) scale(0.76)'
                : 'translate(0, 0)'
            }
          >
            <circle cx="90" cy="86" r="46" fill="#38bdf8" opacity="0.14" />
            <path
              d="M104 54a32 32 0 1 0 18 58 26 26 0 1 1-18-58z"
              fill="url(#moonGrad)"
            />
            <circle cx="52" cy="56" r="2.2" fill="#e0f2fe" opacity="0.9" />
            <circle cx="132" cy="50" r="1.8" fill="#e0f2fe" opacity="0.75" />
            <circle cx="138" cy="94" r="2.4" fill="#bae6fd" opacity="0.85" />
          </g>
        )}

        {showCloud && (
          <g className="animate-float-slow">
            <path
              d="M52 94h76a16 16 0 0 0 2-32 22 22 0 0 0-42-6 18 18 0 0 0-34 8 15 15 0 0 0-2 30z"
              fill="url(#cloudBack)"
              transform="translate(12, -10) scale(0.88)"
            />
            <path
              d="M42 118h92a20 20 0 0 0 3-39.8A28 28 0 0 0 83 71a22 22 0 0 0-41 11.5A18 18 0 0 0 42 118z"
              fill={
                conditionGroup === 'thunderstorm'
                  ? 'url(#stormCloud)'
                  : 'url(#cloudFront)'
              }
            />
          </g>
        )}

        {(conditionGroup === 'rain' ||
          conditionGroup === 'drizzle' ||
          conditionGroup === 'thunderstorm') && (
          <g stroke="#7dd3fc" strokeWidth="3.5" strokeLinecap="round">
            <line x1="62" y1="130" x2="56" y2="146" opacity="0.9" />
            <line x1="86" y1="132" x2="80" y2="152" opacity="0.95" />
            <line x1="110" y1="130" x2="104" y2="146" opacity="0.85" />
          </g>
        )}

        {conditionGroup === 'thunderstorm' && (
          <polygon
            points="93,116 81,137 92,137 86,156 107,131 95,131"
            fill="#fde047"
          />
        )}

        {conditionGroup === 'snow' && (
          <g fill="#e0f2fe">
            <circle cx="62" cy="136" r="3.5" />
            <circle cx="88" cy="144" r="4" />
            <circle cx="114" cy="135" r="3.5" />
            <circle cx="74" cy="154" r="2.8" opacity="0.8" />
            <circle cx="102" cy="153" r="2.8" opacity="0.8" />
          </g>
        )}

        {conditionGroup === 'fog' && (
          <g stroke="#cbd5e1" strokeWidth="4" strokeLinecap="round" opacity="0.75">
            <line x1="46" y1="132" x2="132" y2="132" />
            <line x1="56" y1="144" x2="122" y2="144" />
          </g>
        )}
      </svg>
    </div>
  );
}

export function HourlyTemperatureChart({
  points,
  unit,
}: {
  points: HourlyForecastPoint[];
  unit: TemperatureUnit;
}) {
  if (points.length < 2) {
    return null;
  }

  const temps = points.map((p) => formatTemperature(p.temperatureC, unit));
  const minTemp = Math.min(...temps);
  const maxTemp = Math.max(...temps);
  const range = Math.max(1, maxTemp - minTemp);

  const svgWidth = 720;
  const svgHeight = 96;
  const paddingX = 36;
  const paddingTop = 22;
  const paddingBottom = 18;
  const plotHeight = svgHeight - paddingTop - paddingBottom;

  const coords = temps.map((temp, index) => {
    const x =
      paddingX + (index / (temps.length - 1)) * (svgWidth - paddingX * 2);
    const normalized = (temp - minTemp) / range;
    const y = paddingTop + (1 - normalized) * plotHeight;
    return { x, y };
  });

  const linePath = coords.reduce((path, point, index) => {
    if (index === 0) return `M ${point.x} ${point.y}`;
    const prev = coords[index - 1];
    const midX = (prev.x + point.x) / 2;
    return `${path} C ${midX} ${prev.y}, ${midX} ${point.y}, ${point.x} ${point.y}`;
  }, '');

  const areaPath = `${linePath} L ${coords[coords.length - 1].x} ${svgHeight} L ${coords[0].x} ${svgHeight} Z`;

  return (
    <section
      aria-label="Hourly temperature forecast"
      className="rounded-3xl border border-white/15 bg-white/[0.07] p-5 shadow-xl backdrop-blur-2xl sm:p-6"
    >
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-white/65">
          Next 8 Hours Trend
        </h3>
        <span className="font-mono text-xs text-white/55">
          Range: {minTemp}° – {maxTemp}°{unit}
        </span>
      </div>

      <div className="w-full overflow-hidden">
        <svg
          viewBox={`0 0 ${svgWidth} ${svgHeight}`}
          className="h-24 w-full"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="tempAreaGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.35" />
              <stop offset="100%" stopColor="#38bdf8" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path d={areaPath} fill="url(#tempAreaGrad)" />
          <path
            d={linePath}
            fill="none"
            stroke="#7dd3fc"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          {coords.map((pt, idx) => (
            <circle
              key={idx}
              cx={pt.x}
              cy={pt.y}
              r="3.5"
              fill="#ffffff"
              stroke="#38bdf8"
              strokeWidth="2"
            />
          ))}
        </svg>
      </div>

      <div className="mt-2 grid grid-cols-4 gap-2 sm:grid-cols-8">
        {points.map((point) => (
          <div
            key={point.timeLabel}
            className="flex flex-col items-center gap-1.5 rounded-2xl border border-white/10 bg-white/[0.05] px-2 py-3 text-center transition hover:border-white/20 hover:bg-white/10"
          >
            <span className="text-[11px] font-medium text-white/60">
              {point.timeLabel}
            </span>
            <WeatherIcon
              conditionGroup={point.conditionGroup}
              isDay={point.isDay}
              className="h-5 w-5"
            />
            <span className="font-mono text-sm font-semibold text-white tabular-nums">
              {formatTemperature(point.temperatureC, unit)}°
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}
