export const API_BASE    = 'https://api.openweathermap.org/data/2.5';
export const GEO_BASE    = 'https://api.openweathermap.org/geo/1.0';
export const AQI_BASE    = 'https://api.openweathermap.org/data/2.5/air_pollution';
export const TILE_BASE   = 'https://tile.openweathermap.org/map';
export const STORAGE_KEY = 'atmosphere_api_key_v3';

export const QUICK_CITIES = [
  { name: 'New York',  emoji: '🗽' },
  { name: 'London',   emoji: '🎡' },
  { name: 'Tokyo',    emoji: '🗼' },
  { name: 'Mumbai',   emoji: '🌊' },
  { name: 'Dubai',    emoji: '🏙️' },
  { name: 'Sydney',   emoji: '🦘' },
  { name: 'Paris',    emoji: '🗼' },
  { name: 'Singapore',emoji: '🦁' },
  { name: 'Delhi',    emoji: '🕌' },
  { name: 'Toronto',  emoji: '🍁' },
];

export const MAP_LAYERS = [
  { id: 'temp_new',          label: '🌡️ Temperature' },
  { id: 'precipitation_new', label: '🌧️ Precipitation' },
  { id: 'clouds_new',        label: '☁️ Clouds' },
  { id: 'wind_new',          label: '💨 Wind' },
  { id: 'pressure_new',      label: '📊 Pressure' },
];

// ── Converters ─────────────────────────────────────────────────
export const toC     = k  => (k - 273.15).toFixed(1);
export const toF     = k  => ((k - 273.15) * 9/5 + 32).toFixed(1);
export const fmtTemp = (k, unit) => unit === 'C' ? `${toC(k)}°C` : `${toF(k)}°F`;
export const fmtSpeed= (ms, unit) => unit === 'C'
  ? `${(ms * 3.6).toFixed(1)} km/h`
  : `${(ms * 2.237).toFixed(1)} mph`;
export const fmtTime = ts => new Date(ts * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
export const dayName = ts => new Date(ts * 1000).toLocaleDateString([], { weekday: 'short' });
export const hourLabel= ts => new Date(ts * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

// ── Weather emoji ────────────────────────────────────────────────
export function getWeatherEmoji(code, isNight = false) {
  if (code >= 200 && code < 300) return '⛈️';
  if (code >= 300 && code < 400) return '🌦️';
  if (code >= 500 && code < 600) return code >= 502 ? '🌧️' : code === 500 ? '🌧️' : '🌦️';
  if (code >= 600 && code < 700) return '❄️';
  if (code >= 700 && code < 800) return code === 781 ? '🌪️' : '🌫️';
  if (code === 800) return isNight ? '🌙' : '☀️';
  if (code === 801) return '🌤️';
  if (code === 802) return '⛅';
  if (code >= 803) return '☁️';
  return '🌡️';
}

// ── Background theme ─────────────────────────────────────────────
export function getBgTheme(code) {
  if (code >= 200 && code < 300) return { orb1:'#1e1b4b', orb2:'#2d1b69', orb3:'#0c2461', fx:'rain',   thunder:true };
  if (code >= 300 && code < 600) return { orb1:'#0f172a', orb2:'#1e3a8a', orb3:'#0d3349', fx:'rain',   thunder:false };
  if (code >= 600 && code < 700) return { orb1:'#1e3a8a', orb2:'#e2e8f0', orb3:'#93c5fd', fx:'snow',   thunder:false };
  if (code === 800)               return { orb1:'#1e40af', orb2:'#0e7490', orb3:'#065f46', fx:'dust',   thunder:false };
  return                                 { orb1:'#1e3a8a', orb2:'#312e81', orb3:'#0e7490', fx:'dust',   thunder:false };
}

// ── UV / AQI categories ──────────────────────────────────────────
export const uvCategory = uv => {
  if (uv <  3) return { label:'Low',       color:'#22c55e', bg:'rgba(34,197,94,0.12)' };
  if (uv <  6) return { label:'Moderate',  color:'#eab308', bg:'rgba(234,179,8,0.12)' };
  if (uv <  8) return { label:'High',      color:'#f97316', bg:'rgba(249,115,22,0.12)' };
  if (uv < 11) return { label:'Very High', color:'#ef4444', bg:'rgba(239,68,68,0.12)' };
  return              { label:'Extreme',   color:'#8b5cf6', bg:'rgba(139,92,246,0.12)' };
};
export const aqiCategory = aqi => {
  const map = [
    null,
    { label:'Good',      color:'#22c55e', bg:'rgba(34,197,94,0.15)' },
    { label:'Fair',      color:'#84cc16', bg:'rgba(132,204,22,0.15)' },
    { label:'Moderate',  color:'#eab308', bg:'rgba(234,179,8,0.15)' },
    { label:'Poor',      color:'#f97316', bg:'rgba(249,115,22,0.15)' },
    { label:'Very Poor', color:'#ef4444', bg:'rgba(239,68,68,0.15)' },
  ];
  return map[aqi] || { label:'N/A', color:'#fff', bg:'transparent' };
};
export const windDir = deg => {
  const dirs = ['N','NE','E','SE','S','SW','W','NW'];
  return dirs[Math.round(deg / 45) % 8];
};

// ── Smart Tips ───────────────────────────────────────────────────
export function getWeatherTips(weather) {
  const tips = [];
  const code = weather?.weather?.[0]?.id;
  const temp = weather?.main?.temp;
  const humidity = weather?.main?.humidity;
  const wind = weather?.wind?.speed;
  if (temp <  273.15) tips.push({ icon:'🧥', text:"Bundle up! It's below freezing" });
  else if (temp < 283.15) tips.push({ icon:'🧣', text:'Wear a warm jacket today' });
  else if (temp > 303.15) tips.push({ icon:'😎', text:'Hot day — stay well hydrated' });
  else tips.push({ icon:'👕', text:'Comfortable temperature outside' });
  if (code >= 200 && code < 600) tips.push({ icon:'☂️', text:'Carry an umbrella' });
  if (code >= 200 && code < 300) tips.push({ icon:'⚡', text:'Thunderstorm — stay indoors if possible' });
  if (humidity > 80) tips.push({ icon:'💧', text:'High humidity — stay hydrated' });
  if (humidity < 30) tips.push({ icon:'🌵', text:'Air is very dry today' });
  if (wind > 15)     tips.push({ icon:'🌬️', text:'Strong gusty winds — be careful' });
  if (code >= 600 && code < 700) tips.push({ icon:'🛷', text:'Roads may be icy — drive safe' });
  if (code === 800)  tips.push({ icon:'🌺', text:'Perfect weather to go outside!' });
  if (!tips.length)  tips.push({ icon:'🌍', text:'Have a wonderful day!' });
  return tips;
}
