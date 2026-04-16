import { useEffect, useState } from 'react'
import { fmtSpeed, windDir, fmtTime, uvCategory, aqiCategory, toC } from '../utils'

/* ── Wind Compass ── */
export function WindCompass({ wind, unit }) {
  if (!wind) return null
  const deg = wind.deg || 0
  const dir = windDir(deg)
  return (
    <div className="card">
      <div className="card-label"><div className="card-dot" />Wind</div>
      <div className="compass-wrap">
        <div className="compass-ring">
          <span className="c-dir n">N</span>
          <span className="c-dir s">S</span>
          <span className="c-dir e">E</span>
          <span className="c-dir w">W</span>
          <div className="c-needle" style={{ transform: `rotate(${deg}deg)` }}>
            <div className="c-n-inner">
              <div className="c-n-n" />
              <div className="c-n-s" />
            </div>
          </div>
          <div className="c-center"><div className="c-dot" /></div>
        </div>
      </div>
      <div className="wind-info">
        <div className="wind-spd">{fmtSpeed(wind.speed, unit)}</div>
        <div style={{ fontSize: '0.78rem', color: 'var(--text-2)', marginTop: 4 }}>
          {dir} — {deg}°
        </div>
        {wind.gust && (
          <div style={{ fontSize: '0.78rem', color: 'var(--amber)', marginTop: 4, fontWeight: 700 }}>
            Gusts: {fmtSpeed(wind.gust, unit)}
          </div>
        )}
      </div>
    </div>
  )
}

/* ── UV Index ── */
export function UVIndex({ uv }) {
  const val = uv || 0
  const cat = uvCategory(val)
  const pct = Math.min(val / 12, 1) * 100
  return (
    <div className="card">
      <div className="card-label"><div className="card-dot" />UV Index</div>
      <div className="uv-wrap">
        <div className="uv-num" style={{ color: cat.color }}>{Math.round(val)}</div>
        <div className="uv-cat" style={{ color: cat.color, background: cat.bg }}>{cat.label}</div>
        <div className="uv-track">
          <div className="uv-dot" style={{ left: `${pct}%` }} />
        </div>
        <div className="uv-scale"><span>Low</span><span>Moderate</span><span>High</span><span>Extreme</span></div>
      </div>
    </div>
  )
}

/* ── Sun Tracker ── */
export function SunTracker({ sys }) {
  const [now, setNow] = useState(() => Date.now() / 1000)

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now() / 1000), 60000)
    return () => clearInterval(id)
  }, [])

  if (!sys) return null
  const { sunrise, sunset } = sys
  const total = sunset - sunrise
  const pct   = Math.max(0, Math.min((now - sunrise) / total, 1))
  const angle = pct * Math.PI
  const r = 70, cx = 100, cy = 90
  const sx = cx - r * Math.cos(angle)
  const sy = cy - r * Math.sin(angle)
  const arcD = (() => {
    const ex = (cx - r * Math.cos(angle)).toFixed(2)
    const ey = (cy - r * Math.sin(angle)).toFixed(2)
    return `M 30 90 A 70 70 0 0 1 ${ex} ${ey}`
  })()
  const dMin = Math.round(total / 60)

  return (
    <div className="card">
      <div className="card-label"><div className="card-dot" />Sun Tracker</div>
      <div className="sun-arc-wrap">
        <svg className="sun-svg" viewBox="0 0 200 100" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="sGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#f59e0b" />
              <stop offset="100%" stopColor="#f97316" />
            </linearGradient>
          </defs>
          <path d="M 30 90 A 70 70 0 0 1 170 90" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="2" strokeDasharray="3 4" />
          {pct > 0 && <path d={arcD} fill="none" stroke="url(#sGrad)" strokeWidth="2.5" strokeLinecap="round" />}
          <line x1="20" y1="90" x2="180" y2="90" stroke="rgba(255,255,255,0.06)" strokeWidth="1" />
        </svg>
        {pct >= 0 && pct <= 1 && (
          <div className="sun-dot" style={{ left: `${(sx / 200) * 100}%`, top: `${(sy / 90) * 100}%` }}>☀️</div>
        )}
      </div>
      <div className="sun-row">
        <div className="sun-col">
          <div className="sun-lbl">Sunrise</div>
          <div className="sun-val">{fmtTime(sunrise)}</div>
        </div>
        <div className="sun-col">
          <div className="sun-dur">{Math.floor(dMin/60)}h {dMin%60}m daylight</div>
        </div>
        <div className="sun-col">
          <div className="sun-lbl">Sunset</div>
          <div className="sun-val">{fmtTime(sunset)}</div>
        </div>
      </div>
    </div>
  )
}

/* ── Humidity ── */
export function HumidityCard({ weather }) {
  if (!weather) return null
  const h  = weather.main?.humidity || 0
  const t  = weather.main?.temp
  const dp = t ? (parseFloat(toC(t)) - ((100 - h) / 5)).toFixed(1) : '-'
  const R  = 46, C = 2 * Math.PI * R
  const offset = C - (h / 100) * C

  return (
    <div className="card">
      <div className="card-label"><div className="card-dot" />Humidity</div>
      <div className="hum-ring-wrap">
        <div style={{ position: 'relative' }}>
          <svg className="hum-svg" viewBox="0 0 110 110">
            <defs>
              <linearGradient id="hGrad" x1="1" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#38bdf8" />
                <stop offset="100%" stopColor="#3b82f6" />
              </linearGradient>
            </defs>
            <circle className="hum-track" cx="55" cy="55" r={R} />
            <circle className="hum-fill" cx="55" cy="55" r={R} strokeDasharray={C} strokeDashoffset={offset} />
          </svg>
          <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
            <div className="hum-center">{h}%</div>
            <div className="hum-sub">Humidity</div>
          </div>
        </div>
        <div className="hum-stats">
          <div className="hum-row">
            <div className="hum-lbl">Dew Point</div>
            <div className="hum-val">{dp}°C</div>
            <div className="mini-bar">
              <div className="mini-fill" style={{ width: `${Math.min(((parseFloat(dp)+10)/40)*100,100)}%` }} />
            </div>
          </div>
          <div className="hum-row">
            <div className="hum-lbl">Pressure</div>
            <div className="hum-val">{weather.main?.pressure} hPa</div>
          </div>
          <div className="hum-row">
            <div className="hum-lbl">Visibility</div>
            <div className="hum-val">{((weather.visibility||0)/1000).toFixed(1)} km</div>
          </div>
        </div>
      </div>
    </div>
  )
}

/* ── AQI ── */
export function AirQuality({ aqi }) {
  if (!aqi?.list?.[0]) return null
  const { main, components } = aqi.list[0]
  const cat = aqiCategory(main.aqi)
  const polls = [
    { name: 'PM2.5', val: components.pm2_5?.toFixed(1),      max: 75,  color: '#f97316' },
    { name: 'PM10',  val: components.pm10?.toFixed(1),        max: 150, color: '#eab308' },
    { name: 'O₃',    val: components.o3?.toFixed(1),          max: 180, color: '#3b82f6' },
    { name: 'NO₂',   val: components.no2?.toFixed(1),         max: 200, color: '#8b5cf6' },
    { name: 'SO₂',   val: components.so2?.toFixed(1),         max: 350, color: '#22c55e' },
    { name: 'CO',    val: (components.co/1000)?.toFixed(2),   max: 10,  color: '#ef4444' },
  ]
  return (
    <div className="card">
      <div className="card-label"><div className="card-dot" />Air Quality</div>
      <div className="aqi-top">
        <div className="aqi-num" style={{ color: cat.color }}>{main.aqi}</div>
        <div className="aqi-badge" style={{ background: cat.bg, color: cat.color }}>{cat.label}</div>
      </div>
      <div className="poll-grid">
        {polls.map(p => (
          <div key={p.name} className="poll-card">
            <div className="poll-name">{p.name}</div>
            <div className="poll-val" style={{ color: p.color }}>{p.val} µg/m³</div>
            <div className="poll-bar">
              <div className="poll-fill" style={{ width: `${Math.min((p.val/p.max)*100,100)}%`, background: p.color }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

/* ── Tips ── */
export function WeatherTips({ weather, getWeatherTips }) {
  if (!weather) return null
  const tips = getWeatherTips(weather)
  return (
    <div className="card span2">
      <div className="card-label"><div className="card-dot" />Smart Tips</div>
      <div className="tips-grid">
        {tips.map((t, i) => (
          <div key={i} className="tip-chip">
            <span>{t.icon}</span><span>{t.text}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
