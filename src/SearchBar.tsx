import { useEffect, useRef, useState } from 'react';
import { Loader2, MapPin, Navigation, Search, X } from 'lucide-react';
import type { CitySuggestion } from './types';
import { searchCities } from './weatherApi';
import { POPULAR_CITIES } from './weatherHelpers.js';

/**
 * SearchBar
 * ---------
 * City search input with debounced live autocomplete, GPS geolocation,
 * and quick-select chips for recent or popular cities.
 */

interface SearchBarProps {
  activeCity?: string;
  onSearchCity: (city: string) => void;
  onSelectSuggestion: (suggestion: CitySuggestion) => void;
  onUseCurrentLocation: () => void;
  isLoading: boolean;
  isLocating: boolean;
  recentCities: string[];
}

export function SearchBar({
  activeCity,
  onSearchCity,
  onSelectSuggestion,
  onUseCurrentLocation,
  isLoading,
  isLocating,
  recentCities,
}: SearchBarProps) {
  const [inputValue, setInputValue] = useState('');
  const [suggestions, setSuggestions] = useState<CitySuggestion[]>([]);
  const [isSuggesting, setIsSuggesting] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const trimmed = inputValue.trim();
    if (trimmed.length < 2) {
      setSuggestions([]);
      setIsSuggesting(false);
      return;
    }

    let isCancelled = false;
    setIsSuggesting(true);

    const timer = window.setTimeout(async () => {
      try {
        const results = await searchCities(trimmed);
        if (!isCancelled) {
          setSuggestions(results);
        }
      } catch {
        if (!isCancelled) {
          setSuggestions([]);
        }
      } finally {
        if (!isCancelled) {
          setIsSuggesting(false);
        }
      }
    }, 280);

    return () => {
      isCancelled = true;
      window.clearTimeout(timer);
    };
  }, [inputValue]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setShowDropdown(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    const trimmed = inputValue.trim();
    if (!trimmed) return;
    setShowDropdown(false);
    onSearchCity(trimmed);
  }

  function handlePickSuggestion(item: CitySuggestion) {
    setInputValue(item.name);
    setShowDropdown(false);
    onSelectSuggestion(item);
  }

  function handleQuickCity(city: string) {
    setInputValue(city);
    setShowDropdown(false);
    onSearchCity(city);
  }

  const quickChips = recentCities.length > 0 ? recentCities : POPULAR_CITIES;

  return (
    <div ref={containerRef} className="w-full space-y-3">
      <form
        onSubmit={handleSubmit}
        className="relative flex flex-col gap-2.5 sm:flex-row"
      >
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/55"
            aria-hidden="true"
          />
          <input
            type="text"
            value={inputValue}
            onChange={(e) => {
              setInputValue(e.target.value);
              setShowDropdown(true);
            }}
            onFocus={() => setShowDropdown(true)}
            placeholder="Search any city worldwide (e.g., London, Tokyo, Mumbai)..."
            aria-label="Search city name"
            className="w-full rounded-2xl border border-white/15 bg-white/[0.08] py-3.5 pl-11 pr-10 text-sm text-white placeholder-white/45 shadow-inner backdrop-blur-xl transition focus:border-sky-300/60 focus:bg-white/[0.12] focus:outline-none focus:ring-2 focus:ring-sky-400/25 sm:text-base"
          />

          {inputValue && (
            <button
              type="button"
              onClick={() => {
                setInputValue('');
                setSuggestions([]);
              }}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-white/55 transition hover:bg-white/15 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          )}

          {showDropdown &&
            inputValue.trim().length >= 2 &&
            (suggestions.length > 0 || isSuggesting) && (
              <div className="absolute left-0 right-0 top-full z-30 mt-2 overflow-hidden rounded-2xl border border-white/15 bg-slate-950/95 shadow-2xl backdrop-blur-2xl">
                {isSuggesting && suggestions.length === 0 ? (
                  <div className="flex items-center gap-2 px-4 py-3 text-sm text-white/70">
                    <Loader2 className="h-4 w-4 animate-spin text-sky-300" />
                    Finding matching cities...
                  </div>
                ) : (
                  <ul role="listbox" aria-label="City suggestions">
                    {suggestions.map((item) => (
                      <li key={item.id}>
                        <button
                          type="button"
                          onClick={() => handlePickSuggestion(item)}
                          className="flex w-full items-center justify-between px-4 py-3 text-left text-sm text-white/90 transition hover:bg-white/10"
                        >
                          <span className="flex items-center gap-2.5">
                            <MapPin className="h-4 w-4 shrink-0 text-sky-300" />
                            <span className="font-semibold">{item.name}</span>
                            {item.admin1 && (
                              <span className="text-white/55">
                                {item.admin1},
                              </span>
                            )}
                            <span className="text-white/65">
                              {item.country}
                            </span>
                          </span>
                          <span className="font-mono text-xs text-white/40">
                            {item.latitude.toFixed(1)}°,{' '}
                            {item.longitude.toFixed(1)}°
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
        </div>

        <div className="flex gap-2">
          <button
            type="submit"
            disabled={isLoading || !inputValue.trim()}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-2xl bg-white px-6 py-3.5 text-sm font-semibold text-slate-950 shadow-lg transition hover:bg-sky-100 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50 sm:flex-initial"
          >
            {isLoading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Loading</span>
              </>
            ) : (
              <span>Search</span>
            )}
          </button>

          <button
            type="button"
            onClick={onUseCurrentLocation}
            disabled={isLocating || isLoading}
            title="Use my current location"
            aria-label="Use my current location"
            className="inline-flex items-center justify-center gap-2 rounded-2xl border border-white/15 bg-white/[0.08] px-4 py-3.5 text-sm font-medium text-white/85 backdrop-blur-xl transition hover:bg-white/15 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isLocating ? (
              <Loader2 className="h-4 w-4 animate-spin text-sky-300" />
            ) : (
              <Navigation className="h-4 w-4 text-sky-300" />
            )}
            <span className="hidden sm:inline">Locate</span>
          </button>
        </div>
      </form>

      <div className="flex flex-wrap items-center gap-2">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-white/45">
          {recentCities.length > 0 ? 'Recent' : 'Explore'}
        </span>
        {quickChips.map((city) => {
          const isActive = activeCity?.toLowerCase() === city.toLowerCase();
          return (
            <button
              key={city}
              type="button"
              onClick={() => handleQuickCity(city)}
              className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
                isActive
                  ? 'border-sky-300/50 bg-sky-400/20 text-sky-100'
                  : 'border-white/10 bg-white/[0.05] text-white/75 hover:border-white/25 hover:bg-white/10 hover:text-white'
              }`}
            >
              {city}
            </button>
          );
        })}
      </div>
    </div>
  );
}
