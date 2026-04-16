import { useState, useEffect, useRef } from 'react'
import { fmtTemp, fmtSpeed, fmtTime, getWeatherEmoji } from '../utils'

export default function HeroCard({ weather, unit }) {
  const [now, setNow] = useState(new Date())
  const cardRef = useRef(null)

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(id)
  }, [])

  useEffect(() => {
    const el = cardRef.current
    if (!el) return
    const move = e => {
      const r = el.getBoundingClientRect()
      const x = (e.clientX - r.left) / r.width  - 0.5
      const y = (e.clientY - r.top)  / r.height - 0.5
      el.style.transform = `perspective(900px) rotateX(${-y*5}deg) rotateY(${x*5}deg) translateY(-2px)`
    }
    const leave = () => { el.style.transform = '' }
    el.addEventListener('mousemove', move)
    el.addEventListener('mouseleave', leave)
    return () => { el.removeEventListener('mousemove', move); el.removeEventListener('mouseleave', leave) }
  }, [])

  if (!weather) return null
  const { main, weather: w, wind, sys, visibility, clouds } = weather
  const code = w[0].id
  const nowTs = now.getTime() / 1000
  const isNight = nowTs > sys?.sunset || nowTs < sys?.sunrise

  const stats = [
    { ico: '🌡️', lbl: 'Feels Like',  val: fmtTemp(main.feels_like, unit) },
    { ico: '💧', lbl: 'Humidity',     val: `${main.humidity}%` },
    { ico: '🌬️', lbl: 'Wind',        val: fmtSpeed(wind?.speed || 0, unit) },
    { ico: '👁️', lbl: 'Visibility',  val: `${((visibility||0)/1000).toFixed(1)} km` },
    { ico: '📊', lbl: 'Pressure',    val: `${main.pressure} hPa` },
    { ico: '☁️', lbl: 'Cloud Cover', val: `${clouds?.all||0}%` },
    { ico: '🌡️', lbl: 'High / Low',  val: `${fmtTemp(main.temp_max,unit)} / ${fmtTemp(main.temp_min,unit)}` },
    { ico: '🌅', lbl: 'Sunrise',     val: fmtTime(sys?.sunrise) },
  ]

  return (
    <div className="hero" ref={cardRef}>
      <div className="hero-top">
        <div>
          <div className="hero-city">{weather.name}</div>
          <div className="hero-meta">
            📍 {sys?.country}  ·  UTC{weather.timezone >= 0 ? '+' : ''}{weather.timezone / 3600}h
          </div>
        </div>
        <div className="hero-time">
          <div className="hero-date-str">
            {now.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' })}
          </div>
          <div className="hero-clock">
            {now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
          </div>
        </div>
      </div>

      <div className="hero-body">
        <div className="hero-emoji">{getWeatherEmoji(code, isNight)}</div>
        <div>
          <div className="hero-tmp">{fmtTemp(main.temp, unit)}</div>
          <div className="hero-desc">{w[0].description}</div>
          <div className="hero-feels">Feels like {fmtTemp(main.feels_like, unit)}</div>
        </div>
      </div>

      <div className="hero-stats">
        {stats.map((s, i) => (
          <div key={i} className="stat">
            <div className="stat-ico">{s.ico}</div>
            <div className="stat-lbl">{s.lbl}</div>
            <div className="stat-val">{s.val}</div>
          </div>
        ))}
      </div>
    </div>
  )
}
