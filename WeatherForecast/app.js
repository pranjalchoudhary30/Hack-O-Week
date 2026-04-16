/* ============================================================
   AtmoSphere v2 — app.js
   API: OpenWeatherMap (free tier)
   Features: Real-time weather, 5-day forecast, AQI, UV index,
             Interactive Leaflet map, multi-city compare,
             geolocation, weather particle effects, live charts,
             wind compass, sun tracker, 3D tilt hero card,
             smart tips, hourly sparklines & more.
   ============================================================ */

const { useState, useEffect, useRef, useCallback, useMemo } = React;

/* ── Constants ────────────────────────────────────────────── */
const API_BASE    = 'https://api.openweathermap.org/data/2.5';
const GEO_BASE    = 'https://api.openweathermap.org/geo/1.0';
const AQI_BASE    = 'https://api.openweathermap.org/data/2.5/air_pollution';
const TILE_BASE   = 'https://tile.openweathermap.org/map';
const STORAGE_KEY = 'atmo_api_key_v2';

const QUICK_CITIES = [
  { name: 'New York',   emoji: '🗽' },
  { name: 'London',     emoji: '🎡' },
  { name: 'Tokyo',      emoji: '🗼' },
  { name: 'Mumbai',     emoji: '🌊' },
  { name: 'Dubai',      emoji: '🏙️' },
  { name: 'Sydney',     emoji: '🦘' },
  { name: 'Paris',      emoji: '🗼' },
  { name: 'Singapore',  emoji: '🦁' },
  { name: 'Delhi',      emoji: '🕌' },
  { name: 'Toronto',    emoji: '🍁' },
];

const MAP_LAYERS = [
  { id: 'temp_new',         label: '🌡️ Temperature' },
  { id: 'precipitation_new',label: '🌧️ Precipitation' },
  { id: 'clouds_new',       label: '☁️ Clouds' },
  { id: 'wind_new',         label: '💨 Wind' },
  { id: 'pressure_new',     label: '📊 Pressure' },
];

/* ── Helpers ────────────────────────────────────────────────── */
const toC    = k => (k - 273.15).toFixed(1);
const toF    = k => ((k - 273.15) * 9/5 + 32).toFixed(1);
const fmtTemp  = (k, unit) => unit === 'C' ? `${toC(k)}°C` : `${toF(k)}°F`;
const fmtSpeed = (ms, unit) => unit === 'C'
  ? `${(ms * 3.6).toFixed(1)} km/h`
  : `${(ms * 2.237).toFixed(1)} mph`;
const fmtTime = ts => new Date(ts * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
const dayName = ts => new Date(ts * 1000).toLocaleDateString([], { weekday: 'short' });
const hourLabel = ts => new Date(ts * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

const uvCategory = uv => {
  if (uv < 3)  return { label: 'Low',       color: '#22c55e', bg: 'rgba(34,197,94,0.12)' };
  if (uv < 6)  return { label: 'Moderate',  color: '#eab308', bg: 'rgba(234,179,8,0.12)' };
  if (uv < 8)  return { label: 'High',      color: '#f97316', bg: 'rgba(249,115,22,0.12)' };
  if (uv < 11) return { label: 'Very High', color: '#ef4444', bg: 'rgba(239,68,68,0.12)' };
  return              { label: 'Extreme',   color: '#8b5cf6', bg: 'rgba(139,92,246,0.12)' };
};
const aqiCategory = aqi => {
  const cats   = ['', 'Good', 'Fair', 'Moderate', 'Poor', 'Very Poor'];
  const colors = ['', '#22c55e', '#84cc16', '#eab308', '#f97316', '#ef4444'];
  const bgs    = ['', 'rgba(34,197,94,0.15)', 'rgba(132,204,22,0.15)', 'rgba(234,179,8,0.15)', 'rgba(249,115,22,0.15)', 'rgba(239,68,68,0.15)'];
  return { label: cats[aqi] || 'N/A', color: colors[aqi] || '#fff', bg: bgs[aqi] || '' };
};
const windDir = deg => {
  const dirs = ['N','NE','E','SE','S','SW','W','NW'];
  return dirs[Math.round(deg / 45) % 8];
};

/* ── Weather emoji & background theme ───────────────────────── */
function getWeatherEmoji(code, isNight = false) {
  if (code >= 200 && code < 300) return '⛈️';
  if (code >= 300 && code < 400) return '🌦️';
  if (code >= 500 && code < 600) {
    if (code === 500) return '🌧️';
    if (code >= 502) return '🌧️';
    return '🌦️';
  }
  if (code >= 600 && code < 700) return '❄️';
  if (code >= 700 && code < 800) {
    if (code === 741) return '🌫️';
    if (code === 781) return '🌪️';
    return '🌫️';
  }
  if (code === 800) return isNight ? '🌙' : '☀️';
  if (code === 801) return '🌤️';
  if (code === 802) return '⛅';
  if (code >= 803) return '☁️';
  return '🌡️';
}

function getBgTheme(code) {
  if (code >= 200 && code < 300) return { orb1: '#1e1b4b', orb2: '#2d1b69', orb3: '#0c2461', particle: 'rain' };
  if (code >= 300 && code < 500) return { orb1: '#0f172a', orb2: '#1e3a8a', orb3: '#164e63', particle: 'rain' };
  if (code >= 500 && code < 600) return { orb1: '#0f172a', orb2: '#1e3a8a', orb3: '#0d3349', particle: 'rain' };
  if (code >= 600 && code < 700) return { orb1: '#1e3a8a', orb2: '#e2e8f0', orb3: '#93c5fd', particle: 'snow' };
  if (code === 800)               return { orb1: '#1e40af', orb2: '#0e7490', orb3: '#065f46', particle: 'dust' };
  return                                 { orb1: '#1e3a8a', orb2: '#312e81', orb3: '#0e7490', particle: 'dust' };
}

function getWeatherTips(weather) {
  const tips = [];
  const code = weather?.weather?.[0]?.id;
  const temp = weather?.main?.temp;
  const humidity = weather?.main?.humidity;
  const wind = weather?.wind?.speed;

  if (temp < 273.15) tips.push({ icon: '🧥', text: "Bundle up! It's below freezing" });
  else if (temp < 283.15) tips.push({ icon: '🧣', text: 'Wear a warm jacket today' });
  else if (temp > 303.15) tips.push({ icon: '😎', text: 'Hot day — stay well hydrated' });
  else if (temp > 295.15) tips.push({ icon: '👕', text: 'Comfortable temperature outside' });

  if (code >= 200 && code < 600) tips.push({ icon: '☂️', text: 'Carry an umbrella' });
  if (code >= 200 && code < 300) tips.push({ icon: '⚡', text: 'Thunderstorm — stay indoors' });
  if (humidity > 80) tips.push({ icon: '💧', text: 'High humidity — stay hydrated' });
  if (humidity < 30) tips.push({ icon: '🌵', text: 'Air is very dry today' });
  if (wind > 15) tips.push({ icon: '🌬️', text: 'Strong gusty winds — be careful' });
  if (code === 800) tips.push({ icon: '🌺', text: 'Perfect day to go outside!' });
  if (code >= 600 && code < 700) tips.push({ icon: '🛷', text: 'Roads may be icy — drive safe' });
  if (code >= 700 && code < 800) tips.push({ icon: '🚗', text: 'Low visibility — drive slowly' });

  if (!tips.length) tips.push({ icon: '🌍', text: 'Have a wonderful day!' });
  return tips;
}

/* ── Rain Particles ─────────────────────────────────────────── */
function RainEffect({ count = 80 }) {
  const drops = useMemo(() => Array.from({ length: count }, (_, i) => ({
    id: i,
    left: Math.random() * 100,
    delay: Math.random() * 3,
    duration: Math.random() * 0.8 + 0.6,
    opacity: Math.random() * 0.4 + 0.2,
    height: Math.random() * 12 + 8,
  })), [count]);

  return React.createElement('div', { className: 'rain-container' },
    drops.map(d => React.createElement('div', {
      key: d.id, className: 'raindrop',
      style: {
        left: `${d.left}%`,
        height: d.height,
        animationDelay: `${d.delay}s`,
        animationDuration: `${d.duration}s`,
        opacity: d.opacity,
      }
    }))
  );
}

function SnowEffect({ count = 60 }) {
  const flakes = useMemo(() => Array.from({ length: count }, (_, i) => ({
    id: i,
    left: Math.random() * 100,
    size: Math.random() * 5 + 3,
    delay: Math.random() * 8,
    duration: Math.random() * 6 + 8,
    opacity: Math.random() * 0.6 + 0.3,
  })), [count]);

  return React.createElement('div', { className: 'rain-container' },
    flakes.map(f => React.createElement('div', {
      key: f.id, className: 'snowflake',
      style: {
        left: `${f.left}%`,
        width: f.size, height: f.size,
        animationDelay: `${f.delay}s`,
        animationDuration: `${f.duration}s`,
        opacity: f.opacity,
      }
    }))
  );
}

function DustParticles({ count = 20 }) {
  const particles = useMemo(() => Array.from({ length: count }, (_, i) => ({
    id: i, size: Math.random() * 3 + 1,
    left: Math.random() * 100,
    delay: Math.random() * 20,
    duration: Math.random() * 15 + 12,
    opacity: Math.random() * 0.4 + 0.1,
  })), [count]);
  return React.createElement('div', { className: 'particles-container' },
    particles.map(p => React.createElement('div', {
      key: p.id, className: 'particle',
      style: {
        width: p.size, height: p.size,
        left: `${p.left}%`,
        animationDelay: `${p.delay}s`,
        animationDuration: `${p.duration}s`,
        opacity: p.opacity,
      }
    }))
  );
}

/* ── Live Clock ─────────────────────────────────────────────── */
function Clock() {
  const [time, setTime] = useState(new Date());
  useEffect(() => {
    const id = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  return React.createElement('div', { className: 'header-time' },
    time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
  );
}

/* ── API Key Modal ──────────────────────────────────────────── */
function ApiKeyModal({ onSubmit }) {
  const [key, setKey] = useState('');
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = () => {
    if (!key.trim() || key.trim().length < 20) {
      setError('Please enter a valid API key (minimum 20 characters)');
      return;
    }
    setError('');
    onSubmit(key.trim());
  };

  return React.createElement('div', { className: 'modal-overlay' },
    React.createElement('div', { className: 'modal-box' },
      React.createElement('span', { className: 'modal-logo' }, '🌤️'),
      React.createElement('h1', { className: 'modal-title' }, 'AtmoSphere'),
      React.createElement('p', { className: 'modal-sub' },
        'Enter your free OpenWeatherMap API key to access real-time weather intelligence for any city on Earth.'
      ),
      React.createElement('div', { className: 'modal-steps' },
        React.createElement('div', { className: 'modal-step' },
          React.createElement('div', { className: 'modal-step-num' }, '1'),
          React.createElement('span', null,
            'Visit ',
            React.createElement('a', {
              href: 'https://openweathermap.org/api', target: '_blank',
              rel: 'noreferrer', className: 'modal-link'
            }, 'openweathermap.org'),
            ' and sign up for free'
          )
        ),
        React.createElement('div', { className: 'modal-step' },
          React.createElement('div', { className: 'modal-step-num' }, '2'),
          React.createElement('span', null, 'Go to "My API Keys" in your dashboard')
        ),
        React.createElement('div', { className: 'modal-step' },
          React.createElement('div', { className: 'modal-step-num' }, '3'),
          React.createElement('span', null, 'Copy & paste your key below (activates in ~2 min)')
        ),
      ),
      React.createElement('div', { className: 'modal-input-wrap' },
        React.createElement('input', {
          id: 'api-key-input',
          className: 'modal-input',
          type: show ? 'text' : 'password',
          placeholder: 'Paste your OpenWeatherMap API key…',
          value: key,
          onChange: e => setKey(e.target.value),
          onKeyDown: e => e.key === 'Enter' && handleSubmit(),
          autoFocus: true,
        }),
        React.createElement('button', {
          className: 'modal-key-toggle',
          onClick: () => setShow(s => !s), title: show ? 'Hide' : 'Show'
        }, show ? '🙈' : '👁️')
      ),
      error && React.createElement('p', { className: 'modal-error' }, error),
      React.createElement('button', {
        id: 'api-key-submit', className: 'modal-submit', onClick: handleSubmit
      }, '🚀 Launch AtmoSphere'),
      React.createElement('button', {
        className: 'modal-skip', onClick: () => onSubmit('DEMO')
      }, 'Continue in demo mode (limited)')
    )
  );
}

/* ── Search Bar ─────────────────────────────────────────────── */
function SearchBar({ onSearch, loading, onGeolocate }) {
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [showSug, setShowSug] = useState(false);
  const timerRef = useRef(null);
  const apiKey = localStorage.getItem(STORAGE_KEY);

  const fetchSuggestions = useCallback(async q => {
    if (!q || q.length < 2 || !apiKey || apiKey === 'DEMO') return;
    try {
      const res = await fetch(
        `${GEO_BASE}/direct?q=${encodeURIComponent(q)}&limit=6&appid=${apiKey}`
      );
      const data = await res.json();
      setSuggestions(Array.isArray(data) ? data : []);
      setShowSug(true);
    } catch {}
  }, [apiKey]);

  const handleChange = e => {
    const v = e.target.value;
    setQuery(v);
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => fetchSuggestions(v), 300);
  };

  const commit = city => {
    setShowSug(false); setSuggestions([]);
    onSearch(city);
  };

  return React.createElement('div', { className: 'search-section' },
    React.createElement('div', { className: 'search-container' },
      React.createElement('div', { className: 'search-wrapper' },
        React.createElement('span', { className: 'search-icon' }, '🔍'),
        React.createElement('input', {
          id: 'city-search-input', className: 'search-input',
          type: 'text', placeholder: 'Search any city, state, or country…',
          value: query, onChange: handleChange,
          onKeyDown: e => e.key === 'Enter' && query.trim() && commit(query.trim()),
          onFocus: () => suggestions.length && setShowSug(true),
          onBlur: () => setTimeout(() => setShowSug(false), 200),
          autoComplete: 'off',
        }),
        query && React.createElement('button', {
          className: 'search-clear',
          onClick: () => { setQuery(''); setSuggestions([]); setShowSug(false); }
        }, '✕'),
        showSug && suggestions.length > 0 && React.createElement('div', { className: 'suggestions' },
          suggestions.map((s, i) => React.createElement('div', {
            key: i, className: 'suggestion-item',
            onMouseDown: () => { setQuery(s.name); commit(`${s.name},${s.country}`); },
          },
            React.createElement('span', { className: 'suggestion-icon' }, '📍'),
            React.createElement('div', null,
              React.createElement('div', { className: 'suggestion-text' }, s.name),
              React.createElement('div', { className: 'suggestion-sub' },
                [s.state, s.country].filter(Boolean).join(', ')
              )
            )
          ))
        )
      ),
      React.createElement('div', { className: 'search-buttons' },
        React.createElement('button', {
          className: 'locate-button', onClick: onGeolocate,
          title: 'Use my location', id: 'locate-btn',
        }, '📡'),
        React.createElement('button', {
          id: 'search-btn', className: 'search-button',
          onClick: () => query.trim() && commit(query.trim()),
          disabled: loading || !query.trim(),
        }, loading ? '⏳ Loading…' : '🌍 Search')
      )
    ),
    React.createElement('div', { className: 'quick-cities' },
      QUICK_CITIES.map(c => React.createElement('button', {
        key: c.name, className: 'quick-city-btn',
        onClick: () => commit(c.name),
      }, `${c.emoji} ${c.name}`))
    )
  );
}

/* ── Hero Card with 3D tilt ─────────────────────────────────── */
function HeroCard({ weather, unit }) {
  const [liveTime, setLiveTime] = useState(new Date());
  const cardRef = useRef(null);

  useEffect(() => {
    const id = setInterval(() => setLiveTime(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  // 3D tilt on mouse move
  useEffect(() => {
    const card = cardRef.current;
    if (!card) return;
    const handleMouseMove = e => {
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width  - 0.5;
      const y = (e.clientY - rect.top)  / rect.height - 0.5;
      card.style.transform = `perspective(1000px) rotateX(${-y * 6}deg) rotateY(${x * 6}deg) translateY(-3px)`;
    };
    const handleMouseLeave = () => {
      card.style.transform = '';
    };
    card.addEventListener('mousemove', handleMouseMove);
    card.addEventListener('mouseleave', handleMouseLeave);
    return () => {
      card.removeEventListener('mousemove', handleMouseMove);
      card.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, []);

  if (!weather) return null;
  const { main, weather: w, wind, sys, visibility, clouds } = weather;
  const isNight = Date.now() / 1000 > sys?.sunset || Date.now() / 1000 < sys?.sunrise;
  const code = w[0].id;

  // Dynamic icon glow
  let iconGlowColor = '#facc15';
  if (code >= 200 && code < 300) iconGlowColor = '#818cf8';
  if (code >= 500 && code < 700) iconGlowColor = '#93c5fd';
  if (code >= 700 && code < 800) iconGlowColor = '#cbd5e1';

  const stats = [
    { icon: '🌡️', label: 'Feels Like',  value: fmtTemp(main.feels_like, unit) },
    { icon: '💧', label: 'Humidity',     value: `${main.humidity}%` },
    { icon: '🌬️', label: 'Wind Speed',  value: fmtSpeed(wind?.speed || 0, unit) },
    { icon: '👁️', label: 'Visibility',  value: `${((visibility || 0) / 1000).toFixed(1)} km` },
    { icon: '🔽', label: 'Pressure',    value: `${main.pressure} hPa` },
    { icon: '☁️', label: 'Cloud Cover', value: `${clouds?.all || 0}%` },
    { icon: '🌡️', label: 'Min / Max',   value: `${fmtTemp(main.temp_min, unit)} / ${fmtTemp(main.temp_max, unit)}` },
    { icon: '🌅', label: 'Sunrise',     value: fmtTime(sys?.sunrise) },
  ];

  return React.createElement('div', { className: 'hero-card col-span-2', ref: cardRef },
    React.createElement('div', { className: 'hero-top' },
      React.createElement('div', { className: 'hero-location' },
        React.createElement('h2', null, weather.name),
        React.createElement('div', { className: 'hero-location-country' },
          React.createElement('span', { className: 'location-badge' },
            '📍 ', [sys?.country].filter(Boolean).join(''),
            sys?.country && React.createElement('span', null,
              ` · UTC${weather.timezone >= 0 ? '+' : ''}${weather.timezone / 3600}h`
            )
          )
        )
      ),
      React.createElement('div', { className: 'hero-datetime' },
        React.createElement('div', { className: 'hero-date' },
          liveTime.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })
        ),
        React.createElement('div', { className: 'hero-time-big' },
          liveTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
        )
      )
    ),
    React.createElement('div', { className: 'hero-main' },
      React.createElement('div', { className: 'hero-icon-container' },
        React.createElement('div', {
          className: 'hero-icon-glow',
          style: { background: `radial-gradient(circle, ${iconGlowColor}, transparent 70%)` }
        }),
        React.createElement('div', { className: 'hero-weather-icon' }, getWeatherEmoji(code, isNight))
      ),
      React.createElement('div', { className: 'hero-temp-block' },
        React.createElement('div', { className: 'hero-temp' }, fmtTemp(main.temp, unit)),
        React.createElement('div', { className: 'hero-feels' },
          `Feels like ${fmtTemp(main.feels_like, unit)}`
        ),
        React.createElement('div', { className: 'hero-desc' }, w[0].description)
      )
    ),
    React.createElement('div', { className: 'hero-stats' },
      stats.map((s, i) => React.createElement('div', { key: i, className: 'stat-item' },
        React.createElement('div', { className: 'stat-icon' }, s.icon),
        React.createElement('div', { className: 'stat-label' }, s.label),
        React.createElement('div', { className: 'stat-value' }, s.value),
      ))
    )
  );
}

/* ── Hourly Forecast ────────────────────────────────────────── */
function HourlyForecast({ data, unit }) {
  const [selected, setSelected] = useState(0);
  if (!data?.list) return null;
  const items = data.list.slice(0, 16);

  return React.createElement('div', { className: 'glass-card col-span-2' },
    React.createElement('div', { className: 'card-title' },
      React.createElement('div', { className: 'card-title-dot' }),
      '⏱️ 48-Hour Hourly Forecast'
    ),
    React.createElement('div', { className: 'hourly-scroll' },
      items.map((item, i) => {
        const isNight = item.sys?.pod === 'n';
        const pop = Math.round((item.pop || 0) * 100);
        return React.createElement('div', {
          key: i,
          className: `hourly-item${i === selected ? ' selected' : ''}`,
          onClick: () => setSelected(i),
          style: { animationDelay: `${i * 0.03}s` }
        },
          React.createElement('div', { className: 'hourly-time' }, hourLabel(item.dt)),
          React.createElement('div', { className: 'hourly-icon' }, getWeatherEmoji(item.weather[0].id, isNight)),
          React.createElement('div', { className: 'hourly-temp' }, fmtTemp(item.main.temp, unit)),
          pop > 0 && React.createElement('div', { className: 'hourly-pop' }, `💧 ${pop}%`)
        );
      })
    )
  );
}

/* ── 7-Day Forecast ─────────────────────────────────────────── */
function DailyForecast({ data, unit }) {
  if (!data?.list) return null;
  const byDay = {};
  data.list.forEach(item => {
    const key = new Date(item.dt * 1000).toDateString();
    if (!byDay[key]) byDay[key] = [];
    byDay[key].push(item);
  });
  const days = Object.entries(byDay).slice(0, 7).map(([, items]) => {
    const temps = items.map(i => i.main.temp);
    const max = Math.max(...temps);
    const min = Math.min(...temps);
    const mid = items[Math.floor(items.length / 2)];
    return { dt: mid.dt, max, min, item: mid };
  });
  const absMax = Math.max(...days.map(d => d.max));
  const absMin = Math.min(...days.map(d => d.min));

  return React.createElement('div', { className: 'glass-card' },
    React.createElement('div', { className: 'card-title' },
      React.createElement('div', { className: 'card-title-dot' }),
      '📅 5-Day Forecast'
    ),
    React.createElement('div', { className: 'daily-list' },
      days.map((day, i) => {
        const barPct = ((day.max - absMin) / (absMax - absMin + 1)) * 100;
        return React.createElement('div', { key: i, className: 'daily-item' },
          React.createElement('div', { className: 'daily-day' }, i === 0 ? 'Today' : dayName(day.dt)),
          React.createElement('div', { className: 'daily-icon' },
            getWeatherEmoji(day.item.weather[0].id)
          ),
          React.createElement('div', { className: 'daily-desc' }, day.item.weather[0].description),
          React.createElement('div', { className: 'daily-bar-container' },
            React.createElement('div', { className: 'daily-bar', style: { width: `${barPct}%` } })
          ),
          React.createElement('div', { className: 'daily-temps' },
            React.createElement('span', { className: 'daily-high' }, fmtTemp(day.max, unit)),
            React.createElement('span', { className: 'daily-low' }, fmtTemp(day.min, unit)),
          )
        );
      })
    )
  );
}

/* ── Precipitation Probability Chart (mini bars) ──────────────── */
function PrecipCard({ data }) {
  if (!data?.list) return null;
  const items = data.list.slice(0, 12);
  const maxPop = Math.max(...items.map(i => (i.pop || 0) * 100), 10);

  return React.createElement('div', { className: 'glass-card' },
    React.createElement('div', { className: 'card-title' },
      React.createElement('div', { className: 'card-title-dot' }),
      '🌧️ Precipitation Probability'
    ),
    React.createElement('div', { className: 'precip-bars' },
      items.map((item, i) => {
        const pop = Math.round((item.pop || 0) * 100);
        const h = `${(pop / maxPop) * 70 + (pop > 0 ? 4 : 2)}px`;
        return React.createElement('div', { key: i, className: 'precip-bar-wrap' },
          React.createElement('div', { className: 'precip-bar', style: { height: h } }),
          React.createElement('div', { className: 'precip-label' }, `${pop}%`)
        );
      })
    ),
    React.createElement('div', {
      style: { fontSize: '0.7rem', color: 'var(--text-dim)', marginTop: 10, textAlign: 'center' }
    }, 'Next 36 hours — hourly rain probability')
  );
}

/* ── Wind Compass ───────────────────────────────────────────── */
function WindCompass({ wind, unit }) {
  if (!wind) return null;
  const deg = wind.deg || 0;
  const dir = windDir(deg);

  return React.createElement('div', { className: 'glass-card' },
    React.createElement('div', { className: 'card-title' },
      React.createElement('div', { className: 'card-title-dot' }),
      '🧭 Wind Compass'
    ),
    React.createElement('div', { className: 'wind-compass' },
      React.createElement('div', { className: 'compass-ring' },
        React.createElement('span', { className: 'compass-dir n' }, 'N'),
        React.createElement('span', { className: 'compass-dir s' }, 'S'),
        React.createElement('span', { className: 'compass-dir e' }, 'E'),
        React.createElement('span', { className: 'compass-dir w' }, 'W'),
        React.createElement('div', {
          className: 'compass-needle',
          style: { transform: `rotate(${deg}deg)` }
        },
          React.createElement('div', { className: 'compass-needle-inner' },
            React.createElement('div', { className: 'compass-needle-north' }),
            React.createElement('div', { className: 'compass-needle-south' }),
          )
        ),
        React.createElement('div', { className: 'compass-center' },
          React.createElement('div', { className: 'compass-center-dot' })
        )
      )
    ),
    React.createElement('div', { className: 'wind-info' },
      React.createElement('div', { className: 'wind-speed' }, fmtSpeed(wind.speed, unit)),
      React.createElement('div', { className: 'wind-unit' },
        `Direction: ${dir} (${deg}°)`
      ),
      wind.gust && React.createElement('div', {
        className: 'wind-unit',
        style: { marginTop: 4, color: '#f59e0b', fontWeight: 700 }
      }, `💨 Gusts: ${fmtSpeed(wind.gust, unit)}`)
    )
  );
}

/* ── UV Index ───────────────────────────────────────────────── */
function UVIndex({ uv }) {
  const val = uv || 0;
  const cat = uvCategory(val);
  const pct = Math.min(val / 12, 1) * 100;

  return React.createElement('div', { className: 'glass-card' },
    React.createElement('div', { className: 'card-title' },
      React.createElement('div', { className: 'card-title-dot' }),
      '☀️ UV Index'
    ),
    React.createElement('div', { className: 'uv-gauge' },
      React.createElement('div', {
        className: 'uv-value', style: { color: cat.color }
      }, Math.round(val)),
      React.createElement('div', {
        className: 'uv-label',
        style: { color: cat.color, background: cat.bg }
      }, cat.label),
      React.createElement('div', { className: 'uv-track', style: { position: 'relative' } },
        React.createElement('div', { className: 'uv-indicator', style: { left: `${pct}%` } })
      ),
      React.createElement('div', {
        style: {
          display: 'flex', justifyContent: 'space-between', width: '100%',
          fontSize: '0.62rem', color: 'var(--text-dim)', marginTop: 6
        }
      },
        React.createElement('span', null, '0 Low'),
        React.createElement('span', null, '6 High'),
        React.createElement('span', null, '11+ Extreme')
      )
    )
  );
}

/* ── Sun Tracker ────────────────────────────────────────────── */
function SunTracker({ sys }) {
  if (!sys) return null;
  const { sunrise, sunset } = sys;
  const now = Date.now() / 1000;
  const total = sunset - sunrise;
  const elapsed = Math.max(0, Math.min(now - sunrise, total));
  const progress = elapsed / total;

  const angle = progress * Math.PI;
  const r = 70, cx = 100, cy = 90;
  const sunX = cx - r * Math.cos(angle);
  const sunY = cy - r * Math.sin(angle);
  const sunLeft = (sunX / 200) * 100;
  const sunTop  = (sunY / 90) * 100;

  const durationMin = Math.round(total / 60);
  const durH = Math.floor(durationMin / 60);
  const durM = durationMin % 60;

  return React.createElement('div', { className: 'glass-card' },
    React.createElement('div', { className: 'card-title' },
      React.createElement('div', { className: 'card-title-dot' }),
      '🌅 Sun Tracker'
    ),
    React.createElement('div', { className: 'sun-arc' },
      React.createElement('svg', {
        className: 'sun-arc-svg', viewBox: '0 0 200 100',
        xmlns: 'http://www.w3.org/2000/svg'
      },
        React.createElement('defs', null,
          React.createElement('linearGradient', { id: 'sunGrad', x1: '0', y1: '0', x2: '1', y2: '0' },
            React.createElement('stop', { offset: '0%', stopColor: '#f59e0b' }),
            React.createElement('stop', { offset: '100%', stopColor: '#ef4444' })
          )
        ),
        React.createElement('path', {
          d: 'M 30 90 A 70 70 0 0 1 170 90',
          fill: 'none', stroke: 'rgba(255,255,255,0.08)', strokeWidth: 2,
          strokeDasharray: '4 4'
        }),
        progress > 0 && React.createElement('path', {
          d: (() => {
            const endA = progress * Math.PI;
            const ex = cx - r * Math.cos(endA);
            const ey = cy - r * Math.sin(endA);
            return `M 30 90 A 70 70 0 0 1 ${ex.toFixed(2)} ${ey.toFixed(2)}`;
          })(),
          fill: 'none', stroke: 'url(#sunGrad)', strokeWidth: 3, strokeLinecap: 'round'
        }),
        React.createElement('line', {
          x1: 20, y1: 90, x2: 180, y2: 90,
          stroke: 'rgba(255,255,255,0.08)', strokeWidth: 1
        })
      ),
      progress >= 0 && progress <= 1 && React.createElement('div', {
        className: 'sun-position',
        style: { left: `${sunLeft}%`, top: `${sunTop}%` }
      }, '☀️')
    ),
    React.createElement('div', { className: 'sun-times' },
      React.createElement('div', { className: 'sun-time-item' },
        React.createElement('div', { className: 'sun-time-label' }, '🌅 Sunrise'),
        React.createElement('div', { className: 'sun-time-value' }, fmtTime(sunrise))
      ),
      React.createElement('div', { className: 'sun-time-item' },
        React.createElement('div', { className: 'sun-duration' }, `${durH}h ${durM}m daylight`)
      ),
      React.createElement('div', { className: 'sun-time-item' },
        React.createElement('div', { className: 'sun-time-label' }, '🌇 Sunset'),
        React.createElement('div', { className: 'sun-time-value' }, fmtTime(sunset))
      ),
    )
  );
}

/* ── Humidity Card ──────────────────────────────────────────── */
function HumidityCard({ weather }) {
  if (!weather) return null;
  const h = weather.main?.humidity || 0;
  const t = weather.main?.temp;
  const dp = t ? (toC(t) - ((100 - h) / 5)).toFixed(1) : '-';
  const R = 52, C = 2 * Math.PI * R;
  const offset = C - (h / 100) * C;

  return React.createElement('div', { className: 'glass-card' },
    React.createElement('div', { className: 'card-title' },
      React.createElement('div', { className: 'card-title-dot' }),
      '💧 Humidity'
    ),
    React.createElement('div', { className: 'humidity-ring-wrap' },
      React.createElement('div', { style: { position: 'relative' } },
        React.createElement('svg', { className: 'humidity-svg', viewBox: '0 0 120 120' },
          React.createElement('defs', null,
            React.createElement('linearGradient', { id: 'humidGrad', x1: '1', y1: '0', x2: '0', y2: '1' },
              React.createElement('stop', { offset: '0%', stopColor: '#06b6d4' }),
              React.createElement('stop', { offset: '100%', stopColor: '#3b82f6' })
            )
          ),
          React.createElement('circle', { className: 'humidity-track', cx: 60, cy: 60, r: R }),
          React.createElement('circle', {
            className: 'humidity-fill', cx: 60, cy: 60, r: R,
            strokeDasharray: C, strokeDashoffset: offset,
          })
        ),
        React.createElement('div', {
          style: {
            position: 'absolute', inset: 0,
            display: 'flex', flexDirection: 'column',
            alignItems: 'center', justifyContent: 'center'
          }
        },
          React.createElement('div', { className: 'humidity-center' }, `${h}%`),
          React.createElement('div', { className: 'humidity-sub' }, 'Humidity')
        )
      ),
      React.createElement('div', { className: 'humidity-stats' },
        React.createElement('div', { className: 'hum-stat' },
          React.createElement('div', { className: 'hum-stat-label' }, 'Dew Point'),
          React.createElement('div', { className: 'hum-stat-val' }, `${dp}°C`),
          React.createElement('div', { className: 'dew-point-bar' },
            React.createElement('div', {
              className: 'dew-point-fill',
              style: { width: `${Math.min(((parseFloat(dp) + 10) / 40) * 100, 100)}%` }
            })
          )
        ),
        React.createElement('div', { className: 'hum-stat' },
          React.createElement('div', { className: 'hum-stat-label' }, 'Pressure'),
          React.createElement('div', { className: 'hum-stat-val' }, `${weather.main?.pressure} hPa`)
        ),
        React.createElement('div', { className: 'hum-stat' },
          React.createElement('div', { className: 'hum-stat-label' }, 'Visibility'),
          React.createElement('div', { className: 'hum-stat-val' },
            `${((weather.visibility || 0) / 1000).toFixed(1)} km`
          )
        ),
      )
    )
  );
}

/* ── Air Quality ────────────────────────────────────────────── */
function AirQuality({ aqi }) {
  if (!aqi?.list?.[0]) return null;
  const { main, components } = aqi.list[0];
  const cat = aqiCategory(main.aqi);
  const pollutants = [
    { name: 'PM2.5', val: components.pm2_5?.toFixed(1),  max: 75,  color: '#f97316' },
    { name: 'PM10',  val: components.pm10?.toFixed(1),   max: 150, color: '#eab308' },
    { name: 'O₃',    val: components.o3?.toFixed(1),     max: 180, color: '#3b82f6' },
    { name: 'NO₂',   val: components.no2?.toFixed(1),    max: 200, color: '#8b5cf6' },
    { name: 'SO₂',   val: components.so2?.toFixed(1),    max: 350, color: '#10b981' },
    { name: 'CO',    val: (components.co / 1000)?.toFixed(2), max: 10, color: '#f43f5e' },
  ];

  return React.createElement('div', { className: 'glass-card' },
    React.createElement('div', { className: 'card-title' },
      React.createElement('div', { className: 'card-title-dot' }),
      '🌿 Air Quality Index'
    ),
    React.createElement('div', { className: 'aqi-main' },
      React.createElement('div', { className: 'aqi-number', style: { color: cat.color } }, main.aqi),
      React.createElement('div', {
        className: 'aqi-badge',
        style: { background: cat.bg, color: cat.color }
      }, cat.label)
    ),
    React.createElement('div', { className: 'aqi-pollutants' },
      pollutants.map(p => React.createElement('div', { key: p.name, className: 'pollutant-item' },
        React.createElement('div', { className: 'pollutant-name' }, p.name),
        React.createElement('div', { className: 'pollutant-value', style: { color: p.color } },
          `${p.val} µg/m³`
        ),
        React.createElement('div', { className: 'pollutant-bar' },
          React.createElement('div', {
            className: 'pollutant-fill',
            style: {
              width: `${Math.min((p.val / p.max) * 100, 100)}%`,
              background: p.color
            }
          })
        )
      ))
    )
  );
}

/* ── Charts (Temperature / Humidity / Rain / Wind) ────────────── */
function TempChart({ data, unit }) {
  const canvasRef = useRef(null);
  const chartRef  = useRef(null);
  const [activeTab, setActiveTab] = useState('temperature');

  useEffect(() => {
    if (!data?.list || !canvasRef.current) return;
    if (chartRef.current) { chartRef.current.destroy(); chartRef.current = null; }

    const items = data.list.slice(0, 24);
    const labels = items.map(i => hourLabel(i.dt));

    let dataset;
    if (activeTab === 'temperature') {
      const vals = items.map(i =>
        unit === 'C' ? parseFloat(toC(i.main.temp)) : parseFloat(toF(i.main.temp))
      );
      dataset = {
        label: `Temperature (°${unit})`, data: vals,
        borderColor: '#3b82f6',
        backgroundColor: ctx => {
          const g = ctx.chart.ctx.createLinearGradient(0, 0, 0, 230);
          g.addColorStop(0, 'rgba(59,130,246,0.3)');
          g.addColorStop(1, 'rgba(59,130,246,0)');
          return g;
        },
        fill: true, tension: 0.5,
        pointBackgroundColor: '#3b82f6', pointBorderColor: '#fff',
        pointBorderWidth: 2, pointRadius: 4, pointHoverRadius: 7,
      };
    } else if (activeTab === 'humidity') {
      const vals = items.map(i => i.main.humidity);
      dataset = {
        label: 'Humidity (%)', data: vals,
        borderColor: '#06b6d4',
        backgroundColor: ctx => {
          const g = ctx.chart.ctx.createLinearGradient(0, 0, 0, 230);
          g.addColorStop(0, 'rgba(6,182,212,0.3)');
          g.addColorStop(1, 'rgba(6,182,212,0)');
          return g;
        },
        fill: true, tension: 0.5,
        pointBackgroundColor: '#06b6d4', pointBorderColor: '#fff',
        pointBorderWidth: 2, pointRadius: 4, pointHoverRadius: 7,
      };
    } else if (activeTab === 'rain') {
      const vals = items.map(i => Math.round((i.pop || 0) * 100));
      dataset = {
        label: 'Precip. Prob. (%)', data: vals, type: 'bar',
        backgroundColor: ctx => {
          const g = ctx.chart.ctx.createLinearGradient(0, 0, 0, 230);
          g.addColorStop(0, 'rgba(139,92,246,0.8)');
          g.addColorStop(1, 'rgba(139,92,246,0.2)');
          return g;
        },
        borderRadius: 8, borderSkipped: false,
      };
    } else {
      const vals = items.map(i => (i.wind?.speed * 3.6).toFixed(1));
      dataset = {
        label: 'Wind (km/h)', data: vals,
        borderColor: '#10b981',
        backgroundColor: ctx => {
          const g = ctx.chart.ctx.createLinearGradient(0, 0, 0, 230);
          g.addColorStop(0, 'rgba(16,185,129,0.3)');
          g.addColorStop(1, 'rgba(16,185,129,0)');
          return g;
        },
        fill: true, tension: 0.5,
        pointBackgroundColor: '#10b981', pointBorderColor: '#fff',
        pointBorderWidth: 2, pointRadius: 4, pointHoverRadius: 7,
      };
    }

    chartRef.current = new Chart(canvasRef.current, {
      type: activeTab === 'rain' ? 'bar' : 'line',
      data: { labels, datasets: [dataset] },
      options: {
        responsive: true, maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        animation: { duration: 600, easing: 'easeInOutQuart' },
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: 'rgba(5,15,36,0.95)',
            borderColor: 'rgba(59,130,246,0.4)',
            borderWidth: 1,
            titleColor: '#94a3b8',
            bodyColor: '#f1f5f9',
            padding: 14, cornerRadius: 12,
            displayColors: false,
          }
        },
        scales: {
          x: {
            grid: { color: 'rgba(255,255,255,0.04)' },
            ticks: {
              color: '#3d5070', font: { family: "'Outfit', sans-serif", size: 11 },
              maxTicksLimit: 8, maxRotation: 0,
            }
          },
          y: {
            grid: { color: 'rgba(255,255,255,0.04)' },
            ticks: {
              color: '#3d5070', font: { family: "'Outfit', sans-serif", size: 11 }
            }
          }
        }
      }
    });

    return () => { if (chartRef.current) { chartRef.current.destroy(); chartRef.current = null; } };
  }, [data, unit, activeTab]);

  const tabs = [
    { id: 'temperature', label: '🌡️ Temp' },
    { id: 'humidity',    label: '💧 Humidity' },
    { id: 'rain',        label: '🌧️ Rain %' },
    { id: 'wind',        label: '💨 Wind' },
  ];

  return React.createElement('div', { className: 'glass-card col-span-2' },
    React.createElement('div', { className: 'card-title' },
      React.createElement('div', { className: 'card-title-dot' }),
      '📈 24-Hour Live Trends'
    ),
    React.createElement('div', { className: 'chart-tabs' },
      tabs.map(t => React.createElement('button', {
        key: t.id,
        className: `chart-tab${activeTab === t.id ? ' active' : ''}`,
        onClick: () => setActiveTab(t.id),
      }, t.label))
    ),
    React.createElement('div', { className: 'chart-container' },
      React.createElement('canvas', { ref: canvasRef })
    )
  );
}

/* ── Weather Map (Leaflet) ──────────────────────────────────── */
function WeatherMap({ weather, apiKey }) {
  const mapRef    = useRef(null);
  const leafletRef = useRef(null);
  const tileRef   = useRef(null);
  const [activeLayer, setActiveLayer] = useState('temp_new');

  useEffect(() => {
    if (!weather || !mapRef.current || !window.L) return;
    const { lat, lon } = weather.coord;

    if (!leafletRef.current) {
      leafletRef.current = L.map(mapRef.current, {
        center: [lat, lon], zoom: 7,
        zoomControl: true, attributionControl: false,
      });

      // Dark base tile
      L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
        subdomains: 'abcd', maxZoom: 19
      }).addTo(leafletRef.current);

      // City marker
      const icon = L.divIcon({
        html: `<div style="
          width:36px;height:36px;border-radius:50%;
          background:rgba(59,130,246,0.9);
          border:3px solid white;
          display:flex;align-items:center;justify-content:center;
          font-size:16px;
          box-shadow:0 0 20px rgba(59,130,246,0.8);">
          ${weather.name[0].toUpperCase()}
        </div>`,
        className: '',
        iconSize: [36, 36], iconAnchor: [18, 18],
      });
      L.marker([lat, lon], { icon })
        .addTo(leafletRef.current)
        .bindPopup(`<b>${weather.name}</b><br>${Math.round(parseFloat(toC(weather.main.temp)))}°C`);
    } else {
      leafletRef.current.setView([lat, lon], 7);
    }

    // OWM weather layer
    if (tileRef.current) {
      leafletRef.current.removeLayer(tileRef.current);
    }
    if (apiKey && apiKey !== 'DEMO') {
      tileRef.current = L.tileLayer(
        `${TILE_BASE}/${activeLayer}/{z}/{x}/{y}.png?appid=${apiKey}`,
        { opacity: 0.75, maxZoom: 19 }
      ).addTo(leafletRef.current);
    }
  }, [weather, apiKey, activeLayer]);

  return React.createElement('div', { className: 'glass-card map-card col-span-2' },
    React.createElement('div', { className: 'card-title' },
      React.createElement('div', { className: 'card-title-dot' }),
      '🗺️ Live Weather Map'
    ),
    React.createElement('div', { className: 'map-layer-tabs' },
      MAP_LAYERS.map(l => React.createElement('button', {
        key: l.id,
        className: `map-layer-btn${activeLayer === l.id ? ' active' : ''}`,
        onClick: () => setActiveLayer(l.id),
      }, l.label))
    ),
    React.createElement('div', { className: 'map-container' },
      React.createElement('div', { ref: mapRef, style: { width: '100%', height: '100%' } })
    )
  );
}

/* ── Multi-city Compare ─────────────────────────────────────── */
function CityCompare({ apiKey, unit }) {
  const [cities, setCities] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const addCity = useCallback(async () => {
    const name = input.trim();
    if (!name || cities.find(c => c.name?.toLowerCase() === name.toLowerCase())) return;
    if (cities.length >= 6) return;
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/weather?q=${encodeURIComponent(name)}&appid=${apiKey}`);
      if (!res.ok) throw new Error('Not found');
      const data = await res.json();
      setCities(prev => [...prev, data]);
      setInput('');
    } catch { }
    setLoading(false);
  }, [input, cities, apiKey]);

  const removeCity = idx => setCities(prev => prev.filter((_, i) => i !== idx));

  return React.createElement('div', { className: 'glass-card compare-panel col-span-2' },
    React.createElement('div', { className: 'card-title' },
      React.createElement('div', { className: 'card-title-dot' }),
      '🌐 Multi-City Compare'
    ),
    React.createElement('div', { className: 'compare-add-row' },
      React.createElement('input', {
        className: 'compare-input',
        type: 'text', placeholder: 'Add a city to compare (max 6)…',
        value: input, onChange: e => setInput(e.target.value),
        onKeyDown: e => e.key === 'Enter' && addCity(),
      }),
      React.createElement('button', {
        className: 'compare-add-btn',
        onClick: addCity,
        disabled: loading || !input.trim() || cities.length >= 6,
      }, loading ? '⏳' : '+ Add City')
    ),
    cities.length === 0
      ? React.createElement('div', {
          style: { textAlign: 'center', color: 'var(--text-dim)', padding: '32px 0', fontSize: '0.88rem' }
        }, '🏙️ Add cities above to compare weather side by side')
      : React.createElement('div', { className: 'compare-grid' },
          cities.map((city, i) => {
            const code = city.weather[0].id;
            const isNight = false;
            return React.createElement('div', {
              key: i, className: 'compare-city-card',
              style: { animationDelay: `${i * 0.08}s` }
            },
              React.createElement('button', {
                className: 'compare-remove',
                onClick: () => removeCity(i), title: 'Remove'
              }, '✕'),
              React.createElement('div', { className: 'compare-city-icon' },
                getWeatherEmoji(code, isNight)
              ),
              React.createElement('div', { className: 'compare-city-name' }, city.name),
              React.createElement('div', { className: 'compare-city-temp' },
                fmtTemp(city.main.temp, unit)
              ),
              React.createElement('div', { className: 'compare-city-desc' },
                city.weather[0].description
              ),
              React.createElement('div', { className: 'compare-city-stats' },
                React.createElement('div', { className: 'compare-city-stat' },
                  `💧 ${city.main.humidity}%  🌬️ ${fmtSpeed(city.wind?.speed || 0, unit)}`
                ),
                React.createElement('div', { className: 'compare-city-stat' },
                  `🌡️ ${fmtTemp(city.main.feels_like, unit)} feels like`
                ),
                React.createElement('div', { className: 'compare-city-stat' },
                  `☁️ Cloud: ${city.clouds?.all || 0}%`
                )
              )
            );
          })
        )
  );
}

/* ── Weather Tips ───────────────────────────────────────────── */
function WeatherTips({ weather }) {
  if (!weather) return null;
  const tips = getWeatherTips(weather);
  return React.createElement('div', { className: 'glass-card col-span-2' },
    React.createElement('div', { className: 'card-title' },
      React.createElement('div', { className: 'card-title-dot' }),
      '💡 Smart Weather Tips'
    ),
    React.createElement('div', { className: 'tips-list' },
      tips.map((t, i) => React.createElement('div', {
        key: i, className: 'tip-chip',
        style: { animationDelay: `${i * 0.06}s` }
      },
        React.createElement('span', null, t.icon),
        React.createElement('span', null, t.text)
      ))
    )
  );
}

/* ── Welcome State ──────────────────────────────────────────── */
function WelcomeState() {
  const features = [
    { icon: '⏱️', label: 'Hourly Forecast' },
    { icon: '📅', label: '5-Day Outlook' },
    { icon: '📈', label: 'Live Charts' },
    { icon: '🧭', label: 'Wind Compass' },
    { icon: '🌿', label: 'Air Quality' },
    { icon: '🗺️', label: 'Weather Map' },
    { icon: '🌐', label: 'City Compare' },
  ];
  return React.createElement('div', { className: 'welcome-state' },
    React.createElement('div', { className: 'welcome-globe' }, '🌍'),
    React.createElement('h2', { className: 'welcome-title' }, 'Real-Time Weather Intelligence'),
    React.createElement('p', { className: 'welcome-sub' },
      'Search any city to get instant, hyper-accurate weather with stunning visualizations, live charts, interactive maps and smart insights.'
    ),
    React.createElement('div', { className: 'welcome-features' },
      features.map((f, i) => React.createElement('div', {
        key: i, className: 'welcome-feature',
        style: { animationDelay: `${0.1 + i * 0.1}s` }
      },
        React.createElement('span', null, f.icon),
        React.createElement('span', null, f.label)
      ))
    )
  );
}

/* ══════════════════════════════════════════════════════════════
   MAIN APP
   ══════════════════════════════════════════════════════════════ */
function App() {
  const [apiKey,      setApiKey]      = useState(null);
  const [weather,     setWeather]     = useState(null);
  const [forecast,    setForecast]    = useState(null);
  const [aqiData,     setAqiData]     = useState(null);
  const [loading,     setLoading]     = useState(false);
  const [error,       setError]       = useState('');
  const [unit,        setUnit]        = useState('C');
  const [lastUpdated, setLastUpdated] = useState(null);
  const [city,        setCity]        = useState('');
  const [activeTab,   setActiveTab]   = useState('weather'); // 'weather' | 'map' | 'compare'
  const [particleType, setParticleType] = useState('dust');

  // Load stored API key
  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) setApiKey(stored);
  }, []);

  const handleApiKey = useCallback(key => {
    localStorage.setItem(STORAGE_KEY, key);
    setApiKey(key);
  }, []);

  // Fetch all weather data
  const fetchWeather = useCallback(async cityName => {
    if (!apiKey || apiKey === 'DEMO') {
      setError('Demo mode — please enter a real OpenWeatherMap API key.');
      return;
    }
    setLoading(true); setError(''); setCity(cityName);

    try {
      // Current weather
      const wRes = await fetch(
        `${API_BASE}/weather?q=${encodeURIComponent(cityName)}&appid=${apiKey}`
      );
      if (!wRes.ok) {
        const err = await wRes.json();
        throw new Error(err.message || `City "${cityName}" not found`);
      }
      const wData = await wRes.json();
      setWeather(wData);

      const theme = getBgTheme(wData.weather[0].id);
      setParticleType(theme.particle);

      // Forecast
      const fRes = await fetch(
        `${API_BASE}/forecast?q=${encodeURIComponent(cityName)}&appid=${apiKey}`
      );
      const fData = await fRes.json();
      setForecast(fData);

      // AQI
      const { lat, lon } = wData.coord;
      const aqiRes = await fetch(`${AQI_BASE}?lat=${lat}&lon=${lon}&appid=${apiKey}`);
      const aqiJson = await aqiRes.json();
      setAqiData(aqiJson);

      setLastUpdated(new Date());
    } catch (e) {
      setError(e.message || 'Failed to fetch. Check city name or API key.');
      setWeather(null); setForecast(null); setAqiData(null);
    } finally {
      setLoading(false);
    }
  }, [apiKey]);

  // Geolocation
  const handleGeolocate = useCallback(() => {
    if (!navigator.geolocation) {
      setError('Geolocation is not supported by your browser.');
      return;
    }
    setLoading(true); setError('');
    navigator.geolocation.getCurrentPosition(
      async pos => {
        const { latitude: lat, longitude: lon } = pos.coords;
        try {
          const res = await fetch(
            `${API_BASE}/weather?lat=${lat}&lon=${lon}&appid=${apiKey}`
          );
          const data = await res.json();
          if (!res.ok) throw new Error(data.message);
          fetchWeather(data.name);
        } catch (e) {
          setError(e.message || 'Could not get location weather.');
          setLoading(false);
        }
      },
      () => {
        setError('Location access denied. Please search manually.');
        setLoading(false);
      }
    );
  }, [apiKey, fetchWeather]);

  // Auto-refresh every 5 minutes
  useEffect(() => {
    if (!city || !apiKey) return;
    const id = setInterval(() => fetchWeather(city), 5 * 60 * 1000);
    return () => clearInterval(id);
  }, [city, apiKey, fetchWeather]);

  // Dynamic bg based on weather
  const bgTheme = weather ? getBgTheme(weather.weather[0].id) : {};
  const hasData = weather && !loading;

  // Show modal if no API key
  if (!apiKey) {
    return React.createElement(React.Fragment, null,
      React.createElement('div', { className: 'bg-canvas' },
        React.createElement('div', { className: 'bg-stars' }),
        React.createElement('div', { className: 'bg-orb bg-orb-1' }),
        React.createElement('div', { className: 'bg-orb bg-orb-2' }),
        React.createElement('div', { className: 'bg-orb bg-orb-3' }),
        React.createElement('div', { className: 'bg-orb bg-orb-4' }),
      ),
      React.createElement(DustParticles, { count: 25 }),
      React.createElement(ApiKeyModal, { onSubmit: handleApiKey })
    );
  }

  const navTabs = [
    { id: 'weather', label: '🌤️ Weather' },
    { id: 'map',     label: '🗺️ Map' },
    { id: 'compare', label: '🌐 Compare' },
  ];

  return React.createElement(React.Fragment, null,
    /* ── Animated background ── */
    React.createElement('div', { className: 'bg-canvas' },
      React.createElement('div', { className: 'bg-stars' }),
      React.createElement('div', {
        className: 'bg-orb bg-orb-1',
        style: weather ? { background: `radial-gradient(circle, ${bgTheme.orb1} 0%, transparent 70%)` } : {}
      }),
      React.createElement('div', {
        className: 'bg-orb bg-orb-2',
        style: weather ? { background: `radial-gradient(circle, ${bgTheme.orb2} 0%, transparent 70%)` } : {}
      }),
      React.createElement('div', {
        className: 'bg-orb bg-orb-3',
        style: weather ? { background: `radial-gradient(circle, ${bgTheme.orb3} 0%, transparent 70%)` } : {}
      }),
      React.createElement('div', { className: 'bg-orb bg-orb-4' }),
    ),

    /* ── Weather particle effects ── */
    particleType === 'rain'  && React.createElement(RainEffect,    { count: 90 }),
    particleType === 'snow'  && React.createElement(SnowEffect,    { count: 60 }),
    particleType === 'dust'  && React.createElement(DustParticles, { count: 20 }),
    /* Thunder overlay for storm */
    weather && weather.weather[0].id >= 200 && weather.weather[0].id < 300
      && React.createElement('div', { className: 'thunder-overlay' }),

    /* ── Main content ── */
    React.createElement('div', { className: 'app-wrapper' },

      /* Header */
      React.createElement('header', { className: 'header' },
        React.createElement('div', { className: 'header-logo' },
          React.createElement('div', { className: 'header-logo-icon' }, '🌤️'),
          React.createElement('div', null,
            React.createElement('div', { className: 'header-title' }, 'AtmoSphere'),
            React.createElement('div', { className: 'header-subtitle' }, 'Real-Time Weather Intelligence'),
          )
        ),
        React.createElement('div', { className: 'header-right' },
          React.createElement('div', { className: 'unit-toggle' },
            React.createElement('button', {
              className: `unit-btn${unit === 'C' ? ' active' : ''}`,
              onClick: () => setUnit('C'), id: 'unit-celsius'
            }, '°C'),
            React.createElement('button', {
              className: `unit-btn${unit === 'F' ? ' active' : ''}`,
              onClick: () => setUnit('F'), id: 'unit-fahrenheit'
            }, '°F'),
          ),
          React.createElement('button', {
            className: 'key-btn',
            onClick: () => {
              localStorage.removeItem(STORAGE_KEY);
              setApiKey(null);
              setWeather(null); setForecast(null); setAqiData(null);
            }
          }, '🔑 Key'),
          React.createElement(Clock),
        )
      ),

      /* Nav Tabs */
      React.createElement('nav', { className: 'nav-tabs' },
        navTabs.map(t => React.createElement('button', {
          key: t.id,
          className: `nav-tab${activeTab === t.id ? ' active' : ''}`,
          onClick: () => setActiveTab(t.id),
          id: `nav-${t.id}`,
        }, t.label))
      ),

      /* Search */
      React.createElement(SearchBar, { onSearch: fetchWeather, loading, onGeolocate: handleGeolocate }),

      /* Controls row */
      hasData && React.createElement('div', { className: 'controls-row' },
        lastUpdated && React.createElement('span', { className: 'last-updated' },
          `🕐 Updated ${lastUpdated.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`
        ),
        React.createElement('button', {
          id: 'refresh-btn', className: 'refresh-btn',
          onClick: () => fetchWeather(city), disabled: loading,
        },
          React.createElement('span', { className: 'refresh-icon' }, '🔄'),
          'Refresh'
        )
      ),

      /* Loading */
      loading && React.createElement('div', { className: 'loading-overlay' },
        React.createElement('div', { className: 'loading-rings' },
          React.createElement('div', { className: 'loading-ring' }),
          React.createElement('div', { className: 'loading-ring' }),
          React.createElement('div', { className: 'loading-ring' }),
        ),
        React.createElement('div', { className: 'loading-city' }, city || 'searching…'),
        React.createElement('div', { className: 'loading-text' }, 'Fetching live weather data…')
      ),

      /* Error */
      error && !loading && React.createElement('div', { className: 'error-card' },
        React.createElement('div', { className: 'error-icon' }, '⚠️'),
        React.createElement('div', { className: 'error-title' }, 'Oops! Something went wrong'),
        React.createElement('div', { className: 'error-msg' }, error)
      ),

      /* Welcome */
      !weather && !loading && !error && React.createElement(WelcomeState),

      /* ═══ WEATHER TAB ═══ */
      hasData && !error && activeTab === 'weather' &&
        React.createElement('div', { className: 'weather-grid' },

          React.createElement(HeroCard, { weather, unit }),
          React.createElement(HourlyForecast, { data: forecast, unit }),
          React.createElement(TempChart, { data: forecast, unit }),

          React.createElement(DailyForecast, { data: forecast, unit }),
          React.createElement(HumidityCard, { weather }),

          React.createElement(SunTracker, { sys: weather.sys }),
          React.createElement(WindCompass, { wind: weather.wind, unit }),

          React.createElement(UVIndex, {
            uv: forecast?.list?.[0]?.uvi || weather.uvi || null
          }),

          React.createElement(AirQuality, { aqi: aqiData }),
          React.createElement(PrecipCard, { data: forecast }),
          React.createElement(WeatherTips, { weather }),
        ),

      /* ═══ MAP TAB ═══ */
      hasData && !error && activeTab === 'map' &&
        React.createElement('div', { className: 'weather-grid' },
          React.createElement(WeatherMap, { weather, apiKey }),
          React.createElement(HeroCard, { weather, unit }),
        ),

      /* ═══ COMPARE TAB ═══ */
      activeTab === 'compare' && apiKey && apiKey !== 'DEMO' &&
        React.createElement('div', { className: 'weather-grid' },
          React.createElement(CityCompare, { apiKey, unit }),
        ),

      activeTab === 'compare' && (!apiKey || apiKey === 'DEMO') &&
        React.createElement('div', { className: 'error-card' },
          React.createElement('div', { className: 'error-icon' }, '🔑'),
          React.createElement('div', { className: 'error-title' }, 'API Key Required'),
          React.createElement('div', { className: 'error-msg' }, 'Multi-city compare requires a real OpenWeatherMap API key.')
        ),
    )
  );
}

/* ── Render ───────────────────────────────────────────────────── */
const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(React.createElement(App));
