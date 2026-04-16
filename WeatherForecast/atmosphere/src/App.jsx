import {
  useEffect,
  useMemo,
  useRef,
  useState,
  useCallback,
  useDeferredValue,
  startTransition,
} from 'react'
import { AnimatePresence, motion as Motion } from 'motion/react'
import {
  AlertTriangle,
  Compass,
  Droplets,
  Gauge,
  MapPinned,
  MoonStar,
  Search,
  Sparkles,
  SunMedium,
  Telescope,
  Wind,
  Zap,
  CloudRain,
  CloudSun,
  Navigation,
  ThermometerSun,
  ChevronRight,
  Star,
  Clock3,
  Waves,
  Eye,
  ShieldAlert,
  LoaderCircle,
  LocateFixed,
  X,
} from 'lucide-react'
import { MapContainer, Marker, Popup, TileLayer } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

const API_ROOT = 'https://api.weatherapi.com/v1'
const STORAGE_KEY = 'atmosphere_weatherapi_key'
const SAVED_KEY = 'atmosphere_saved_locations'
const DEFAULT_CITY = 'Tokyo'

const scenePalette = {
  sunny: {
    accent: '#ff8a00',
    accentSoft: 'rgba(255, 138, 0, 0.22)',
    gradient:
      'radial-gradient(circle at 20% 20%, rgba(255,197,87,0.92), transparent 38%), radial-gradient(circle at 75% 22%, rgba(255,140,66,0.5), transparent 28%), linear-gradient(135deg, #0f6bbf 0%, #1d99b3 44%, #f1c365 100%)',
    sheen: 'rgba(255, 246, 214, 0.88)',
  },
  cloudy: {
    accent: '#68b4ff',
    accentSoft: 'rgba(104, 180, 255, 0.2)',
    gradient:
      'radial-gradient(circle at 18% 18%, rgba(255,255,255,0.35), transparent 30%), radial-gradient(circle at 78% 20%, rgba(158, 194, 255, 0.28), transparent 22%), linear-gradient(145deg, #18345f 0%, #46688f 45%, #90a7bd 100%)',
    sheen: 'rgba(233, 241, 255, 0.74)',
  },
  rain: {
    accent: '#59d0ff',
    accentSoft: 'rgba(89, 208, 255, 0.18)',
    gradient:
      'radial-gradient(circle at 16% 14%, rgba(78,117,255,0.38), transparent 24%), radial-gradient(circle at 78% 18%, rgba(78, 213, 255, 0.26), transparent 24%), linear-gradient(145deg, #071628 0%, #123a63 52%, #1f6a88 100%)',
    sheen: 'rgba(188, 235, 255, 0.68)',
  },
  thunder: {
    accent: '#8c8cff',
    accentSoft: 'rgba(140, 140, 255, 0.2)',
    gradient:
      'radial-gradient(circle at 24% 16%, rgba(185,164,255,0.28), transparent 26%), radial-gradient(circle at 76% 18%, rgba(89,108,255,0.3), transparent 24%), linear-gradient(145deg, #08091e 0%, #1b2354 48%, #2e4177 100%)',
    sheen: 'rgba(225, 225, 255, 0.72)',
  },
  snow: {
    accent: '#82d8ff',
    accentSoft: 'rgba(130, 216, 255, 0.2)',
    gradient:
      'radial-gradient(circle at 22% 18%, rgba(255,255,255,0.55), transparent 26%), radial-gradient(circle at 78% 16%, rgba(159, 214, 255, 0.36), transparent 20%), linear-gradient(145deg, #1c3650 0%, #6297bd 46%, #d6ebf7 100%)',
    sheen: 'rgba(255, 255, 255, 0.94)',
  },
  night: {
    accent: '#8b6dff',
    accentSoft: 'rgba(139, 109, 255, 0.2)',
    gradient:
      'radial-gradient(circle at 20% 18%, rgba(123,92,255,0.36), transparent 28%), radial-gradient(circle at 76% 18%, rgba(78,209,255,0.22), transparent 22%), linear-gradient(150deg, #060d1b 0%, #12264e 44%, #294c77 100%)',
    sheen: 'rgba(215, 224, 255, 0.7)',
  },
}

const quickSpots = [
  'Bengaluru',
  'Tokyo',
  'Reykjavik',
  'Dubai',
  'New York',
  'Cape Town',
]

delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
})

function getSceneKey(current) {
  const text = current?.condition?.text?.toLowerCase() ?? ''
  if (current?.is_day === 0) return 'night'
  if (text.includes('thunder')) return 'thunder'
  if (text.includes('snow') || text.includes('ice') || text.includes('sleet')) return 'snow'
  if (text.includes('rain') || text.includes('drizzle') || text.includes('shower')) return 'rain'
  if (text.includes('cloud') || text.includes('overcast') || text.includes('mist') || text.includes('fog')) return 'cloudy'
  return 'sunny'
}

function buildHourlyTimeline(forecast, currentEpoch) {
  if (!forecast?.forecastday?.length) return []
  return forecast.forecastday
    .flatMap((day) => day.hour)
    .filter((hour) => hour.time_epoch >= currentEpoch - 3600)
    .slice(0, 24)
}

function getAqiLabel(index) {
  if (index <= 1) return { label: 'Good' }
  if (index === 2) return { label: 'Moderate' }
  if (index === 3) return { label: 'Sensitive' }
  if (index === 4) return { label: 'Unhealthy' }
  if (index === 5) return { label: 'Very Unhealthy' }
  return { label: 'Hazardous' }
}

function formatVisibility(km, unit) {
  if (unit === 'F') return `${(km * 0.621371).toFixed(1)} mi`
  return `${km.toFixed(1)} km`
}

function getMoonPhaseDetail(phase) {
  const cleaned = (phase || 'Moon phase').trim()
  const blurbs = {
    'New Moon': 'Quiet skies and low lunar light.',
    'Waxing Crescent': 'A slim bright arc starts to return.',
    'First Quarter': 'Half-lit moon, energetic evening skies.',
    'Waxing Gibbous': 'Moonlight grows stronger each night.',
    'Full Moon': 'Peak brightness and the strongest moon glow.',
    'Waning Gibbous': 'Bright but softening after full moon.',
    'Last Quarter': 'Half-lit moon on its way down.',
    'Waning Crescent': 'A final thin crescent before reset.',
  }
  return blurbs[cleaned] || 'A beautiful lunar moment for tonight.'
}

function buildNarrative(data) {
  const { location, current, forecast } = data
  const today = forecast?.forecastday?.[0]?.day
  const parts = [
    `${location.name} is sitting at ${Math.round(current.temp_c)}°C`,
    current.is_day ? 'with daylight still shaping the skyline' : 'under a darker, calmer sky',
    `and ${current.condition.text.toLowerCase()}.`,
  ]
  if (today?.daily_chance_of_rain > 40) {
    parts.push(`Rain chances are up around ${today.daily_chance_of_rain}% today.`)
  } else if (today?.uv > 7) {
    parts.push(`UV is running high at ${Math.round(today.uv)}, so sun protection matters.`)
  } else if (current.wind_kph > 25) {
    parts.push(`Winds are lively at ${Math.round(current.wind_kph)} km/h.`)
  } else {
    parts.push('Conditions are relatively balanced right now.')
  }
  return parts.join(' ')
}

function formatHourLabel(time, timezone) {
  return new Intl.DateTimeFormat('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    timeZone: timezone,
  }).format(new Date(time))
}

function parseSavedLocations() {
  try {
    const raw = localStorage.getItem(SAVED_KEY)
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function createPulseIcon(accent) {
  return L.divIcon({
    className: 'weather-pin-shell',
    html: `<span class="weather-pin" style="--pin-accent:${accent}"></span>`,
    iconSize: [22, 22],
    iconAnchor: [11, 11],
  })
}

function SearchPanel({
  query,
  setQuery,
  suggestions,
  onSearch,
  onGeolocate,
  loading,
  saveLocation,
  savedLocations,
  removeSaved,
  weatherData,
}) {
  return (
    <Motion.section
      className="search-shell glass-panel"
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: 'easeOut' }}
    >
      <div className="search-shell__copy">
        <span className="eyebrow">
          <Sparkles size={14} />
          WeatherAPI-powered live search
        </span>
        <h1>Track the atmosphere like a premium control room.</h1>
        <p>
          Real-time weather, hourly trends, air quality, astronomy, alerts, and a living
          interactive scene for every place you search.
        </p>
      </div>

      <div className="search-bar">
        <div className="search-input-wrap">
          <Search size={18} />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter') onSearch(query)
            }}
            placeholder="Search city, airport, region, or coordinates"
            aria-label="Search location"
          />
          {query ? (
            <button type="button" className="ghost-icon" onClick={() => setQuery('')} aria-label="Clear">
              <X size={16} />
            </button>
          ) : null}
        </div>

        <button type="button" className="action-chip action-chip--solid" onClick={() => onSearch(query)}>
          {loading ? <LoaderCircle className="spin" size={18} /> : <ChevronRight size={18} />}
          Explore
        </button>

        <button type="button" className="action-chip" onClick={onGeolocate}>
          <LocateFixed size={18} />
          Use my location
        </button>

        {weatherData ? (
          <button type="button" className="action-chip" onClick={() => saveLocation(weatherData.location.name)}>
            <Star size={18} />
            Save
          </button>
        ) : null}
      </div>

      <AnimatePresence>
        {suggestions.length > 0 ? (
          <Motion.div
            className="suggestions-grid"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.2 }}
          >
            {suggestions.map((item) => (
              <button
                type="button"
                key={`${item.id}-${item.url}`}
                className="suggestion-card"
                onClick={() => onSearch(item.url || `${item.name}, ${item.country}`)}
              >
                <span className="suggestion-card__icon">
                  <MapPinned size={17} />
                </span>
                <div>
                  <strong>{item.name}</strong>
                  <span>{[item.region, item.country].filter(Boolean).join(', ')}</span>
                </div>
              </button>
            ))}
          </Motion.div>
        ) : null}
      </AnimatePresence>

      <div className="quick-row">
        {quickSpots.map((city) => (
          <button key={city} type="button" className="quick-pill" onClick={() => onSearch(city)}>
            {city}
          </button>
        ))}
      </div>

      <div className="saved-strip">
        <div className="saved-strip__label">Saved launch points</div>
        <div className="saved-strip__list">
          {savedLocations.length === 0 ? (
            <span className="saved-empty">Save favorite cities to bounce between weather scenes.</span>
          ) : (
            savedLocations.map((city) => (
              <div key={city} className="saved-city">
                <button type="button" onClick={() => onSearch(city)}>
                  {city}
                </button>
                <button type="button" className="saved-city__remove" onClick={() => removeSaved(city)} aria-label={`Remove ${city}`}>
                  <X size={14} />
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </Motion.section>
  )
}

function OverviewHero({ data, unit, palette, lastUpdated, onToggleUnit }) {
  const { location, current, forecast } = data
  const today = forecast.forecastday[0]
  const astro = today.astro
  const localTime = new Date(location.localtime_epoch * 1000)
  const aqi = current.air_quality?.['us-epa-index'] ?? 0
  const aqiMeta = getAqiLabel(aqi)

  const heroMetrics = [
    {
      label: 'Feels like',
      value: unit === 'C' ? `${Math.round(current.feelslike_c)}°` : `${Math.round(current.feelslike_f)}°`,
      icon: ThermometerSun,
    },
    {
      label: 'Wind',
      value: unit === 'C' ? `${Math.round(current.wind_kph)} km/h` : `${Math.round(current.wind_mph)} mph`,
      icon: Wind,
    },
    {
      label: 'Visibility',
      value: formatVisibility(current.vis_km, unit),
      icon: Eye,
    },
    {
      label: 'AQI',
      value: `${aqiMeta.label} (${aqi || 'N/A'})`,
      icon: ShieldAlert,
    },
  ]

  return (
    <Motion.section
      className="hero-shell"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, ease: 'easeOut' }}
    >
      <div className="hero-intro glass-panel">
        <div className="hero-intro__heading">
          <span className="eyebrow" style={{ '--eyebrow-accent': palette.accent }}>
            <Clock3 size={14} />
            Local time {localTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </span>
          <div className="hero-location">
            <div>
              <h2>{location.name}</h2>
              <p>
                {location.region ? `${location.region}, ` : ''}
                {location.country}
              </p>
            </div>
            <button type="button" className="unit-switch" onClick={onToggleUnit}>
              <span className={unit === 'C' ? 'active' : ''}>C</span>
              <span className={unit === 'F' ? 'active' : ''}>F</span>
            </button>
          </div>
        </div>

        <div className="hero-mainline">
          <div>
            <div className="hero-temp">
              {unit === 'C' ? Math.round(current.temp_c) : Math.round(current.temp_f)}°
            </div>
            <div className="hero-summary">
              <img src={`https:${current.condition.icon}`} alt={current.condition.text} />
              <span>{current.condition.text}</span>
            </div>
          </div>

          <div className="hero-daypulse">
            <div className="hero-daypulse__top">
              <SunMedium size={18} />
              <span>
                {astro.sunrise} to {astro.sunset}
              </span>
            </div>
            <div className="daylight-meter">
              <span style={{ width: `${Math.min((today.day.uv / 12) * 100, 100)}%` }} />
            </div>
            <p>UV peaks around {Math.round(today.day.uv)} and humidity is {current.humidity}%.</p>
          </div>
        </div>

        <div className="hero-metric-grid">
          {heroMetrics.map((metric) => {
            const Icon = metric.icon
            return (
              <div key={metric.label} className="hero-stat">
                <Icon size={18} />
                <div>
                  <span>{metric.label}</span>
                  <strong>{metric.value}</strong>
                </div>
              </div>
            )
          })}
        </div>

        <div className="hero-footnote">
          <span>Updated {lastUpdated.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
          <span>{buildNarrative(data)}</span>
        </div>
      </div>
    </Motion.section>
  )
}

function HighlightStrip({ data, unit }) {
  const { current, forecast } = data
  const today = forecast.forecastday[0].day
  const tomorrow = forecast.forecastday[1]?.day

  const cards = [
    {
      title: 'Rain readiness',
      value: `${today.daily_chance_of_rain}%`,
      note: today.daily_will_it_rain ? 'Pack a layer and an umbrella.' : 'Low chance of disruption today.',
      icon: CloudRain,
    },
    {
      title: 'Pressure',
      value: `${current.pressure_mb} mb`,
      note: current.pressure_mb < 1005 ? 'Lower pressure can keep things unsettled.' : 'Pressure looks fairly steady.',
      icon: Gauge,
    },
    {
      title: 'Gusts',
      value: unit === 'C' ? `${Math.round(current.gust_kph)} km/h` : `${Math.round(current.gust_mph)} mph`,
      note: current.gust_kph > 30 ? 'Noticeable gusts around exposed areas.' : 'Nothing too dramatic right now.',
      icon: Zap,
    },
    {
      title: 'Tomorrow',
      value: tomorrow ? `${Math.round(unit === 'C' ? tomorrow.avgtemp_c : tomorrow.avgtemp_f)}°` : 'Soon',
      note: tomorrow ? tomorrow.condition.text : 'More forecast data arrives after the next refresh.',
      icon: CloudSun,
    },
  ]

  return (
    <section className="highlights-grid">
      {cards.map((card, index) => {
        const Icon = card.icon
        return (
          <Motion.article
            key={card.title}
            className="glass-panel highlight-card"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: index * 0.05 }}
          >
            <div className="highlight-card__header">
              <span>{card.title}</span>
              <Icon size={18} />
            </div>
            <strong>{card.value}</strong>
            <p>{card.note}</p>
          </Motion.article>
        )
      })}
    </section>
  )
}

function HourlyTimeline({ timeline, timezone, unit }) {
  const activeIndex = timeline.findIndex((hour) => hour.is_day === 0)

  return (
    <Motion.article
      className="glass-panel hourly-card"
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: 0.05 }}
    >
      <div className="section-heading">
        <div>
          <span className="eyebrow">
            <Navigation size={14} />
            24 hour atmosphere
          </span>
          <h3>Tap through the next weather rhythm</h3>
        </div>
      </div>

      <div className="hourly-track">
        {timeline.map((hour, index) => (
          <Motion.div
            key={hour.time_epoch}
            className={`hour-card${index === 0 ? ' current' : ''}${index === activeIndex ? ' night' : ''}`}
            whileHover={{ y: -4, scale: 1.02 }}
          >
            <span>{index === 0 ? 'Now' : formatHourLabel(hour.time_epoch * 1000, timezone)}</span>
            <img src={`https:${hour.condition.icon}`} alt={hour.condition.text} />
            <strong>{Math.round(unit === 'C' ? hour.temp_c : hour.temp_f)}°</strong>
            <small>{hour.chance_of_rain}% rain</small>
          </Motion.div>
        ))}
      </div>
    </Motion.article>
  )
}

function ForecastCards({ forecast, unit }) {
  return (
    <Motion.article
      className="glass-panel forecast-card"
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: 0.1 }}
    >
      <div className="section-heading">
        <div>
          <span className="eyebrow">
            <Compass size={14} />
            3 day outlook
          </span>
          <h3>Forecast built for quick decisions</h3>
        </div>
      </div>

      <div className="forecast-list">
        {forecast.forecastday.map((day) => (
          <div key={day.date_epoch} className="forecast-row">
            <div className="forecast-row__date">
              <strong>
                {new Date(day.date).toLocaleDateString([], {
                  weekday: 'short',
                  month: 'short',
                  day: 'numeric',
                })}
              </strong>
              <span>{day.day.condition.text}</span>
            </div>
            <div className="forecast-row__icon">
              <img src={`https:${day.day.condition.icon}`} alt={day.day.condition.text} />
            </div>
            <div className="forecast-row__temps">
              <strong>{Math.round(unit === 'C' ? day.day.maxtemp_c : day.day.maxtemp_f)}°</strong>
              <span>{Math.round(unit === 'C' ? day.day.mintemp_c : day.day.mintemp_f)}°</span>
            </div>
            <div className="forecast-row__extra">
              <span>{day.day.daily_chance_of_rain}% rain</span>
              <span>{Math.round(day.day.maxwind_kph)} km/h</span>
            </div>
          </div>
        ))}
      </div>
    </Motion.article>
  )
}

function InsightGrid({ data, unit }) {
  const { current, forecast } = data
  const astro = forecast.forecastday[0].astro
  const aqi = current.air_quality?.['us-epa-index'] ?? 0
  const aqiMeta = getAqiLabel(aqi)
  const pm25 = current.air_quality?.pm2_5

  const cards = [
    {
      title: 'Air quality',
      value: `${aqiMeta.label}${aqi ? ` · ${aqi}` : ''}`,
      sub: pm25 ? `PM2.5 at ${pm25.toFixed(1)} ug/m3` : 'Air quality data currently limited.',
      icon: Waves,
    },
    {
      title: 'Humidity + dew point',
      value: `${current.humidity}%`,
      sub: `Feels closer to ${Math.round(unit === 'C' ? current.feelslike_c - 2 : current.feelslike_f - 4)}° in the air.`,
      icon: Droplets,
    },
    {
      title: 'Moon window',
      value: `${astro.moonrise} / ${astro.moonset}`,
      sub: `${astro.moon_phase}. ${getMoonPhaseDetail(astro.moon_phase)}`,
      icon: MoonStar,
    },
    {
      title: 'Wind direction',
      value: `${current.wind_dir} ${unit === 'C' ? Math.round(current.wind_kph) : Math.round(current.wind_mph)}`,
      sub: `Gusts can peak around ${unit === 'C' ? Math.round(current.gust_kph) : Math.round(current.gust_mph)} ${unit === 'C' ? 'km/h' : 'mph'}.`,
      icon: Navigation,
    },
  ]

  return (
    <section className="insight-grid">
      {cards.map((card, index) => {
        const Icon = card.icon
        return (
          <Motion.article
            key={card.title}
            className="glass-panel insight-card"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.12 + index * 0.04 }}
          >
            <div className="insight-card__head">
              <span>{card.title}</span>
              <Icon size={18} />
            </div>
            <strong>{card.value}</strong>
            <p>{card.sub}</p>
          </Motion.article>
        )
      })}
    </section>
  )
}

function AlertPanel({ alerts }) {
  const items = alerts?.alert ?? []
  return (
    <Motion.article
      className="glass-panel alerts-card"
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.42, delay: 0.18 }}
    >
      <div className="section-heading">
        <div>
          <span className="eyebrow">
            <AlertTriangle size={14} />
            Weather alerts
          </span>
          <h3>Heads-up stream</h3>
        </div>
      </div>

      {items.length === 0 ? (
        <div className="alert-empty">
          <ShieldAlert size={18} />
          No active severe alerts reported for this location.
        </div>
      ) : (
        <div className="alert-list">
          {items.map((alert, index) => (
            <div key={`${alert.headline}-${index}`} className="alert-item">
              <strong>{alert.headline}</strong>
              <span>{alert.event}</span>
              <p>{alert.desc}</p>
            </div>
          ))}
        </div>
      )}
    </Motion.article>
  )
}

function WeatherMapCard({ data, palette }) {
  const center = [data.location.lat, data.location.lon]
  const markerIcon = useMemo(() => createPulseIcon(palette.accent), [palette.accent])

  return (
    <Motion.article
      className="glass-panel map-card"
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.42, delay: 0.14 }}
    >
      <div className="section-heading">
        <div>
          <span className="eyebrow">
            <Telescope size={14} />
            Spatial context
          </span>
          <h3>Interactive location map</h3>
        </div>
      </div>

      <div className="map-shell">
        <MapContainer center={center} zoom={8} scrollWheelZoom className="weather-map">
          <TileLayer
            attribution="&copy; OpenStreetMap contributors"
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <Marker position={center} icon={markerIcon}>
            <Popup>
              <strong>{data.location.name}</strong>
              <div>{data.current.condition.text}</div>
              <div>{Math.round(data.current.temp_c)}C current</div>
            </Popup>
          </Marker>
        </MapContainer>
      </div>
    </Motion.article>
  )
}

function KeyPrompt({ apiKeyDraft, setApiKeyDraft, onSave }) {
  return (
    <div className="auth-screen">
      <Motion.div
        className="auth-card glass-panel"
        initial={{ opacity: 0, scale: 0.96, y: 18 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.45 }}
      >
        <span className="eyebrow">
          <Sparkles size={14} />
          Launch your weather studio
        </span>
        <h1>WeatherAPI gives this experience its live engine.</h1>
        <p>
          Paste your WeatherAPI key to unlock real-time search, forecast, air quality,
          astronomy, and alert data inside this interactive React app.
        </p>
        <ol className="auth-steps">
          <li>Create a free key at <a href="https://www.weatherapi.com/" target="_blank" rel="noreferrer">weatherapi.com</a>.</li>
          <li>Paste it below or set <code>VITE_WEATHER_API_KEY</code> in your env file.</li>
          <li>Search any city and watch the interface recompose around live conditions.</li>
        </ol>
        <div className="auth-input">
          <input
            value={apiKeyDraft}
            onChange={(event) => setApiKeyDraft(event.target.value)}
            placeholder="Paste WeatherAPI key"
            aria-label="WeatherAPI key"
          />
          <button type="button" onClick={onSave}>
            Enter Studio
          </button>
        </div>
      </Motion.div>
    </div>
  )
}

export default function App() {
  const [apiKey, setApiKey] = useState(
    () => localStorage.getItem(STORAGE_KEY) || import.meta.env.VITE_WEATHER_API_KEY || ''
  )
  const [apiKeyDraft, setApiKeyDraft] = useState(apiKey)
  const [query, setQuery] = useState(DEFAULT_CITY)
  const deferredQuery = useDeferredValue(query)
  const [suggestions, setSuggestions] = useState([])
  const [weatherData, setWeatherData] = useState(null)
  const [savedLocations, setSavedLocations] = useState([])
  const [unit, setUnit] = useState('C')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [lastUpdated, setLastUpdated] = useState(new Date())
  const [pointer, setPointer] = useState({ x: 0.5, y: 0.35 })
  const requestIdRef = useRef(0)

  useEffect(() => {
    setSavedLocations(parseSavedLocations())
  }, [])

  useEffect(() => {
    if (!apiKey || deferredQuery.trim().length < 2) {
      setSuggestions([])
      return
    }

    const controller = new AbortController()
    const timeout = setTimeout(async () => {
      try {
        const response = await fetch(
          `${API_ROOT}/search.json?key=${apiKey}&q=${encodeURIComponent(deferredQuery.trim())}`,
          { signal: controller.signal }
        )
        if (!response.ok) return
        const data = await response.json()
        startTransition(() => setSuggestions(Array.isArray(data) ? data.slice(0, 6) : []))
      } catch (fetchError) {
        if (fetchError.name !== 'AbortError') {
          startTransition(() => setSuggestions([]))
        }
      }
    }, 250)

    return () => {
      controller.abort()
      clearTimeout(timeout)
    }
  }, [apiKey, deferredQuery])

  const fetchWeather = useCallback(async (target) => {
    const cleanTarget = target?.trim()
    if (!cleanTarget || !apiKey) return

    const currentRequest = ++requestIdRef.current
    setLoading(true)
    setError('')
    setSuggestions([])

    try {
      const response = await fetch(
        `${API_ROOT}/forecast.json?key=${apiKey}&q=${encodeURIComponent(cleanTarget)}&days=3&aqi=yes&alerts=yes`
      )
      const data = await response.json()
      if (!response.ok) {
        throw new Error(data.error?.message || 'Unable to load weather right now.')
      }
      if (currentRequest !== requestIdRef.current) return
      startTransition(() => {
        setWeatherData(data)
        setQuery(data.location.name)
        setLastUpdated(new Date())
      })
    } catch (fetchError) {
      if (currentRequest !== requestIdRef.current) return
      setWeatherData(null)
      setError(fetchError.message || 'Unable to load weather right now.')
    } finally {
      if (currentRequest === requestIdRef.current) {
        setLoading(false)
      }
    }
  }, [apiKey])

  useEffect(() => {
    if (!apiKey) return
    fetchWeather(DEFAULT_CITY)
  }, [apiKey, fetchWeather])

  function handleGeolocate() {
    if (!navigator.geolocation) {
      setError('Geolocation is not available in this browser.')
      return
    }
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => fetchWeather(`${coords.latitude},${coords.longitude}`),
      () => setError('Location access was denied. Search manually instead.')
    )
  }

  function saveLocation(city) {
    if (!city) return
    setSavedLocations((previous) => {
      const next = Array.from(new Set([city, ...previous])).slice(0, 8)
      localStorage.setItem(SAVED_KEY, JSON.stringify(next))
      return next
    })
  }

  function removeSaved(city) {
    setSavedLocations((previous) => {
      const next = previous.filter((item) => item !== city)
      localStorage.setItem(SAVED_KEY, JSON.stringify(next))
      return next
    })
  }

  function storeApiKey() {
    const clean = apiKeyDraft.trim()
    if (!clean) return
    localStorage.setItem(STORAGE_KEY, clean)
    setApiKey(clean)
  }

  const timeline = useMemo(
    () => (weatherData ? buildHourlyTimeline(weatherData.forecast, weatherData.location.localtime_epoch) : []),
    [weatherData]
  )

  const palette = weatherData ? scenePalette[getSceneKey(weatherData.current)] : scenePalette.sunny

  useEffect(() => {
    function handlePointerMove(event) {
      const nextX = event.clientX / window.innerWidth
      const nextY = event.clientY / window.innerHeight
      startTransition(() => {
        setPointer({ x: nextX, y: nextY })
      })
    }

    window.addEventListener('pointermove', handlePointerMove)
    return () => window.removeEventListener('pointermove', handlePointerMove)
  }, [])

  if (!apiKey) {
    return (
      <div className="app-shell theme-shell" style={{ '--scene-gradient': scenePalette.sunny.gradient }}>
        <BackgroundScene palette={scenePalette.sunny} scene="sunny" />
        <KeyPrompt apiKeyDraft={apiKeyDraft} setApiKeyDraft={setApiKeyDraft} onSave={storeApiKey} />
      </div>
    )
  }

  return (
    <div
      className="app-shell theme-shell"
      style={{
        '--scene-gradient': palette.gradient,
        '--accent': palette.accent,
        '--accent-soft': palette.accentSoft,
        '--scene-sheen': palette.sheen,
        '--pointer-x': pointer.x,
        '--pointer-y': pointer.y,
      }}
    >
      <BackgroundScene
        palette={palette}
        pointer={pointer}
        scene={weatherData ? getSceneKey(weatherData.current) : 'sunny'}
      />

      <div className="app-frame">
        <SearchPanel
          query={query}
          setQuery={setQuery}
          suggestions={suggestions}
          onSearch={fetchWeather}
          onGeolocate={handleGeolocate}
          loading={loading}
          saveLocation={saveLocation}
          savedLocations={savedLocations}
          removeSaved={removeSaved}
          weatherData={weatherData}
        />

        {loading ? (
          <div className="state-card glass-panel state-card--loading">
            <LoaderCircle className="spin" size={30} />
            <h2>Syncing live weather layers</h2>
            <p>Pulling current conditions, forecast, air quality, astronomy, and alerts.</p>
          </div>
        ) : null}

        {error ? (
          <div className="state-card glass-panel state-card--error">
            <AlertTriangle size={28} />
            <h2>Couldn&apos;t load this location</h2>
            <p>{error}</p>
          </div>
        ) : null}

        <AnimatePresence mode="wait">
          {weatherData && !loading ? (
            <Motion.main
              key={weatherData.location.name}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.45 }}
              className="content-stack"
            >
              <OverviewHero
                data={weatherData}
                unit={unit}
                palette={palette}
                lastUpdated={lastUpdated}
                onToggleUnit={() => setUnit((prev) => (prev === 'C' ? 'F' : 'C'))}
              />

              <HighlightStrip data={weatherData} unit={unit} />

              <div className="two-column-grid">
                <HourlyTimeline timeline={timeline} timezone={weatherData.location.tz_id} unit={unit} />
                <ForecastCards forecast={weatherData.forecast} unit={unit} />
              </div>

              <div className="two-column-grid two-column-grid--balanced">
                <WeatherMapCard data={weatherData} palette={palette} />
                <AlertPanel alerts={weatherData.alerts} />
              </div>

              <InsightGrid data={weatherData} unit={unit} />
            </Motion.main>
          ) : null}
        </AnimatePresence>
      </div>
    </div>
  )
}

function BackgroundScene({ palette, pointer, scene }) {
  const particles = scene === 'snow' ? 18 : scene === 'rain' || scene === 'thunder' ? 26 : 12
  return (
    <div className={`scene scene--${scene}`} aria-hidden="true">
      <Motion.div
        className="scene-gradient"
        animate={{
          x: (pointer.x - 0.5) * 18,
          y: (pointer.y - 0.5) * 18,
          scale: 1.04,
        }}
        transition={{ type: 'spring', stiffness: 30, damping: 20, mass: 0.8 }}
      />
      <Motion.div
        className="scene-grid"
        animate={{
          x: (pointer.x - 0.5) * -40,
          y: (pointer.y - 0.5) * -18,
          rotateX: 68 + (pointer.y - 0.5) * 5,
          rotateZ: (pointer.x - 0.5) * 2,
        }}
        transition={{ type: 'spring', stiffness: 28, damping: 18 }}
      />
      <Motion.div
        className="scene-orb scene-orb--one"
        style={{ background: palette.accentSoft }}
        animate={{
          x: (pointer.x - 0.5) * 50,
          y: (pointer.y - 0.5) * 38,
          scale: 1 + pointer.x * 0.04,
        }}
        transition={{ type: 'spring', stiffness: 24, damping: 16 }}
      />
      <Motion.div
        className="scene-orb scene-orb--two"
        style={{ background: palette.sheen }}
        animate={{
          x: (pointer.x - 0.5) * -72,
          y: (pointer.y - 0.5) * -44,
          scale: 1 + pointer.y * 0.05,
        }}
        transition={{ type: 'spring', stiffness: 22, damping: 16 }}
      />
      <Motion.div
        className="scene-beam"
        animate={{
          x: `${pointer.x * 100}%`,
          y: `${pointer.y * 100}%`,
        }}
        transition={{ type: 'spring', stiffness: 18, damping: 14 }}
      />
      <div className="scene-particles">
        {Array.from({ length: particles }).map((_, index) => (
          <Motion.span
            key={index}
            className="scene-particle"
            style={{
              left: `${(index * 17) % 100}%`,
              animationDelay: `${index * 0.28}s`,
              animationDuration: `${6 + (index % 5)}s`,
            }}
            animate={{
              x: (pointer.x - 0.5) * ((index % 4) * 6 + 6),
              y: (pointer.y - 0.5) * ((index % 3) * 5 + 5),
            }}
            transition={{ type: 'spring', stiffness: 20, damping: 18 }}
          />
        ))}
      </div>
    </div>
  )
}
