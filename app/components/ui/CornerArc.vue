<script setup lang="ts">
/**
 * One corner detail: an extra border a few px inside a card's rounded corner, concentric with
 * it, fading out along both edges. It is drawn as polished metal: a light glint that slowly
 * glides along the curve, with the background's own film grain on it, so it looks cut from
 * the same material. Place it inside a positioned card with radius --radius-lg.
 */
withDefaults(defineProps<{ corner?: 'tl' | 'tr' | 'bl' | 'br'; inset?: string }>(), {
  corner: 'tr',
  inset: '6px',
})
</script>

<template>
  <i class="arc" :class="`arc--${corner}`" :style="{ '--inset': inset }" aria-hidden="true">
    <i class="arc__spot" />
    <i class="arc__glow"><i class="arc__ring" /></i>
  </i>
</template>

<style scoped>
/* Where the glint sits on the curve: 0deg is the start of the arc, 90deg its end. */
@property --shine-a {
  syntax: '<angle>';
  inherits: true;
  initial-value: 45deg;
}

/* The box sits in the corner; a radial fade from the corner thins the line out along both
   edges (and hides the box's two far sides). */
.arc {
  --r: calc(var(--radius-lg) - var(--inset));
  --size: calc(var(--r) + 3.5rem);
  /* No room outside the line: the glow stays on its inner side (kept as a knob, in case it
     should ever spread past the line). */
  --bleed: 0px;
  --stroke: 2px;
  --base: color-mix(in srgb, var(--accent) 75%, transparent);
  --tint: color-mix(in srgb, var(--accent) 60%, var(--trace-hi));
  --hi: var(--trace-hi);
  --glow: color-mix(in srgb, var(--accent) 85%, transparent);
  --spot: color-mix(in srgb, var(--trace-hi) 22%, transparent);
  position: absolute;
  z-index: 1;
  width: calc(var(--size) + 2 * var(--bleed));
  height: calc(var(--size) + 2 * var(--bleed));
  pointer-events: none;
  /* Clipped to the line's outer edge, curve included: the glow shines only inwards and never
     spills past the line towards the card's border. */
  --R: calc(var(--r) + var(--bleed));
  overflow: hidden;
  border-radius: var(--radii-outer);
  -webkit-mask-image: radial-gradient(var(--size) circle at var(--at), #000 20%, transparent 100%);
  mask-image: radial-gradient(var(--size) circle at var(--at), #000 20%, transparent 100%);
  animation: arc-glide 7s ease-in-out infinite alternate;
}

/* Where the glint is, as a point (from the curve's centre, at the glint's angle). */
.arc {
  --gx: calc(var(--cx) + var(--r) * sin(var(--from) + var(--shine-a)));
  --gy: calc(var(--cy) - var(--r) * cos(var(--from) + var(--shine-a)));
}

/* The spot and the line keep the original box, inside the bleed. */
.arc__spot,
.arc__glow {
  position: absolute;
  inset: var(--bleed);
}

/* A soft spot of light on the glass around the glint, following it along the curve. */
.arc__spot {
  background: radial-gradient(3rem circle at var(--gx) var(--gy), var(--spot), transparent 70%);
}

/* The glow sits on a wrapper: on the ring itself, the ring's own mask would cut it off
   (a mask applies after the filter). Layers: a hot core, a halo, and a wide bloom. */
.arc__glow {
  filter: drop-shadow(0 0 1px var(--hi)) drop-shadow(0 0 4px var(--tint)) drop-shadow(0 0 12px var(--glow));
}

/* The line: a ring cut out of a metal fill (grain over a glint centred on the curve). */
.arc__ring {
  position: absolute;
  inset: 0;
  padding: var(--stroke);
  border-radius: var(--radii);
  background:
    var(--noise-tile) 0 0 / 160px 160px,
    conic-gradient(
      from var(--from) at var(--center),
      var(--base) calc(var(--shine-a) - 80deg),
      var(--tint) calc(var(--shine-a) - 28deg),
      var(--hi) calc(var(--shine-a) - 5deg) calc(var(--shine-a) + 5deg),
      var(--tint) calc(var(--shine-a) + 28deg),
      var(--base) calc(var(--shine-a) + 80deg)
    );
  background-blend-mode: overlay, normal;
  -webkit-mask:
    linear-gradient(#000 0 0) content-box,
    linear-gradient(#000 0 0);
  -webkit-mask-composite: xor;
  mask-composite: exclude;
  /* The grain shimmers like the background's, jumping a few frames a second. */
  animation: arc-grain 1.1s steps(1) infinite;
}

/* Performance mode stills the background's grain, so this one too. */
html.perf .arc__ring {
  animation: none;
}

/* On the light theme the glint is white, as on polished metal in daylight. */
html.light .arc {
  --base: color-mix(in srgb, var(--accent) 70%, transparent);
  --tint: color-mix(in srgb, var(--accent) 35%, #fff);
  --hi: #fff;
  --glow: rgb(255 255 255 / 0.95);
  --spot: rgb(255 255 255 / 0.45);
}

/* --at: the card corner. --center: the centre of the curve. --from: the direction (from that
   centre) where the curve starts, so 0..90deg sweeps the arc. --radii: only that corner round. */
.arc--tr {
  top: calc(var(--inset) - var(--bleed));
  right: calc(var(--inset) - var(--bleed));
  --at: 100% 0;
  --cx: calc(100% - var(--r));
  --cy: var(--r);
  --center: var(--cx) var(--cy);
  --from: 0deg;
  --radii: 0 var(--r) 0 0;
  --radii-outer: 0 var(--R) 0 0;
}

.arc--br {
  bottom: calc(var(--inset) - var(--bleed));
  right: calc(var(--inset) - var(--bleed));
  --at: 100% 100%;
  --cx: calc(100% - var(--r));
  --cy: calc(100% - var(--r));
  --center: var(--cx) var(--cy);
  --from: 90deg;
  --radii: 0 0 var(--r) 0;
  --radii-outer: 0 0 var(--R) 0;
}

.arc--bl {
  bottom: calc(var(--inset) - var(--bleed));
  left: calc(var(--inset) - var(--bleed));
  --at: 0 100%;
  --cx: var(--r);
  --cy: calc(100% - var(--r));
  --center: var(--cx) var(--cy);
  --from: 180deg;
  --radii: 0 0 0 var(--r);
  --radii-outer: 0 0 0 var(--R);
}

.arc--tl {
  top: calc(var(--inset) - var(--bleed));
  left: calc(var(--inset) - var(--bleed));
  --at: 0 0;
  --cx: var(--r);
  --cy: var(--r);
  --center: var(--cx) var(--cy);
  --from: 270deg;
  --radii: var(--r) 0 0 0;
  --radii-outer: var(--R) 0 0 0;
}

@keyframes arc-glide {
  from {
    --shine-a: 20deg;
  }
  to {
    --shine-a: 70deg;
  }
}

@keyframes arc-grain {
  0%,
  100% {
    background-position: 0 0, 0 0;
  }
  25% {
    background-position: -37px 21px, 0 0;
  }
  50% {
    background-position: 53px -44px, 0 0;
  }
  75% {
    background-position: -18px -66px, 0 0;
  }
}
</style>
