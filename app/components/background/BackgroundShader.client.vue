<script setup lang="ts">
/**
 * Animated background: a curved sheet of brushed metal, lit like a studio photo.
 *
 * The surface is a height field (broad diagonal folds, warped by slow noise) that keeps
 * changing shape. Each pixel is shaded from the surface normal: a cool key light from the
 * top right gives the metallic blue planes and white highlights, and the valleys fall off into
 * deep black. The pointer presses a soft bulge into the sheet, so the light bends around it.
 *
 * Readability: where UI sits straight on the background (the hero text and scroll cue, the
 * header along the top, the section rail on the right) the surface is gently pulled toward a calm tone, softly,
 * so it reads as lighting rather than an overlay. The hero zone fades out as you scroll past it.
 *
 * Colours come from CSS variables (--bg-*) and blend smoothly when the theme changes.
 * Fixed to the viewport (scrolling doesn't move it). Renders at half resolution (less on very
 * large screens, see MAX_PIXELS), at most 30 frames a second on phones and low-end machines
 * (the surface moves slowly; every frame also makes the browser redo the blur of each glass
 * panel above it, which is what made scrolling stutter), pauses while the tab is hidden, and draws a single still frame when the settings say so (reduced motion,
 * performance mode, or the animated background switched off). Emits `unavailable`
 * when WebGL can't run, so the parent can show a still fallback.
 */
const emit = defineEmits<{ unavailable: [] }>()
const canvas = ref<HTMLCanvasElement | null>(null)
const ready = ref(false)
// Shared with the intro loader (AppLoader), which waits for the surface before showing the page.
const backgroundReady = useState('background-ready', () => false)
watch(ready, (value) => value && (backgroundReady.value = true))
const colorMode = useColorMode()
const { animateBackground } = useSettings()

const RESOLUTION_SCALE = 0.5
// Upper bound on drawn pixels: a 4K screen at half scale would be 2M pixels a frame for a
// surface that is soft anyway (the browser stretches it).
const MAX_PIXELS = 600_000

/** Phones, tablets and machines with few cores: cap the surface at 30 fps. */
function lowPower() {
  const cores = navigator.hardwareConcurrency || 4
  return matchMedia('(pointer: coarse)').matches || cores <= 4
}

const VERTEX = /* glsl */ `
attribute vec2 aPosition;
void main() { gl_Position = vec4(aPosition, 0.0, 1.0); }
`

const FRAGMENT = /* glsl */ `
precision highp float;

uniform vec2 uResolution;
uniform float uTime;
uniform vec2 uPointer;       // pointer in surface space
uniform float uPress;        // 0..1, how strongly the pointer presses the sheet
uniform vec3 uBlack;
uniform vec3 uSteelDeep;
uniform vec3 uSteel;
uniform vec3 uWhite;
uniform float uExposure;
uniform vec3 uCalmColor;     // tone that busy areas are pulled toward behind UI
uniform float uCalm;         // strength of that pull
uniform float uHeroCalm;     // 1 at the top of the page, 0 once past the hero

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 3; i++) {
    v += a * noise(p);
    p = mat2(1.6, 1.2, -1.2, 1.6) * p;
    a *= 0.5;
  }
  return v;
}

// Height of the metal sheet. Folds run diagonally (top left to bottom right, like the
// reference), bend with slow noise and drift over time so the shape keeps changing.
float surface(vec2 p, float t) {
  float across = dot(p, vec2(0.52, 0.85));
  float along = dot(p, vec2(0.85, -0.52));

  float warp = fbm(vec2(along * 0.55 + t * 0.06, across * 0.45 - t * 0.04));
  across += (warp - 0.5) * 1.1 + sin(along * 1.2 + t * 0.17) * 0.14;

  float h = sin(across * 2.9 + t * 0.16) * 0.6;
  h += sin(across * 5.1 - t * 0.11 + along * 0.7) * 0.2;
  h += (warp - 0.5) * 0.45;

  // The pointer presses a soft bulge into the sheet.
  vec2 d = p - uPointer;
  h += uPress * 0.42 * exp(-dot(d, d) * 7.0);
  return h;
}

void main() {
  vec2 uv = gl_FragCoord.xy / uResolution;
  float aspect = uResolution.x / uResolution.y;
  vec2 p = vec2(uv.x * aspect, uv.y) * 1.15;
  float t = uTime;

  // Surface normal from the height field.
  float e = 0.006;
  float h = surface(p, t);
  float hx = surface(p + vec2(e, 0.0), t) - surface(p - vec2(e, 0.0), t);
  float hy = surface(p + vec2(0.0, e), t) - surface(p - vec2(0.0, e), t);
  vec3 n = normalize(vec3(-hx / (2.0 * e), -hy / (2.0 * e), 0.9));

  vec3 view = vec3(0.0, 0.0, 1.0);
  vec3 key = normalize(vec3(0.55, 0.7, 0.55)); // cool key light, top right

  // Diffuse, pushed toward deep shadow.
  float diffuse = clamp(dot(n, key) * 0.5 + 0.5, 0.0, 1.0);
  diffuse = pow(diffuse, 2.4);

  vec3 color = mix(uBlack, uSteelDeep, smoothstep(0.0, 0.22, diffuse));
  color = mix(color, uSteel, smoothstep(0.18, 0.62, diffuse));
  color = mix(color, uWhite, smoothstep(0.62, 1.0, diffuse) * 0.75);

  // Metallic specular sheen.
  float spec = pow(max(dot(n, normalize(key + view)), 0.0), 36.0);
  color += uWhite * spec * 0.4;

  // Valleys fall into black: this is what gives the sheet its depth.
  color *= mix(0.35, 1.0, smoothstep(-0.95, 0.35, h));

  // Soft vignette.
  color *= mix(0.78, 1.0, smoothstep(1.3, 0.3, distance(uv, vec2(0.55, 0.5))));
  color *= uExposure;

  // Calm zones behind UI. Only areas far from the calm tone are affected, so the dark band in
  // dark mode (or the bright planes in light mode) stay exactly as they are.
  vec2 c = (uv - vec2(0.5, 0.55)) / vec2(0.36, 0.38);
  float heroZone = exp(-dot(c, c) * 1.1) * uHeroCalm * 1.3;
  float tx = (uv.x - 0.5) / 0.42;
  float ry = (uv.y - 0.5) / 0.32;
  float topZone = smoothstep(0.8, 1.0, uv.y) * exp(-tx * tx);
  float railZone = smoothstep(0.88, 1.0, uv.x) * exp(-ry * ry);
  // Behind the scroll cue at the bottom centre of the hero.
  float cx = (uv.x - 0.5) / 0.14;
  float cueZone = smoothstep(0.3, 0.06, uv.y) * exp(-cx * cx) * uHeroCalm * 1.5;
  float zone = clamp(max(max(heroZone, cueZone), max(topZone, railZone)), 0.0, 1.0);

  float lum = dot(color, vec3(0.2126, 0.7152, 0.0722));
  float calmLum = dot(uCalmColor, vec3(0.2126, 0.7152, 0.0722));
  float busy = smoothstep(0.03, 0.4, abs(lum - calmLum));
  color = mix(color, uCalmColor, zone * uCalm * busy);

  gl_FragColor = vec4(color, 1.0);
}
`

type Rgb = [number, number, number]

interface Palette {
  black: Rgb
  steelDeep: Rgb
  steel: Rgb
  white: Rgb
  calmColor: Rgb
  exposure: number
  calm: number
}

const COLOR_KEYS = ['black', 'steelDeep', 'steel', 'white', 'calmColor'] as const

function hexToRgb(value: string): Rgb {
  let hex = value.trim().replace('#', '')
  if (hex.length === 3) hex = hex.split('').map((c) => c + c).join('')
  const n = Number.parseInt(hex, 16)
  if (Number.isNaN(n)) return [0, 0, 0]
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]
}

function readPalette(): Palette {
  const style = getComputedStyle(document.documentElement)
  const color = (name: string) => hexToRgb(style.getPropertyValue(name))
  const number = (name: string, fallback: number) => {
    const n = Number.parseFloat(style.getPropertyValue(name))
    return Number.isFinite(n) ? n : fallback
  }
  return {
    black: color('--bg-black'),
    steelDeep: color('--bg-steel-deep'),
    steel: color('--bg-steel'),
    white: color('--bg-white'),
    calmColor: color('--bg-calm-color'),
    exposure: number('--bg-exposure', 1),
    calm: number('--bg-calm', 0.5),
  }
}

function compile(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type)
  if (!shader) return null
  gl.shaderSource(shader, source)
  gl.compileShader(shader)
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    console.warn('[background] shader compile failed:', gl.getShaderInfoLog(shader))
    gl.deleteShader(shader)
    return null
  }
  return shader
}

let cleanup: (() => void) | undefined

/** Sets up WebGL on the canvas and starts the loop. Returns a teardown, or nothing if WebGL is unavailable. */
function start(el: HTMLCanvasElement): (() => void) | undefined {
  const gl = el.getContext('webgl', {
    alpha: false,
    antialias: false,
    depth: false,
    stencil: false,
    powerPreference: 'low-power',
  })
  if (!gl) return

  const vertex = compile(gl, gl.VERTEX_SHADER, VERTEX)
  const fragment = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT)
  const program = gl.createProgram()
  if (!vertex || !fragment || !program) return
  gl.attachShader(program, vertex)
  gl.attachShader(program, fragment)
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.warn('[background] shader link failed:', gl.getProgramInfoLog(program))
    return
  }
  gl.useProgram(program)

  // One triangle that covers the whole screen.
  const buffer = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  const position = gl.getAttribLocation(program, 'aPosition')
  gl.enableVertexAttribArray(position)
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0)

  const u = (name: string) => gl.getUniformLocation(program, name)
  const uniforms = {
    resolution: u('uResolution'),
    time: u('uTime'),
    pointer: u('uPointer'),
    press: u('uPress'),
    black: u('uBlack'),
    steelDeep: u('uSteelDeep'),
    steel: u('uSteel'),
    white: u('uWhite'),
    exposure: u('uExposure'),
    calmColor: u('uCalmColor'),
    calm: u('uCalm'),
    heroCalm: u('uHeroCalm'),
  }

  const still = () => !animateBackground.value
  const target = readPalette()
  const current: Palette = structuredClone(target)

  // Pointer in normalised screen space (0..1, y up), eased toward the real position.
  // `press` rises while the pointer moves and fades when it rests.
  const pointer = { x: 0.6, y: 0.5, tx: 0.6, ty: 0.5, press: 0, energy: 0 }

  let frame = 0
  // Minimum time between drawn frames (a little under 1/30 s, so a 60 Hz display draws every
  // other frame rather than skipping irregularly).
  const minFrameMs = lowPower() ? 1000 / 30 - 4 : 0
  let lastDrawn = 0
  let startedAt = performance.now()
  let pausedAt = 0
  let last = startedAt

  // Sized from the canvas box itself (the large viewport, see AppBackground), so a phone's
  // toolbar sliding in and out doesn't reallocate the drawing buffer while scrolling.
  // Returns whether the size changed (a resize clears the canvas, so it needs a redraw).
  const resize = () => {
    const width = el.clientWidth || window.innerWidth
    const height = el.clientHeight || window.innerHeight
    const scale = Math.min(RESOLUTION_SCALE, Math.sqrt(MAX_PIXELS / (width * height)))
    const w = Math.max(1, Math.round(width * scale))
    const h = Math.max(1, Math.round(height * scale))
    if (w === el.width && h === el.height) return false
    el.width = w
    el.height = h
    gl.viewport(0, 0, w, h)
    return true
  }

  const lerp = (a: number, b: number, k: number) => a + (b - a) * k
  const blend = (k: number) => {
    for (const key of COLOR_KEYS) {
      for (let i = 0; i < 3; i++) current[key][i] = lerp(current[key][i]!, target[key][i]!, k)
    }
    current.exposure = lerp(current.exposure, target.exposure, k)
    current.calm = lerp(current.calm, target.calm, k)
  }

  // 1 at the top of the page, easing to 0 as the hero scrolls away. The drawn value follows the
  // scroll position smoothly (see tick), so wheel steps don't show as steps.
  const heroCalmTarget = () => {
    const progress = window.scrollY / window.innerHeight
    return 1 - Math.min(Math.max((progress - 0.3) / 0.6, 0), 1)
  }
  let heroCalm = heroCalmTarget()

  const draw = (time: number) => {
    const aspect = el.width / el.height
    gl.uniform2f(uniforms.resolution, el.width, el.height)
    gl.uniform1f(uniforms.time, time)
    // Same space as `p` in the shader.
    gl.uniform2f(uniforms.pointer, pointer.x * aspect * 1.15, pointer.y * 1.15)
    gl.uniform1f(uniforms.press, pointer.press)
    for (const key of COLOR_KEYS) gl.uniform3fv(uniforms[key], current[key])
    gl.uniform1f(uniforms.exposure, current.exposure)
    gl.uniform1f(uniforms.calm, current.calm)
    gl.uniform1f(uniforms.heroCalm, heroCalm)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }

  const tick = (now: number) => {
    frame = 0
    if (minFrameMs && now - lastDrawn < minFrameMs) {
      if (!still() && !document.hidden) frame = requestAnimationFrame(tick)
      return
    }
    lastDrawn = now
    const dt = Math.min(Math.max(now - last, 0) / 1000, 0.1)
    last = now

    pointer.x = lerp(pointer.x, pointer.tx, 1 - Math.exp(-dt * 6))
    pointer.y = lerp(pointer.y, pointer.ty, 1 - Math.exp(-dt * 6))
    pointer.energy *= Math.exp(-dt * 1.2)
    pointer.press = lerp(pointer.press, 0.35 + Math.min(pointer.energy, 1) * 0.65, 1 - Math.exp(-dt * 4))

    blend(1 - Math.exp(-dt * 4))
    heroCalm = lerp(heroCalm, heroCalmTarget(), 1 - Math.exp(-dt * 5))
    draw((now - startedAt) / 1000)
    if (!ready.value) ready.value = true
    if (!still() && !document.hidden) frame = requestAnimationFrame(tick)
  }

  const drawStill = () => {
    blend(1)
    heroCalm = heroCalmTarget()
    pointer.press = 0
    draw(14)
    ready.value = true
  }

  const run = () => {
    cancelAnimationFrame(frame)
    frame = 0
    last = performance.now()
    if (still()) drawStill()
    else frame = requestAnimationFrame(tick)
  }

  const onPointer = (e: PointerEvent) => {
    const x = e.clientX / window.innerWidth
    const y = 1 - e.clientY / window.innerHeight
    pointer.energy += Math.hypot(x - pointer.tx, y - pointer.ty) * 6
    pointer.tx = x
    pointer.ty = y
  }
  const onResize = () => {
    if (!resize()) return
    // The resize cleared the canvas: draw now rather than wait for the next tick.
    if (still()) drawStill()
    else draw((performance.now() - startedAt) / 1000)
  }
  const resizeObserver = new ResizeObserver(onResize)
  // A still surface still follows the scroll (the hero calm zone): redraw once per frame at most.
  let scrollFrame = 0
  const onScroll = () => {
    if (!still() || scrollFrame) return
    scrollFrame = requestAnimationFrame(() => {
      scrollFrame = 0
      if (still()) drawStill()
    })
  }
  const onVisibility = () => {
    if (document.hidden) {
      pausedAt = performance.now()
      cancelAnimationFrame(frame)
      frame = 0
    } else {
      if (pausedAt) startedAt += performance.now() - pausedAt
      pausedAt = 0
      run()
    }
  }

  const stopThemeWatch = watch(
    () => colorMode.value,
    async () => {
      await nextTick()
      requestAnimationFrame(() => {
        Object.assign(target, readPalette())
        if (still()) drawStill()
      })
    },
  )

  resize()
  run()
  resizeObserver.observe(el)
  window.addEventListener('pointermove', onPointer, { passive: true })
  window.addEventListener('scroll', onScroll, { passive: true })
  document.addEventListener('visibilitychange', onVisibility)
  const stopSettingsWatch = watch(animateBackground, run)

  // The GPU can drop the context (driver reset, memory pressure). Stop, then rebuild once it's back.
  const onContextLost = (e: Event) => {
    e.preventDefault()
    cancelAnimationFrame(frame)
    frame = 0
  }
  const onContextRestored = () => {
    teardown(false)
    cleanup = start(el)
    if (!cleanup) emit('unavailable')
  }
  el.addEventListener('webglcontextlost', onContextLost)
  el.addEventListener('webglcontextrestored', onContextRestored)

  const teardown = (releaseContext = true) => {
    cancelAnimationFrame(frame)
    cancelAnimationFrame(scrollFrame)
    stopThemeWatch()
    resizeObserver.disconnect()
    window.removeEventListener('pointermove', onPointer)
    window.removeEventListener('scroll', onScroll)
    document.removeEventListener('visibilitychange', onVisibility)
    stopSettingsWatch()
    el.removeEventListener('webglcontextlost', onContextLost)
    el.removeEventListener('webglcontextrestored', onContextRestored)
    if (releaseContext) gl.getExtension('WEBGL_lose_context')?.loseContext()
  }
  return teardown
}

// Client-only components can run onMounted before their template is in the DOM, so wait for
// the canvas element itself instead of reading the ref once. Setting up WebGL (context, shader
// compile) takes a moment, so it waits for the browser to be idle: the page becomes
// interactive first, and the surface fades in right after over the calm base.
let cancelStart: (() => void) | undefined
const stopCanvasWatch = watch(
  canvas,
  (el) => {
    if (!el || cleanup || cancelStart) return
    const begin = () => {
      cancelStart = undefined
      cleanup = start(el)
      if (!cleanup) emit('unavailable')
    }
    if ('requestIdleCallback' in window) {
      const handle = requestIdleCallback(begin, { timeout: 1000 })
      cancelStart = () => cancelIdleCallback(handle)
    } else {
      const handle = setTimeout(begin, 100)
      cancelStart = () => clearTimeout(handle)
    }
  },
  { flush: 'post', immediate: true },
)

onBeforeUnmount(() => {
  stopCanvasWatch()
  cancelStart?.()
  cleanup?.()
  cleanup = undefined
})
</script>

<template>
  <canvas ref="canvas" class="shader" :class="{ 'is-ready': ready }" />
</template>

<style scoped>
.shader {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  opacity: 0;
  transition: opacity 1.4s var(--ease-out);
}

.shader.is-ready {
  opacity: 1;
}
</style>
