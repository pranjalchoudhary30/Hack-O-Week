import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { gsap } from 'gsap'
import './Masonry.css'

function useMedia(queries, values, defaultValue) {
  const [value, setValue] = useState(
    () => values[queries.findIndex((query) => window.matchMedia(query).matches)] ?? defaultValue,
  )

  useEffect(() => {
    const handler = () =>
      setValue(values[queries.findIndex((query) => window.matchMedia(query).matches)] ?? defaultValue)
    const mediaQueries = queries.map((query) => window.matchMedia(query))

    mediaQueries.forEach((queryList) => queryList.addEventListener('change', handler))
    return () => mediaQueries.forEach((queryList) => queryList.removeEventListener('change', handler))
  }, [defaultValue, queries, values])

  return value
}

function useMeasure() {
  const ref = useRef(null)
  const [size, setSize] = useState({ width: 0, height: 0 })

  useLayoutEffect(() => {
    if (!ref.current) {
      return undefined
    }

    const resizeObserver = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect
      setSize({ width, height })
    })

    resizeObserver.observe(ref.current)
    return () => resizeObserver.disconnect()
  }, [])

  return [ref, size]
}

async function preloadImages(urls) {
  await Promise.all(
    urls.map(
      (src) =>
        new Promise((resolve) => {
          const img = new Image()
          img.src = src
          img.onload = img.onerror = () => resolve()
        }),
    ),
  )
}

export default function Masonry({
  items,
  ease = 'power3.out',
  duration = 0.6,
  stagger = 0.05,
  animateFrom = 'bottom',
  scaleOnHover = true,
  hoverScale = 0.95,
  blurToFocus = true,
  colorShiftOnHover = false,
  onItemClick,
}) {
  const columns = useMedia(
    ['(min-width: 1500px)', '(min-width: 1000px)', '(min-width: 600px)', '(min-width: 400px)'],
    [5, 4, 3, 2],
    1,
  )
  const [containerRef, { width }] = useMeasure()
  const [imagesReady, setImagesReady] = useState(false)
  const hasMounted = useRef(false)

  useEffect(() => {
    let active = true

    preloadImages(items.map((item) => item.img)).then(() => {
      if (active) {
        setImagesReady(true)
      }
    })

    return () => {
      active = false
    }
  }, [items])

  const grid = useMemo(() => {
    if (!width) {
      return { items: [], height: 0 }
    }

    const colHeights = new Array(columns).fill(0)
    const columnWidth = width / columns

    const layout = items.map((item) => {
      const column = colHeights.indexOf(Math.min(...colHeights))
      const scaledHeight = (item.height / item.width) * columnWidth
      const x = columnWidth * column
      const y = colHeights[column]

      colHeights[column] += scaledHeight

      return { ...item, x, y, w: columnWidth, h: scaledHeight }
    })

    return { items: layout, height: Math.max(...colHeights, 0) }
  }, [columns, items, width])

  useLayoutEffect(() => {
    if (!imagesReady) {
      return undefined
    }

    function getInitialPosition(item) {
      const containerRect = containerRef.current?.getBoundingClientRect()

      if (!containerRect) {
        return { x: item.x, y: item.y }
      }

      let direction = animateFrom
      if (animateFrom === 'random') {
        const directions = ['top', 'bottom', 'left', 'right']
        direction = directions[Math.floor(Math.random() * directions.length)]
      }

      switch (direction) {
        case 'top':
          return { x: item.x, y: -200 }
        case 'bottom':
          return { x: item.x, y: window.innerHeight + 200 }
        case 'left':
          return { x: -200, y: item.y }
        case 'right':
          return { x: window.innerWidth + 200, y: item.y }
        case 'center':
          return {
            x: containerRect.width / 2 - item.w / 2,
            y: containerRect.height / 2 - item.h / 2,
          }
        default:
          return { x: item.x, y: item.y + 100 }
      }
    }

    grid.items.forEach((item, index) => {
      const selector = `[data-key="${item.id}"]`
      const animationProps = {
        x: item.x,
        y: item.y,
        width: item.w,
        height: item.h,
      }

      if (!hasMounted.current) {
        const initialPos = getInitialPosition(item)
        gsap.fromTo(
          selector,
          {
            opacity: 0,
            x: initialPos.x,
            y: initialPos.y,
            width: item.w,
            height: item.h,
            ...(blurToFocus ? { filter: 'blur(10px)' } : {}),
          },
          {
            opacity: 1,
            ...animationProps,
            ...(blurToFocus ? { filter: 'blur(0px)' } : {}),
            duration: 0.8,
            ease: 'power3.out',
            delay: index * stagger,
          },
        )
      } else {
        gsap.to(selector, {
          ...animationProps,
          duration,
          ease,
          overwrite: 'auto',
        })
      }
    })

    hasMounted.current = true
    return () => {
      grid.items.forEach((item) => gsap.killTweensOf(`[data-key="${item.id}"]`))
    }
  }, [animateFrom, blurToFocus, containerRef, duration, ease, grid, imagesReady, stagger])

  function handleMouseEnter(event, item) {
    const selector = `[data-key="${item.id}"]`

    if (scaleOnHover) {
      gsap.to(selector, {
        scale: hoverScale,
        duration: 0.3,
        ease: 'power2.out',
      })
    }

    if (colorShiftOnHover) {
      const overlay = event.currentTarget.querySelector('.color-overlay')
      if (overlay) {
        gsap.to(overlay, { opacity: 0.3, duration: 0.3 })
      }
    }
  }

  function handleMouseLeave(event, item) {
    const selector = `[data-key="${item.id}"]`

    if (scaleOnHover) {
      gsap.to(selector, {
        scale: 1,
        duration: 0.3,
        ease: 'power2.out',
      })
    }

    if (colorShiftOnHover) {
      const overlay = event.currentTarget.querySelector('.color-overlay')
      if (overlay) {
        gsap.to(overlay, { opacity: 0, duration: 0.3 })
      }
    }
  }

  return (
    <div ref={containerRef} className="masonry-list" style={{ height: `${grid.height}px` }}>
      {grid.items.map((item) => (
        <div
          key={item.id}
          data-key={item.id}
          className="masonry-item-wrapper"
          onClick={() => onItemClick?.(item)}
          onMouseEnter={(event) => handleMouseEnter(event, item)}
          onMouseLeave={(event) => handleMouseLeave(event, item)}
        >
          <div className="masonry-item-image" style={{ backgroundImage: `url(${item.img})` }}>
            {colorShiftOnHover ? <div className="color-overlay" /> : null}
            <div className="masonry-item-overlay">
              <div>
                <h3>{item.title}</h3>
                <p>{item.photographer}</p>
              </div>
              <span>{item.label}</span>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}
