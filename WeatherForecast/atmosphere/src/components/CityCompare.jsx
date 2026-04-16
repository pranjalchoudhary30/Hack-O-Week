import { useState, useCallback } from 'react'
import { API_BASE, fmtTemp, fmtSpeed, getWeatherEmoji } from '../utils'

export default function CityCompare({ apiKey, unit }) {
  const [cities,  setCities]  = useState([])
  const [input,   setInput]   = useState('')
  const [loading, setLoading] = useState(false)
  const [err,     setErr]     = useState('')

  const addCity = useCallback(async () => {
    const name = input.trim()
    if (!name || cities.find(c => c.name?.toLowerCase() === name.toLowerCase())) return
    if (cities.length >= 6) return
    setLoading(true); setErr('')
    try {
      const res = await fetch(`${API_BASE}/weather?q=${encodeURIComponent(name)}&appid=${apiKey}`)
      if (!res.ok) throw new Error(`"${name}" not found`)
      const data = await res.json()
      setCities(prev => [...prev, data])
      setInput('')
    } catch (e) { setErr(e.message) }
    setLoading(false)
  }, [input, cities, apiKey])

  return (
    <div className="card span2">
      <div className="card-label"><div className="card-dot" />Multi-City Compare</div>
      <div className="cmp-add">
        <input
          className="cmp-input"
          type="text"
          placeholder="Add a city to compare (up to 6)…"
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && addCity()}
        />
        <button
          className="cmp-add-btn"
          onClick={addCity}
          disabled={loading || !input.trim() || cities.length >= 6}
        >
          {loading ? '…' : '+ Add'}
        </button>
      </div>
      {err && <div style={{ color: '#f87171', fontSize: '0.8rem', marginBottom: 10 }}>{err}</div>}
      {cities.length === 0 ? (
        <div style={{ textAlign: 'center', color: 'var(--text-3)', padding: '28px 0', fontSize: '0.85rem' }}>
          Add cities above to compare weather side by side
        </div>
      ) : (
        <div className="cmp-grid">
          {cities.map((city, i) => (
            <div key={i} className="cmp-city">
              <button className="cmp-rm" onClick={() => setCities(prev => prev.filter((_,j) => j!==i))}>✕</button>
              <div className="cmp-ico">{getWeatherEmoji(city.weather[0].id)}</div>
              <div className="cmp-name">{city.name}, {city.sys?.country}</div>
              <div className="cmp-tmp">{fmtTemp(city.main.temp, unit)}</div>
              <div className="cmp-desc">{city.weather[0].description}</div>
              <div className="cmp-info">
                <span>💧 {city.main.humidity}%  ·  🌬️ {fmtSpeed(city.wind?.speed||0, unit)}</span>
                <span>Feels {fmtTemp(city.main.feels_like, unit)}  ·  ☁️ {city.clouds?.all||0}%</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
