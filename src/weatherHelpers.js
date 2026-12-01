/**
 * JavaScript helper functions for weather code mapping, unit conversion,
 * humidity comfort labels, and dynamic Tailwind CSS themes.
 */

export const POPULAR_CITIES = [
  'London',
  'New York',
  'Tokyo',
  'Mumbai',
  'Paris',
  'Sydney',
];

/**
 * Converts Open-Meteo WMO weather codes into readable labels and visual groups.
 *
 * @param {number} code
 * @param {boolean} isDay
 */
export function mapWmoCodeToCondition(code, isDay) {
  if (code === 0) {
    return {
      label: isDay ? 'Clear Sky' : 'Clear Night',
      description: isDay
        ? 'Bright sunshine and clear horizons'
        : 'Calm, starlit night sky',
      group: 'clear',
    };
  }
  if (code === 1 || code === 2) {
    return {
      label: 'Partly Cloudy',
      description: 'Light cloud cover with gentle sunbreaks',
      group: 'partly-cloudy',
    };
  }
  if (code === 3) {
    return {
      label: 'Overcast',
      description: 'Uniform cloud layer across the sky',
      group: 'cloudy',
    };
  }
  if (code === 45 || code === 48) {
    return {
      label: 'Foggy',
      description: 'Misty air with lower visibility',
      group: 'fog',
    };
  }
  if (code >= 51 && code <= 57) {
    return {
      label: 'Drizzle',
      description: 'Light, steady misting rain',
      group: 'drizzle',
    };
  }
  if ((code >= 61 && code <= 67) || (code >= 80 && code <= 82)) {
    return {
      label: code === 65 || code === 82 ? 'Heavy Rain' : 'Rain',
      description: 'Active rainfall — keep an umbrella handy',
      group: 'rain',
    };
  }
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) {
    return {
      label: 'Snow',
      description: 'Crisp air with active snowfall',
      group: 'snow',
    };
  }
  if (code >= 95 && code <= 99) {
    return {
      label: 'Thunderstorm',
      description: 'Storm cells with gusty winds and lightning',
      group: 'thunderstorm',
    };
  }

  return {
    label: 'Cloudy',
    description: 'Mild atmospheric cloud cover',
    group: 'cloudy',
  };
}

/**
 * Maps OpenWeatherMap condition IDs (2xx-8xx) to internal condition groups.
 *
 * @param {number} weatherId
 */
export function mapOpenWeatherIdToGroup(weatherId) {
  if (weatherId >= 200 && weatherId < 300) return 'thunderstorm';
  if (weatherId >= 300 && weatherId < 400) return 'drizzle';
  if (weatherId >= 500 && weatherId < 600) return 'rain';
  if (weatherId >= 600 && weatherId < 700) return 'snow';
  if (weatherId >= 700 && weatherId < 800) return 'fog';
  if (weatherId === 800) return 'clear';
  if (weatherId === 801 || weatherId === 802) return 'partly-cloudy';
  return 'cloudy';
}

/**
 * Converts Celsius temperature to °C or °F and rounds it.
 *
 * @param {number} tempC
 * @param {'C' | 'F'} unit
 * @returns {number}
 */
export function formatTemperature(tempC, unit) {
  if (unit === 'F') {
    return Math.round((tempC * 9) / 5 + 32);
  }
  return Math.round(tempC);
}

/**
 * Formats wind speed in km/h (metric) or mph (imperial).
 *
 * @param {number} kmh
 * @param {'C' | 'F'} unit
 * @returns {string}
 */
export function formatWindSpeed(kmh, unit) {
  if (unit === 'F') {
    return `${Math.round(kmh * 0.621371)} mph`;
  }
  return `${Math.round(kmh)} km/h`;
}

/**
 * Formats an ISO timestamp (e.g. "2026-12-01T14:00") into "2 PM".
 *
 * @param {string} isoString
 * @returns {string}
 */
export function formatHourLabel(isoString) {
  const timePart = isoString.split('T')[1];
  if (!timePart) return isoString;
  const [hourStr] = timePart.split(':');
  const hour = Number.parseInt(hourStr, 10);
  if (Number.isNaN(hour)) return timePart;
  const suffix = hour >= 12 ? 'PM' : 'AM';
  const hour12 = hour % 12 === 0 ? 12 : hour % 12;
  return `${hour12} ${suffix}`;
}

/**
 * Formats an ISO timestamp into a short observation time like "2:15 PM".
 *
 * @param {string} isoString
 * @returns {string}
 */
export function formatObservedTime(isoString) {
  const timePart = isoString.split('T')[1];
  if (!timePart) return 'Updated just now';
  const [hourStr, minuteStr = '00'] = timePart.split(':');
  const hour = Number.parseInt(hourStr, 10);
  if (Number.isNaN(hour)) return 'Updated just now';
  const suffix = hour >= 12 ? 'PM' : 'AM';
  const hour12 = hour % 12 === 0 ? 12 : hour % 12;
  return `${hour12}:${minuteStr.slice(0, 2)} ${suffix}`;
}

/**
 * Returns a short comfort description for relative humidity percentage.
 *
 * @param {number} humidity
 * @returns {string}
 */
export function getHumidityComfort(humidity) {
  if (humidity < 30) return 'Dry air';
  if (humidity <= 60) return 'Comfortable';
  if (humidity <= 75) return 'Slightly humid';
  return 'High moisture';
}

/**
 * Returns dynamic Tailwind CSS classes matched to weather and day/night.
 *
 * @param {string} conditionGroup
 * @param {boolean} isDay
 */
export function getWeatherTheme(conditionGroup, isDay) {
  if (!isDay) {
    if (conditionGroup === 'thunderstorm' || conditionGroup === 'rain') {
      return {
        background: 'from-[#070b19] via-[#131936] to-[#0a0f1f]',
        orbPrimary: 'bg-indigo-500/20',
        orbSecondary: 'bg-cyan-500/15',
        accentBadge: 'bg-indigo-400/15 text-indigo-200 border-indigo-400/30',
      };
    }
    return {
      background: 'from-[#060b18] via-[#0f1d3a] to-[#081022]',
      orbPrimary: 'bg-sky-500/20',
      orbSecondary: 'bg-indigo-500/15',
      accentBadge: 'bg-sky-400/15 text-sky-200 border-sky-400/30',
    };
  }

  switch (conditionGroup) {
    case 'clear':
      return {
        background: 'from-[#0c2d57] via-[#12487c] to-[#0a1d38]',
        orbPrimary: 'bg-amber-400/25',
        orbSecondary: 'bg-sky-400/20',
        accentBadge: 'bg-amber-400/15 text-amber-100 border-amber-300/30',
      };
    case 'partly-cloudy':
      return {
        background: 'from-[#0b1f3a] via-[#173760] to-[#0d192b]',
        orbPrimary: 'bg-sky-400/25',
        orbSecondary: 'bg-amber-300/15',
        accentBadge: 'bg-sky-400/15 text-sky-100 border-sky-300/30',
      };
    case 'rain':
    case 'drizzle':
      return {
        background: 'from-[#0b1623] via-[#133246] to-[#09121c]',
        orbPrimary: 'bg-cyan-400/20',
        orbSecondary: 'bg-blue-500/15',
        accentBadge: 'bg-cyan-400/15 text-cyan-100 border-cyan-300/30',
      };
    case 'thunderstorm':
      return {
        background: 'from-[#0b0a1c] via-[#221942] to-[#090d1a]',
        orbPrimary: 'bg-violet-500/25',
        orbSecondary: 'bg-sky-500/15',
        accentBadge: 'bg-violet-400/15 text-violet-100 border-violet-300/30',
      };
    case 'snow':
      return {
        background: 'from-[#14263c] via-[#244161] to-[#0f1c2d]',
        orbPrimary: 'bg-blue-200/20',
        orbSecondary: 'bg-sky-300/15',
        accentBadge: 'bg-blue-200/15 text-blue-50 border-blue-200/30',
      };
    case 'fog':
    case 'cloudy':
    default:
      return {
        background: 'from-[#111927] via-[#1f2c3f] to-[#0c121b]',
        orbPrimary: 'bg-slate-400/20',
        orbSecondary: 'bg-sky-400/10',
        accentBadge: 'bg-slate-300/15 text-slate-100 border-slate-300/25',
      };
  }
}
