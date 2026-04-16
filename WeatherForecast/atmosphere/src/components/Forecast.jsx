import { useState } from 'react'
import {
  Chart as ChartJS,
  CategoryScale, LinearScale, PointElement, LineElement,
  BarElement, Filler, Tooltip,
} from 'chart.js'
import { Line, Bar } from 'react-chartjs-2'
import { hourLabel, dayName, fmtTemp, toC, toF, getWeatherEmoji } from '../utils'

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, Filler, Tooltip)

/* ── Hourly ── */
export function HourlyForecast({ data, unit }) {
  const [sel, setSel] = useState(0)
  if (!data?.list) return null
  const items = data.list.slice(0, 16)
  return (
    <div className="card span2">
      <div className="card-label"><div className="card-dot" />Hourly Forecast</div>
      <div className="hourly-row">
        {items.map((item, i) => {
          const pop = Math.round((item.pop || 0) * 100)
          const night = item.sys?.pod === 'n'
          return (
            <div key={i} className={`h-item${i === sel ? ' sel' : ''}`} onClick={() => setSel(i)}>
              <div className="h-time">{hourLabel(item.dt)}</div>
              <div className="h-icon">{getWeatherEmoji(item.weather[0].id, night)}</div>
              <div className="h-tmp">{fmtTemp(item.main.temp, unit)}</div>
              {pop > 0 && <div className="h-pop">💧 {pop}%</div>}
            </div>
          )
        })}
      </div>
    </div>
  )
}

/* ── Chart ── */
export function TempChart({ data, unit }) {
  const [tab, setTab] = useState('temp')
  if (!data?.list) return null

  const items  = data.list.slice(0, 24)
  const labels = items.map(i => hourLabel(i.dt))

  const makeGrad = (ctx, r, g, b) => {
    const c = ctx.chart.ctx.createLinearGradient(0, 0, 0, 210)
    c.addColorStop(0, `rgba(${r},${g},${b},0.28)`)
    c.addColorStop(1, `rgba(${r},${g},${b},0)`)
    return c
  }

  const datasets = {
    temp: [{
      label: `Temp (°${unit})`,
      data: items.map(i => parseFloat(unit === 'C' ? toC(i.main.temp) : toF(i.main.temp))),
      borderColor: '#3b82f6', backgroundColor: ctx => makeGrad(ctx, 59, 130, 246),
      fill: true, tension: 0.45,
      pointBackgroundColor: '#3b82f6', pointBorderColor: '#fff', pointBorderWidth: 2, pointRadius: 3, pointHoverRadius: 6,
    }],
    humidity: [{
      label: 'Humidity (%)',
      data: items.map(i => i.main.humidity),
      borderColor: '#38bdf8', backgroundColor: ctx => makeGrad(ctx, 56, 189, 248),
      fill: true, tension: 0.45,
      pointBackgroundColor: '#38bdf8', pointBorderColor: '#fff', pointBorderWidth: 2, pointRadius: 3, pointHoverRadius: 6,
    }],
    rain: [{
      label: 'Precip %',
      data: items.map(i => Math.round((i.pop || 0) * 100)),
      backgroundColor: ctx => makeGrad(ctx, 99, 102, 241),
      borderRadius: 6, borderSkipped: false,
    }],
    wind: [{
      label: 'Wind km/h',
      data: items.map(i => parseFloat((i.wind?.speed * 3.6).toFixed(1))),
      borderColor: '#22c55e', backgroundColor: ctx => makeGrad(ctx, 34, 197, 94),
      fill: true, tension: 0.45,
      pointBackgroundColor: '#22c55e', pointBorderColor: '#fff', pointBorderWidth: 2, pointRadius: 3, pointHoverRadius: 6,
    }],
  }

  const opts = {
    responsive: true, maintainAspectRatio: false,
    interaction: { mode: 'index', intersect: false },
    animation: { duration: 500 },
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: '#1e293b', borderColor: 'rgba(255,255,255,0.1)',
        borderWidth: 1, titleColor: '#94a3b8', bodyColor: '#f8fafc',
        padding: 12, cornerRadius: 10, displayColors: false,
      },
    },
    scales: {
      x: { grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { color: '#475569', font: { family: "'Outfit',sans-serif", size: 10 }, maxTicksLimit: 8, maxRotation: 0 } },
      y: { grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { color: '#475569', font: { family: "'Outfit',sans-serif", size: 10 } } },
    },
  }

  const tabs = [
    { id: 'temp',     label: '🌡️ Temperature' },
    { id: 'humidity', label: '💧 Humidity' },
    { id: 'rain',     label: '🌧️ Precipitation' },
    { id: 'wind',     label: '💨 Wind' },
  ]

  return (
    <div className="card span2">
      <div className="card-label"><div className="card-dot" />24-Hour Trends</div>
      <div className="chart-tabs">
        {tabs.map(t => (
          <button key={t.id} className={`chart-tab${tab === t.id ? ' on' : ''}`} onClick={() => setTab(t.id)}>
            {t.label}
          </button>
        ))}
      </div>
      <div className="chart-box">
        {tab === 'rain'
          ? <Bar data={{ labels, datasets: datasets.rain }} options={opts} />
          : <Line data={{ labels, datasets: datasets[tab] }} options={opts} />
        }
      </div>
    </div>
  )
}

/* ── 5-Day Forecast ── */
export function DailyForecast({ data, unit }) {
  if (!data?.list) return null
  const byDay = {}
  data.list.forEach(item => {
    const key = new Date(item.dt * 1000).toDateString()
    if (!byDay[key]) byDay[key] = []
    byDay[key].push(item)
  })
  const days = Object.entries(byDay).slice(0, 5).map(([, items]) => {
    const temps = items.map(i => i.main.temp)
    const mid = items[Math.floor(items.length / 2)]
    return { dt: mid.dt, max: Math.max(...temps), min: Math.min(...temps), item: mid }
  })
  const absMax = Math.max(...days.map(d => d.max))
  const absMin = Math.min(...days.map(d => d.min))

  return (
    <div className="card">
      <div className="card-label"><div className="card-dot" />5-Day Forecast</div>
      <div className="daily-list">
        {days.map((day, i) => (
          <div key={i} className="d-item">
            <div className="d-day">{i === 0 ? 'Today' : dayName(day.dt)}</div>
            <div className="d-icon">{getWeatherEmoji(day.item.weather[0].id)}</div>
            <div className="d-desc">{day.item.weather[0].description}</div>
            <div className="d-bar-wrap">
              <div className="d-bar" style={{ width: `${((day.max - absMin) / (absMax - absMin + 1)) * 100}%` }} />
            </div>
            <div className="d-temps">
              <span className="d-hi">{fmtTemp(day.max, unit)}</span>
              <span className="d-lo">{fmtTemp(day.min, unit)}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

/* ── Precipitation ── */
export function PrecipCard({ data }) {
  if (!data?.list) return null
  const items  = data.list.slice(0, 12)
  const maxPop = Math.max(...items.map(i => (i.pop || 0) * 100), 10)
  return (
    <div className="card">
      <div className="card-label"><div className="card-dot" />Rain Probability — Next 36h</div>
      <div className="precip-bars">
        {items.map((item, i) => {
          const pop = Math.round((item.pop || 0) * 100)
          return (
            <div key={i} className="p-bar-wrap">
              <div className="p-bar" style={{ height: `${(pop / maxPop) * 60 + 2}px`, opacity: pop === 0 ? 0.2 : 0.8 }} />
              <div className="p-lbl">{pop}%</div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
