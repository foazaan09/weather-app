import { useCallback, useEffect, useState } from 'react';
import { AlertCircle, CloudSun, RefreshCw, Settings } from 'lucide-react';
import { ApiSettingsModal } from './ApiSettingsModal';
import { SearchBar } from './SearchBar';
import type {
  CitySuggestion,
  TemperatureUnit,
  WeatherData,
  WeatherProvider,
} from './types';
import { fetchWeatherByCity } from './weatherApi';
import { WeatherCard } from './WeatherCard';
import { getWeatherTheme } from './weatherHelpers.js';

/**
 * App (Root Component)
 * --------------------
 * Manages application state:
 * - Current weather data, loading skeleton, and error messages
 * - Temperature unit preference (°C / °F) persisted in localStorage
 * - Recent city searches and active API provider
 */

const STORAGE_RECENT_KEY = 'atmosphere_recent_cities';
const STORAGE_UNIT_KEY = 'atmosphere_temp_unit';
const STORAGE_PROVIDER_KEY = 'atmosphere_provider';
const STORAGE_OW_KEY = 'atmosphere_openweather_key';
const MAX_RECENT_CITIES = 5;

function readStoredCities(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_RECENT_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.slice(0, MAX_RECENT_CITIES) : [];
  } catch {
    return [];
  }
}

export function App() {
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [isLocating, setIsLocating] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const [unit, setUnit] = useState<TemperatureUnit>(() => {
    const saved = localStorage.getItem(STORAGE_UNIT_KEY);
    return saved === 'F' ? 'F' : 'C';
  });

  const [recentCities, setRecentCities] = useState<string[]>(readStoredCities);

  const [provider, setProvider] = useState<WeatherProvider>(() => {
    const saved = localStorage.getItem(STORAGE_PROVIDER_KEY);
    return saved === 'openweather' ? 'openweather' : 'open-meteo';
  });

  const [openWeatherKey, setOpenWeatherKey] = useState<string>(
    () => localStorage.getItem(STORAGE_OW_KEY) ?? ''
  );

  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  const saveRecentCity = useCallback((cityName: string) => {
    const cleanName = cityName.trim();
    if (!cleanName) return;

    setRecentCities((prev) => {
      const withoutDuplicate = prev.filter(
        (item) => item.toLowerCase() !== cleanName.toLowerCase()
      );
      const next = [cleanName, ...withoutDuplicate].slice(0, MAX_RECENT_CITIES);
      localStorage.setItem(STORAGE_RECENT_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const loadWeather = useCallback(
    async (
      cityQuery: string,
      options?: {
        coordinates?: {
          latitude: number;
          longitude: number;
          city?: string;
          region?: string;
          country?: string;
        };
        overrideProvider?: WeatherProvider;
        overrideKey?: string;
      }
    ) => {
      setLoading(true);
      setError(null);
      try {
        const result = await fetchWeatherByCity(cityQuery, {
          provider: options?.overrideProvider ?? provider,
          openWeatherApiKey: options?.overrideKey ?? openWeatherKey,
          coordinates: options?.coordinates,
        });
        setWeather(result);
        saveRecentCity(result.city);
      } catch (err) {
        const message =
          err instanceof Error
            ? err.message
            : 'Unable to retrieve weather data right now.';
        setError(message);
      } finally {
        setLoading(false);
      }
    },
    [provider, openWeatherKey, saveRecentCity]
  );

  useEffect(() => {
    const initialCity = recentCities[0] ?? 'London';
    void loadWeather(initialCity);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handleToggleUnit(nextUnit: TemperatureUnit) {
    setUnit(nextUnit);
    localStorage.setItem(STORAGE_UNIT_KEY, nextUnit);
  }

  function handleSelectSuggestion(suggestion: CitySuggestion) {
    void loadWeather(suggestion.name, {
      coordinates: {
        latitude: suggestion.latitude,
        longitude: suggestion.longitude,
        city: suggestion.name,
        region: suggestion.admin1,
        country: suggestion.country,
      },
    });
  }

  function handleUseCurrentLocation() {
    if (!navigator.geolocation) {
      setError('Geolocation is not supported by your browser.');
      return;
    }

    setIsLocating(true);
    setError(null);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setIsLocating(false);
        void loadWeather('', {
          coordinates: {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          },
        });
      },
      () => {
        setIsLocating(false);
        setError(
          'Location access was denied. Please search for a city by name.'
        );
      },
      { timeout: 10000 }
    );
  }

  function handleRefresh() {
    if (!weather) return;
    void loadWeather(weather.city, {
      coordinates: {
        latitude: weather.latitude,
        longitude: weather.longitude,
        city: weather.city,
        region: weather.region,
        country: weather.country,
      },
    });
  }

  function handleSaveSettings(
    nextProvider: WeatherProvider,
    nextApiKey: string
  ) {
    setProvider(nextProvider);
    setOpenWeatherKey(nextApiKey);
    localStorage.setItem(STORAGE_PROVIDER_KEY, nextProvider);
    localStorage.setItem(STORAGE_OW_KEY, nextApiKey);

    const activeCity = weather?.city || recentCities[0] || 'London';
    void loadWeather(activeCity, {
      overrideProvider: nextProvider,
      overrideKey: nextApiKey,
    });
  }

  const theme = weather
    ? getWeatherTheme(weather.conditionGroup, weather.isDay)
    : getWeatherTheme('partly-cloudy', true);

  return (
    <div
      className={`relative min-h-screen overflow-hidden bg-gradient-to-br ${theme.background} text-white transition-colors duration-700`}
    >
      <div
        className={`pointer-events-none absolute -left-32 top-16 h-96 w-96 rounded-full blur-[120px] transition-colors duration-700 ${theme.orbPrimary}`}
        aria-hidden="true"
      />
      <div
        className={`pointer-events-none absolute -right-24 bottom-12 h-96 w-96 rounded-full blur-[120px] transition-colors duration-700 ${theme.orbSecondary}`}
        aria-hidden="true"
      />

      <div className="relative mx-auto flex min-h-screen max-w-5xl flex-col px-4 py-6 sm:px-6 sm:py-8">
        {/* Top Header */}
        <header className="mb-7 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/15 bg-white/10 shadow-lg backdrop-blur-md">
              <CloudSun className="h-6 w-6 text-sky-300" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold tracking-tight text-white sm:text-2xl">
                  Atmosphere
                </h1>
                <span className="hidden items-center gap-1.5 rounded-full border border-emerald-400/25 bg-emerald-400/10 px-2.5 py-0.5 text-[11px] font-medium text-emerald-200 sm:inline-flex">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  {provider === 'openweather'
                    ? 'OpenWeather'
                    : 'Open-Meteo Live'}
                </span>
              </div>
              <p className="text-xs text-white/60">
                Real-time weather &amp; atmospheric telemetry
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div
              className="inline-flex rounded-xl border border-white/15 bg-white/10 p-1 backdrop-blur-md"
              role="group"
              aria-label="Temperature unit"
            >
              {(['C', 'F'] as TemperatureUnit[]).map((u) => (
                <button
                  key={u}
                  type="button"
                  onClick={() => handleToggleUnit(u)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                    unit === u
                      ? 'bg-white text-slate-950 shadow-sm'
                      : 'text-white/75 hover:text-white'
                  }`}
                >
                  °{u}
                </button>
              ))}
            </div>

            {weather && (
              <button
                type="button"
                onClick={handleRefresh}
                disabled={loading}
                title="Refresh live weather"
                aria-label="Refresh live weather"
                className="rounded-xl border border-white/15 bg-white/10 p-2.5 text-white/80 backdrop-blur-md transition hover:bg-white/20 hover:text-white disabled:opacity-50"
              >
                <RefreshCw
                  className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`}
                />
              </button>
            )}

            <button
              type="button"
              onClick={() => setIsSettingsOpen(true)}
              title="Configure Weather API provider"
              aria-label="Configure Weather API provider"
              className="rounded-xl border border-white/15 bg-white/10 p-2.5 text-white/80 backdrop-blur-md transition hover:bg-white/20 hover:text-white"
            >
              <Settings className="h-4 w-4" />
            </button>
          </div>
        </header>

        {/* Main Dashboard */}
        <main className="flex-1 space-y-5">
          <SearchBar
            activeCity={weather?.city}
            onSearchCity={(city) => void loadWeather(city)}
            onSelectSuggestion={handleSelectSuggestion}
            onUseCurrentLocation={handleUseCurrentLocation}
            isLoading={loading}
            isLocating={isLocating}
            recentCities={recentCities}
          />

          {error && (
            <div
              role="alert"
              className="flex items-start gap-3 rounded-2xl border border-rose-400/30 bg-rose-500/15 p-4 text-sm text-rose-100 backdrop-blur-xl"
            >
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-300" />
              <div className="flex-1">
                <p className="font-semibold">Weather Lookup Failed</p>
                <p className="mt-0.5 text-rose-100/80">{error}</p>
              </div>
              <button
                type="button"
                onClick={() => setError(null)}
                className="rounded-lg px-2.5 py-1 text-xs font-medium text-rose-200 transition hover:bg-rose-400/20"
              >
                Dismiss
              </button>
            </div>
          )}

          {loading && !weather && (
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
              <div className="h-72 animate-pulse rounded-3xl border border-white/10 bg-white/[0.07] lg:col-span-7" />
              <div className="space-y-3.5 lg:col-span-5">
                <div className="h-24 animate-pulse rounded-2xl border border-white/10 bg-white/[0.07]" />
                <div className="h-24 animate-pulse rounded-2xl border border-white/10 bg-white/[0.07]" />
                <div className="h-24 animate-pulse rounded-2xl border border-white/10 bg-white/[0.07]" />
              </div>
              <div className="h-44 animate-pulse rounded-3xl border border-white/10 bg-white/[0.07] lg:col-span-12" />
            </div>
          )}

          {weather && <WeatherCard weather={weather} unit={unit} />}
        </main>
      </div>

      {isSettingsOpen && (
        <ApiSettingsModal
          isOpen={isSettingsOpen}
          provider={provider}
          openWeatherKey={openWeatherKey}
          onSave={handleSaveSettings}
          onClose={() => setIsSettingsOpen(false)}
        />
      )}
    </div>
  );
}

export default App;
