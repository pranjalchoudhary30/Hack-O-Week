import { useState, useRef, useCallback } from 'react'
import { GEO_BASE, QUICK_CITIES } from '../utils'

export default function SearchBar({ onSearch, loading, onGeolocate }) {
  const [query, setQuery] = useState('')
  const [suggestions, setSuggestions] = useState([])
  const [showSug, setShowSug] = useState(false)
  const timer = useRef(null)

  const fetchSug = useCallback(async q => {
    const key = localStorage.getItem('atmosphere_api_key_v3')
    if (!q || q.length < 2 || !key || key === 'DEMO') return
    try {
      const r = await fetch(`${GEO_BASE}/direct?q=${encodeURIComponent(q)}&limit=5&appid=${key}`)
      const d = await r.json()
      setSuggestions(Array.isArray(d) ? d : [])
      setShowSug(true)
    } catch {
      setSuggestions([])
      setShowSug(false)
    }
  }, [])

  const handleChange = e => {
    const v = e.target.value
    setQuery(v)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => fetchSug(v), 300)
  }

  const commit = city => {
    setShowSug(false)
    setSuggestions([])
    onSearch(city)
  }

  return (
    <div className="search-wrap">
      <div className="search-row">
        <div className="search-field">
          <span className="s-icon">🔍</span>
          <input
            id="city-search-input"
            className="search-input"
            type="text"
            placeholder="Search any city…"
            value={query}
            onChange={handleChange}
            onKeyDown={e => e.key === 'Enter' && query.trim() && commit(query.trim())}
            onFocus={() => suggestions.length && setShowSug(true)}
            onBlur={() => setTimeout(() => setShowSug(false), 180)}
            autoComplete="off"
          />
          {query && (
            <button className="s-clear" onClick={() => { setQuery(''); setSuggestions([]); setShowSug(false) }}>✕</button>
          )}
          {showSug && suggestions.length > 0 && (
            <div className="suggestions">
              {suggestions.map((s, i) => (
                <div key={i} className="sug-item" onMouseDown={() => { setQuery(s.name); commit(`${s.name},${s.country}`) }}>
                  <span style={{ fontSize: 16 }}>📍</span>
                  <div>
                    <div className="sug-name">{s.name}</div>
                    <div className="sug-sub">{[s.state, s.country].filter(Boolean).join(', ')}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
        <div className="search-btns">
          <button className="btn-locate" onClick={onGeolocate} title="Use my location" id="locate-btn">📡</button>
          <button
            id="search-btn"
            className="btn-search"
            onClick={() => query.trim() && commit(query.trim())}
            disabled={loading || !query.trim()}
          >
            {loading ? 'Loading…' : 'Search'}
          </button>
        </div>
      </div>
      <div className="quick-row">
        {QUICK_CITIES.map(c => (
          <button key={c.name} className="q-btn" onClick={() => commit(c.name)}>
            {c.emoji} {c.name}
          </button>
        ))}
      </div>
    </div>
  )
}
