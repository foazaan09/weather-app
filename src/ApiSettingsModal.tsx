import { useState } from 'react';
import { Check, KeyRound, X } from 'lucide-react';
import type { WeatherProvider } from './types';

/**
 * ApiSettingsModal
 * ----------------
 * Modal allowing the user to keep Open-Meteo (default, no key required)
 * or switch to OpenWeatherMap using their own API key.
 */

interface ApiSettingsModalProps {
  isOpen: boolean;
  provider: WeatherProvider;
  openWeatherKey: string;
  onSave: (provider: WeatherProvider, apiKey: string) => void;
  onClose: () => void;
}

export function ApiSettingsModal({
  isOpen,
  provider,
  openWeatherKey,
  onSave,
  onClose,
}: ApiSettingsModalProps) {
  const [selectedProvider, setSelectedProvider] =
    useState<WeatherProvider>(provider);
  const [apiKeyInput, setApiKeyInput] = useState(openWeatherKey);

  if (!isOpen) return null;

  function handleSave(event: React.FormEvent) {
    event.preventDefault();
    onSave(selectedProvider, apiKeyInput.trim());
    onClose();
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="api-settings-title"
    >
      <div className="w-full max-w-md rounded-3xl border border-white/15 bg-slate-900 p-6 text-white shadow-2xl">
        <div className="flex items-center justify-between">
          <h2 id="api-settings-title" className="text-lg font-bold">
            Weather API Source
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close settings"
            className="rounded-full p-1.5 text-white/60 transition hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <p className="mt-1.5 text-sm text-white/65">
          Uses <strong className="text-white">Open-Meteo</strong> by default
          (free, real-time, zero API key required). Optionally switch to{' '}
          <strong className="text-white">OpenWeatherMap</strong> with your own
          API key.
        </p>

        <form onSubmit={handleSave} className="mt-5 space-y-4">
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => setSelectedProvider('open-meteo')}
              className={`rounded-2xl border p-3 text-left transition ${
                selectedProvider === 'open-meteo'
                  ? 'border-sky-400 bg-sky-400/15'
                  : 'border-white/10 bg-white/5 hover:bg-white/10'
              }`}
            >
              <p className="text-sm font-semibold">Open-Meteo</p>
              <p className="mt-0.5 text-xs text-white/60">No key needed</p>
            </button>

            <button
              type="button"
              onClick={() => setSelectedProvider('openweather')}
              className={`rounded-2xl border p-3 text-left transition ${
                selectedProvider === 'openweather'
                  ? 'border-sky-400 bg-sky-400/15'
                  : 'border-white/10 bg-white/5 hover:bg-white/10'
              }`}
            >
              <p className="text-sm font-semibold">OpenWeather</p>
              <p className="mt-0.5 text-xs text-white/60">API key required</p>
            </button>
          </div>

          {selectedProvider === 'openweather' && (
            <div className="space-y-1.5">
              <label
                htmlFor="openweather-key"
                className="flex items-center gap-1.5 text-xs font-medium text-white/75"
              >
                <KeyRound className="h-3.5 w-3.5 text-sky-300" />
                OpenWeatherMap API Key
              </label>
              <input
                id="openweather-key"
                type="password"
                value={apiKeyInput}
                onChange={(e) => setApiKeyInput(e.target.value)}
                placeholder="Paste your OpenWeather API key..."
                className="w-full rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-sm text-white placeholder-white/40 focus:border-sky-400 focus:outline-none"
              />
            </div>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-white/15 px-4 py-2 text-sm font-medium text-white/80 transition hover:bg-white/10"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-sky-400 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-sky-300"
            >
              <Check className="h-4 w-4" />
              Apply
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
