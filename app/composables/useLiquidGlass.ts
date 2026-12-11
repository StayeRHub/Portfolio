/**
 * Liquid glass refraction for one element (Chromium only; other browsers keep the frosted blur).
 *
 * Real glass bends light at its rounded rim: near the edge you see the background magnified and
 * pulled toward the border, while the middle stays flat. This builds a displacement map for the
 * element's exact size and corner radius, wraps it in an SVG filter, and hands the filter to the
 * glass layer through `--glass-refract` (used by `.glass::after` in main.css).
 *
 * The map is rebuilt when the element changes size. It is built at half resolution (it is a smooth
 * field, the filter stretches it), encoded off the main thread (toBlob), and the first one waits
 * for an idle moment, so none of this delays the page becoming interactive.
 */
interface LiquidGlassOptions {
  /** Width of the curved rim, in px. Capped at 40% of the shorter side. */
  bezel?: number
  /** Strongest pull at the very edge, in px. */
  depth?: number
}

const SVG_NS = 'http://www.w3.org/2000/svg'
const MAP_SCALE = 0.5
let host: SVGSVGElement | null = null
let counter = 0

function filterHost() {
  if (host?.isConnected) return host
  host = document.createElementNS(SVG_NS, 'svg')
  host.setAttribute('width', '0')
  host.setAttribute('height', '0')
  host.setAttribute('aria-hidden', 'true')
  host.style.position = 'absolute'
  host.style.pointerEvents = 'none'
  document.body.append(host)
  return host
}

/**
 * Displacement map of a rounded rectangle. Red and green hold the x and y pull (128 = none).
 * Inside the rim, each pixel samples the backdrop further in, along the inward normal: the
 * pull grows toward the edge like the slope of a convex lens, which magnifies what's behind.
 */
function buildMap(width: number, height: number, radius: number, bezel: number): Promise<Blob | null> {
  const mapWidth = Math.max(2, Math.ceil(width * MAP_SCALE))
  const mapHeight = Math.max(2, Math.ceil(height * MAP_SCALE))
  const canvas = document.createElement('canvas')
  canvas.width = mapWidth
  canvas.height = mapHeight
  // A CPU canvas: one pixel write and one encode, no GPU upload.
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  if (!ctx) return Promise.resolve(null)
  const image = ctx.createImageData(mapWidth, mapHeight)
  const data = image.data
  const hx = width / 2
  const hy = height / 2
  const r = Math.min(radius, hx, hy)

  // Each map pixel is sampled at its centre, in CSS pixels.
  for (let y = 0; y < mapHeight; y++) {
    for (let x = 0; x < mapWidth; x++) {
      const px = (x + 0.5) / MAP_SCALE - hx
      const py = (y + 0.5) / MAP_SCALE - hy
      const qx = Math.abs(px) - (hx - r)
      const qy = Math.abs(py) - (hy - r)
      let dist: number
      let nx = 0
      let ny = 0
      if (qx > 0 && qy > 0) {
        // Corner: distance to the arc, normal pointing out from the corner centre.
        const len = Math.hypot(qx, qy)
        dist = r - len
        nx = (qx / len) * Math.sign(px)
        ny = (qy / len) * Math.sign(py)
      } else if (qx > qy) {
        dist = hx - Math.abs(px)
        nx = Math.sign(px)
      } else {
        dist = hy - Math.abs(py)
        ny = Math.sign(py)
      }
      const t = Math.min(Math.max(1 - dist / bezel, 0), 1) // 0 inside, 1 at the edge
      const pull = t * t * (3 - 2 * t) // smooth across the whole rim: a visible magnified band
      const i = (y * mapWidth + x) * 4
      data[i] = 128 - nx * pull * 127
      data[i + 1] = 128 - ny * pull * 127
      data[i + 2] = 128
      data[i + 3] = 255
    }
  }
  ctx.putImageData(image, 0, 0)
  return new Promise((resolve) => canvas.toBlob(resolve, 'image/png'))
}

/** Runs `fn` when the browser is idle (or after `timeout` ms at the latest). */
function whenIdle(fn: () => void, timeout: number) {
  if ('requestIdleCallback' in window) {
    const handle = requestIdleCallback(fn, { timeout })
    return () => cancelIdleCallback(handle)
  }
  const handle = setTimeout(fn, 200)
  return () => clearTimeout(handle)
}

export function useLiquidGlass(target: Ref<HTMLElement | null>, options: LiquidGlassOptions = {}) {
  if (import.meta.server) return

  const id = `liquid-glass-${++counter}`
  let filter: SVGFilterElement | null = null
  let feImage: SVGFEImageElement | null = null
  let displace: SVGFEDisplacementMapElement | null = null
  let observer: ResizeObserver | null = null
  let cancelScheduled: (() => void) | null = null
  let lastKey = ''
  let mapUrl = ''

  const ensureFilter = () => {
    if (filter) return
    filter = document.createElementNS(SVG_NS, 'filter')
    filter.id = id
    filter.setAttribute('color-interpolation-filters', 'sRGB')
    filter.setAttribute('filterUnits', 'userSpaceOnUse')
    feImage = document.createElementNS(SVG_NS, 'feImage')
    feImage.setAttribute('x', '0')
    feImage.setAttribute('y', '0')
    feImage.setAttribute('preserveAspectRatio', 'none')
    feImage.setAttribute('result', 'map')
    displace = document.createElementNS(SVG_NS, 'feDisplacementMap')
    displace.setAttribute('in', 'SourceGraphic')
    displace.setAttribute('in2', 'map')
    displace.setAttribute('xChannelSelector', 'R')
    displace.setAttribute('yChannelSelector', 'G')
    filter.append(feImage, displace)
    filterHost().append(filter)
  }

  const update = async (el: HTMLElement) => {
    cancelScheduled = null
    const width = Math.round(el.offsetWidth)
    const height = Math.round(el.offsetHeight)
    if (width < 4 || height < 4) return
    const radius = Number.parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0
    const bezel = Math.max(4, Math.min(options.bezel ?? 18, Math.min(width, height) * 0.4))
    const depth = options.depth ?? bezel * 1.2
    const key = `${width}x${height}:${radius}:${bezel}:${depth}`
    if (key === lastKey) return
    lastKey = key

    const blob = await buildMap(width, height, radius, bezel)
    // Skip if the element changed size again (or went away) while the map was encoding.
    if (!blob || key !== lastKey || !el.isConnected) return
    if (mapUrl) URL.revokeObjectURL(mapUrl)
    mapUrl = URL.createObjectURL(blob)
    ensureFilter()
    for (const node of [filter!, feImage!]) {
      node.setAttribute('x', '0')
      node.setAttribute('y', '0')
      node.setAttribute('width', String(width))
      node.setAttribute('height', String(height))
    }
    feImage!.setAttribute('href', mapUrl)
    // feDisplacementMap moves by scale × (value − 0.5), so the full pull is depth at value 0 or 1.
    displace!.setAttribute('scale', String(depth * 2))
    el.style.setProperty('--glass-refract', `url(#${id})`)
  }

  const stop = () => {
    cancelScheduled?.()
    cancelScheduled = null
    observer?.disconnect()
    observer = null
  }

  watch(
    target,
    (el, previous) => {
      stop()
      previous?.style.removeProperty('--glass-refract')
      lastKey = ''
      if (!el || !document.documentElement.classList.contains('can-refract')) return
      // First map when the browser is idle; after that, once a resize has settled (the header
      // animates its width, and only the final size matters).
      let first = true
      observer = new ResizeObserver(() => {
        cancelScheduled?.()
        if (first) {
          first = false
          cancelScheduled = whenIdle(() => update(el), 800)
        } else {
          const handle = setTimeout(() => update(el), 120)
          cancelScheduled = () => clearTimeout(handle)
        }
      })
      observer.observe(el)
    },
    { flush: 'post', immediate: true },
  )

  onScopeDispose(() => {
    stop()
    filter?.remove()
    filter = null
    if (mapUrl) URL.revokeObjectURL(mapUrl)
  })
}
