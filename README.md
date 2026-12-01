# Atmosphere — Real-Time Weather App (Task 03)

A modern, responsive Weather Dashboard built with **React**, **TypeScript**, **JavaScript**, and **Tailwind CSS** using a simple, flat `src/` layout.

## Key Features

- **City Search with Live Autocomplete**: Debounced geocoding search suggests matching cities worldwide as you type.
- **Bento Weather Dashboard**:
  - **Hero Card**: City name, local observation time, oversized temperature, daily high/low, feels-like temperature, and custom layered SVG weather artwork.
  - **Core Weather Metrics**: Dedicated cards for **Temperature**, **Condition**, **Humidity** (with visual comfort meter), **Wind Speed**, and **Pressure / Visibility**.
  - **Next 8 Hours Temperature Trend**: Smooth SVG Bezier curve and hourly forecast breakdown.
- **Geolocation Support**: One-click **Locate** button to load weather for your current coordinates.
- **Dual API Provider Support**:
  - **Open-Meteo (Default)**: Works immediately out of the box with live data and zero API key setup.
  - **OpenWeatherMap (Optional)**: Switch anytime via the Settings modal or `VITE_OPENWEATHER_API_KEY` in `.env`.

---

## Simple Flat Project Structure

```text
src/
├── main.tsx              # React entry point
├── App.tsx               # Root state management, header, and layout
├── index.css             # Tailwind CSS directives
├── types.ts              # Shared TypeScript interfaces (WeatherData, etc.)
├── weatherApi.ts         # Fetch & normalize live data from Open-Meteo / OpenWeather
├── weatherHelpers.js     # Pure JavaScript helpers (unit conversion, themes, codes)
├── weatherHelpers.d.ts   # Type declarations for weatherHelpers.js
├── SearchBar.tsx         # Search input, autocomplete dropdown, Locate, quick chips
├── WeatherCard.tsx       # Bento dashboard (hero card + Temperature/Condition/Humidity)
├── WeatherVisuals.tsx    # Icons, custom SVG weather artwork, and 8-hour SVG chart
└── ApiSettingsModal.tsx  # Modal to switch between Open-Meteo and OpenWeatherMap
```

---

## Running Locally

```bash
npm install
npm run typecheck
npm run dev
```

Build for production:

```bash
npm run build
```
