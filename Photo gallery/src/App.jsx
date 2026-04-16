import { useEffect, useMemo, useState } from 'react'
import Folder from './components/Folder'
import AnimatedThemeToggler from './components/AnimatedThemeToggler'
import Masonry from './components/Masonry'
import Stack from './components/Stack'
import './App.css'

const THEME_STORAGE = 'canopy-theme'

const curatedPhotos = [
  {
    id: 'curated-1',
    title: 'Emerald forest',
    description: 'A mossy valley waking up under soft mountain fog.',
    alt: 'Fog drifting through a dense green forest',
    photographer: 'Canopy Archive',
    url: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=1600&q=80',
    thumb: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=900&q=80',
    link: 'https://unsplash.com/photos/cY_6DJ7D4u0',
    category: 'Forests',
    width: 900,
    height: 1200,
  },
  {
    id: 'curated-2',
    title: 'Frozen summit',
    description: 'A crisp alpine ridge lit by pale winter sun.',
    alt: 'Snow covered mountains under a bright sky',
    photographer: 'Canopy Archive',
    url: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1600&q=80',
    thumb: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=900&q=80',
    link: 'https://unsplash.com/photos/U6nlG0Y5sfs',
    category: 'Mountains',
    width: 900,
    height: 1200,
  },
  {
    id: 'curated-3',
    title: 'Glacier lake',
    description: 'Turquoise water held inside a bowl of stone and snow.',
    alt: 'Blue alpine lake surrounded by mountains',
    photographer: 'Canopy Archive',
    url: 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1600&q=80',
    thumb: 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=900&q=80',
    link: 'https://unsplash.com/photos/SHoHIL2B2g8',
    category: 'Lakes',
    width: 900,
    height: 1200,
  },
  {
    id: 'curated-4',
    title: 'Desert bloom',
    description: 'Warm dunes and dry air stretching into a copper horizon.',
    alt: 'Rolling desert dunes at sunset',
    photographer: 'Canopy Archive',
    url: 'https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1600&q=80',
    thumb: 'https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=900&q=80',
    link: 'https://unsplash.com/photos/5U_28ojjgms',
    category: 'Deserts',
    width: 900,
    height: 1200,
  },
  {
    id: 'curated-5',
    title: 'River pulse',
    description: 'A winding river threading through late-summer hills.',
    alt: 'Aerial view of river moving through hills',
    photographer: 'Canopy Archive',
    url: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1600&q=80',
    thumb: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=900&q=80',
    link: 'https://unsplash.com/photos/eOcyhe5-9sQ',
    category: 'Rivers',
    width: 900,
    height: 1200,
  },
  {
    id: 'curated-6',
    title: 'Falls in shadow',
    description: 'Water breaking into mist beneath a dark stone wall.',
    alt: 'Large waterfall dropping into a pool',
    photographer: 'Canopy Archive',
    url: 'https://images.unsplash.com/photo-1431794062232-2a99a5431c6c?auto=format&fit=crop&w=1600&q=80',
    thumb: 'https://images.unsplash.com/photo-1431794062232-2a99a5431c6c?auto=format&fit=crop&w=900&q=80',
    link: 'https://unsplash.com/photos/NodtnCsLdTE',
    category: 'Waterfalls',
    width: 900,
    height: 1200,
  },
  {
    id: 'curated-7',
    title: 'Aurora veil',
    description: 'A green ribbon of light hovering over dark pines.',
    alt: 'Northern lights over forest silhouettes',
    photographer: 'Canopy Archive',
    url: 'https://images.unsplash.com/photo-1482192596544-9eb780fc7f66?auto=format&fit=crop&w=1600&q=80',
    thumb: 'https://images.unsplash.com/photo-1482192596544-9eb780fc7f66?auto=format&fit=crop&w=900&q=80',
    link: 'https://unsplash.com/photos/yC-Yzbqy7PY',
    category: 'Night Sky',
    width: 900,
    height: 1200,
  },
  {
    id: 'curated-8',
    title: 'Coastal thunder',
    description: 'Sea spray caught against steep cliffs and steel-blue water.',
    alt: 'Ocean waves crashing by rocky cliffs',
    photographer: 'Canopy Archive',
    url: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1600&q=80',
    thumb: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=900&q=80',
    link: 'https://unsplash.com/photos/JmuyB_LibRo',
    category: 'Coasts',
    width: 900,
    height: 1200,
  },
  {
    id: 'curated-9',
    title: 'Wild meadow',
    description: 'A hillside of flowers moving in a bright afternoon breeze.',
    alt: 'Open meadow filled with flowers and grass',
    photographer: 'Canopy Archive',
    url: 'https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&w=1600&q=80',
    thumb: 'https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&w=900&q=80',
    link: 'https://unsplash.com/photos/-heLWtuAN3c',
    category: 'Meadows',
    width: 900,
    height: 1200,
  },
  {
    id: 'curated-10',
    title: 'Rainforest path',
    description: 'A hidden trail disappearing into layered tropical green.',
    alt: 'Tropical forest path with dense foliage',
    photographer: 'Canopy Archive',
    url: 'https://images.unsplash.com/photo-1465146344425-f00d5f5c8f07?auto=format&fit=crop&w=1600&q=80',
    thumb: 'https://images.unsplash.com/photo-1465146344425-f00d5f5c8f07?auto=format&fit=crop&w=900&q=80',
    link: 'https://unsplash.com/photos/l3hS1zV1PjY',
    category: 'Forests',
    width: 900,
    height: 1200,
  },
  {
    id: 'curated-11',
    title: 'Fox watch',
    description: 'A quiet wildlife portrait framed by amber grass.',
    alt: 'Fox standing in a grassy field',
    photographer: 'Canopy Archive',
    url: 'https://images.unsplash.com/photo-1474511320723-9a56873867b5?auto=format&fit=crop&w=1600&q=80',
    thumb: 'https://images.unsplash.com/photo-1474511320723-9a56873867b5?auto=format&fit=crop&w=900&q=80',
    link: 'https://unsplash.com/photos/0bkS4gP1AqM',
    category: 'Wildlife',
    width: 900,
    height: 1200,
  },
  {
    id: 'curated-12',
    title: 'Canyon light',
    description: 'Layered stone walls glowing at the end of the day.',
    alt: 'Canyon rocks illuminated by sunset',
    photographer: 'Canopy Archive',
    url: 'https://images.unsplash.com/photo-1500375592092-40eb2168fd21?auto=format&fit=crop&w=1600&q=80',
    thumb: 'https://images.unsplash.com/photo-1500375592092-40eb2168fd21?auto=format&fit=crop&w=900&q=80',
    link: 'https://unsplash.com/photos/2LowviVHZ-E',
    category: 'Canyons',
    width: 900,
    height: 1200,
  },
]

const themes = [
  'Forest canopies',
  'Moonlit ridges',
  'Waterfall spray',
  'Wild coasts',
  'Amber deserts',
  'Silent wildlife',
  'Aurora fields',
  'River bends',
]

const categories = [
  { name: 'All', filter: '', note: 'Every scene in the collection', color: '#356C57' },
  { name: 'Forests', filter: 'forest', note: 'Dense greens and layered trails', color: '#3C7A52' },
  { name: 'Mountains', filter: 'mountain', note: 'Alpine air and steep ridges', color: '#4C6EA8' },
  { name: 'Waterfalls', filter: 'waterfall', note: 'Mist, stone, and motion', color: '#2F8BA6' },
  { name: 'Wildlife', filter: 'wildlife fox animal', note: 'Quiet animal portraits', color: '#B9742E' },
  { name: 'Coasts', filter: 'coast ocean sea', note: 'Salt, cliffs, and horizon light', color: '#296B87' },
]

function normalizePicsumPhoto(photo) {
  return {
    id: `picsum-${photo.id}`,
    title: `Photo ${photo.id}`,
    description: `Editorial still by ${photo.author}.`,
    alt: `Photo by ${photo.author}`,
    photographer: photo.author || 'Picsum Photographer',
    url: photo.download_url,
    thumb: `https://picsum.photos/id/${photo.id}/900/1200`,
    link: photo.url || 'https://picsum.photos',
    category: 'Lorem Picsum',
    width: Number(photo.width) || 900,
    height: Number(photo.height) || 1200,
  }
}

function matchesQuery(photo, query) {
  const term = query.trim().toLowerCase()
  if (!term) {
    return true
  }

  const haystack =
    `${photo.title} ${photo.description} ${photo.category} ${photo.alt} ${photo.photographer}`.toLowerCase()

  return haystack.includes(term)
}

function getPhotoTitle(photo, index) {
  return photo.title || photo.description || photo.alt || `Nature frame ${index + 1}`
}

export default function App() {
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('Loading gallery...')
  const [activeCategory, setActiveCategory] = useState('All')
  const [picsumPhotos, setPicsumPhotos] = useState([])
  const [selectedPhotoId, setSelectedPhotoId] = useState(null)

  useEffect(() => {
    const savedTheme = localStorage.getItem(THEME_STORAGE)
    const initialTheme =
      savedTheme ?? (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')

    document.documentElement.classList.toggle('dark', initialTheme === 'dark')
    document.body.dataset.theme = initialTheme
    localStorage.setItem(THEME_STORAGE, initialTheme)
  }, [])

  useEffect(() => {
    let active = true

    async function loadPicsum() {
      try {
        const response = await fetch('https://picsum.photos/v2/list?page=2&limit=24')
        if (!response.ok) {
          throw new Error('Picsum request failed')
        }

        const data = await response.json()
        if (active) {
          setPicsumPhotos(data.map(normalizePicsumPhoto))
        }
      } catch {
        if (active) {
          setPicsumPhotos([])
        }
      }
    }

    loadPicsum()
    return () => {
      active = false
    }
  }, [])

  const allPhotos = useMemo(() => {
    const combined = [...curatedPhotos, ...picsumPhotos]
    const seen = new Set()

    return combined.filter((photo) => {
      if (seen.has(photo.id)) {
        return false
      }
      seen.add(photo.id)
      return true
    })
  }, [picsumPhotos])

  const filteredPhotos = useMemo(() => {
    const matches = allPhotos.filter((photo) => matchesQuery(photo, query))
    return matches.length ? matches : allPhotos
  }, [allPhotos, query])

  useEffect(() => {
    if (!allPhotos.length) {
      setStatus('Loading gallery...')
      return
    }

    const hasExactMatches = allPhotos.some((photo) => matchesQuery(photo, query))
    if (query.trim() && !hasExactMatches) {
      setStatus(`No exact matches for "${query}", showing the full gallery`)
      return
    }

    setStatus(`Showing ${filteredPhotos.length} photos`)
  }, [allPhotos, filteredPhotos.length, query])

  useEffect(() => {
    if (!selectedPhotoId) {
      document.body.style.overflow = ''
      return undefined
    }

    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = ''
    }
  }, [selectedPhotoId])

  const selectedIndex = filteredPhotos.findIndex((photo) => photo.id === selectedPhotoId)
  const selectedPhoto = selectedIndex >= 0 ? filteredPhotos[selectedIndex] : null

  useEffect(() => {
    function handleKeyDown(event) {
      if (!selectedPhoto) {
        return
      }

      if (event.key === 'Escape') {
        setSelectedPhotoId(null)
      }

      if (event.key === 'ArrowLeft') {
        const previous = (selectedIndex - 1 + filteredPhotos.length) % filteredPhotos.length
        setSelectedPhotoId(filteredPhotos[previous]?.id ?? null)
      }

      if (event.key === 'ArrowRight') {
        const next = (selectedIndex + 1) % filteredPhotos.length
        setSelectedPhotoId(filteredPhotos[next]?.id ?? null)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [filteredPhotos, selectedIndex, selectedPhoto])

  const featuredPhotos = filteredPhotos.slice(0, 4)
  const domePhotos = filteredPhotos.slice(0, 5)
  const tickerThemes = [...themes, ...themes]

  const stackCards = featuredPhotos.map((photo) => (
    <img
      key={photo.id}
      src={photo.thumb}
      alt={photo.alt}
      loading="lazy"
      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
    />
  ))

  const masonryItems = filteredPhotos.map((photo, index) => ({
    id: photo.id,
    img: photo.thumb,
    url: photo.link,
    height: photo.height,
    width: photo.width,
    title: getPhotoTitle(photo, index),
    photographer: photo.photographer,
    label: String(index + 1).padStart(2, '0'),
  }))

  const stackKey = featuredPhotos.map((photo) => photo.id).join('-')
  const masonryKey = masonryItems.map((item) => item.id).join('-')

  function applyCategory(category) {
    setActiveCategory(category.name)
    setQuery(category.filter)
  }

  return (
    <div className="app-shell">
      <header className="hero-panel">
        <nav className="topbar">
          <a className="brand" href="#gallery">
            <span className="brand-mark">C</span>
            <span className="brand-copy">
              <strong>Canopy Gallery</strong>
              <small>Nature in motion</small>
            </span>
          </a>

          <div className="topbar-actions">
            <button
              className="ghost-button"
              type="button"
              onClick={() => {
                setActiveCategory('All')
                setQuery('')
              }}
            >
              Reset Feed
            </button>
            <AnimatedThemeToggler
              className="theme-button animated-theme-button"
              aria-label="Toggle color theme"
            />
          </div>
        </nav>

        <section className="hero-grid">
          <div className="hero-copy">
            <p className="eyebrow">Responsive Nature Photo Gallery</p>
            <h1>Search, stack, sort, and open every frame in motion.</h1>
            <p className="hero-text">
              The gallery now uses the interactive ReactBits-style effects directly: draggable
              stacked hero cards, opening folders for categories, and animated masonry for the feed.
            </p>

            <div className="search-panel">
              <label className="field-label" htmlFor="search-input">
                Search by scene, photographer, or mood
              </label>
              <div className="search-row">
                <input
                  id="search-input"
                  type="search"
                  value={query}
                  onChange={(event) => {
                    setActiveCategory('All')
                    setQuery(event.target.value)
                  }}
                  placeholder="forest, coast, waterfall, fox, canyon..."
                />
                <button className="primary-button" type="button" onClick={() => setQuery(query.trim())}>
                  Search
                </button>
              </div>
              <div className="search-meta">
                <span className="status-pill">{status}</span>
                <span className="data-pill">Picsum + curated nature blend</span>
              </div>
            </div>
          </div>

          <div className="hero-visual">
            <div className="stack-wrapper">
              <Stack
                key={stackKey}
                randomRotation={false}
                sensitivity={180}
                sendToBackOnClick
                cards={stackCards}
                autoplay
                autoplayDelay={3200}
                pauseOnHover
                mobileClickOnly
              />
            </div>
          </div>
        </section>
      </header>

      <main className="content-stack">
        <section className="ticker-section" aria-label="Popular themes">
          <div className="ticker-track">
            {tickerThemes.map((themeName, index) => (
              <span className="ticker-pill" key={`${themeName}-${index}`}>
                {themeName}
              </span>
            ))}
          </div>
        </section>

        <section className="surface-section">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Folder Browser</p>
              <h2>Pick a collection and let it open up.</h2>
            </div>
            <p className="section-copy">
              Each category uses the animated folder interaction instead of plain tabs.
            </p>
          </div>
          <div className="folder-grid">
            {categories.map((category) => {
              const previewPhotos = curatedPhotos
                .filter((photo) => (category.name === 'All' ? true : photo.category === category.name))
                .slice(0, 3)

              return (
                <button
                  key={category.name}
                  className={`folder-card-shell ${activeCategory === category.name ? 'active' : ''}`}
                  type="button"
                  onClick={() => applyCategory(category)}
                >
                  <div className="folder-stage">
                    <Folder
                      color={category.color}
                      size={1.6}
                      items={previewPhotos.map((photo) => (
                        <img key={photo.id} src={photo.thumb} alt={photo.alt} />
                      ))}
                    />
                  </div>
                  <div className="folder-copy">
                    <strong>{category.name}</strong>
                    <span>{category.note}</span>
                  </div>
                </button>
              )
            })}
          </div>
        </section>

        <section className="surface-section">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Featured Arc</p>
              <h2>Five highlighted frames on a curved shelf.</h2>
            </div>
          </div>
          <div className="dome-grid">
            {domePhotos.map((photo, index) => (
              <button
                key={photo.id}
                className="dome-card"
                type="button"
                onClick={() => setSelectedPhotoId(photo.id)}
              >
                <img src={photo.thumb} alt={photo.alt} loading="lazy" />
                <div className="dome-caption">
                  <strong>{getPhotoTitle(photo, index)}</strong>
                </div>
              </button>
            ))}
          </div>
        </section>

        <section className="surface-section" id="gallery">
          <div className="gallery-header">
            <div>
              <p className="eyebrow">Animated Masonry</p>
              <h2>The feed now lands with real GSAP motion.</h2>
            </div>
            <p className="section-copy">
              Hover to scale, click to open the lightbox, and browse with the arrow keys.
            </p>
          </div>

          {masonryItems.length ? (
            <div className="masonry-shell">
              <Masonry
                key={masonryKey}
                items={masonryItems}
                ease="power3.out"
                duration={0.6}
                stagger={0.05}
                animateFrom="bottom"
                scaleOnHover
                hoverScale={0.97}
                blurToFocus
                colorShiftOnHover={false}
                onItemClick={(item) => setSelectedPhotoId(item.id)}
              />
            </div>
          ) : (
            <div className="empty-state">
              <h3>No images matched that search.</h3>
              <p>Try a broader term like forest, coast, or mountain.</p>
            </div>
          )}
        </section>
      </main>

      {selectedPhoto ? (
        <div
          className="lightbox-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={() => setSelectedPhotoId(null)}
        >
          <div className="lightbox-panel" onClick={(event) => event.stopPropagation()}>
            <button className="lightbox-close" type="button" onClick={() => setSelectedPhotoId(null)}>
              ×
            </button>
            <button
              className="lightbox-nav lightbox-prev"
              type="button"
              onClick={() =>
                setSelectedPhotoId(
                  filteredPhotos[(selectedIndex - 1 + filteredPhotos.length) % filteredPhotos.length]?.id,
                )
              }
            >
              ‹
            </button>
            <div className="lightbox-content">
              <img src={selectedPhoto.url} alt={selectedPhoto.alt} />
              <div className="lightbox-meta">
                <div>
                  <p className="lightbox-tag">
                    {selectedPhoto.category} • {selectedPhoto.photographer}
                  </p>
                  <h3>{getPhotoTitle(selectedPhoto, selectedIndex)}</h3>
                  <p>{selectedPhoto.description}</p>
                </div>
                <a href={selectedPhoto.link} target="_blank" rel="noreferrer">
                  Open Source Page
                </a>
              </div>
            </div>
            <button
              className="lightbox-nav lightbox-next"
              type="button"
              onClick={() =>
                setSelectedPhotoId(filteredPhotos[(selectedIndex + 1) % filteredPhotos.length]?.id)
              }
            >
              ›
            </button>
          </div>
        </div>
      ) : null}
    </div>
  )
}
