/**
 * Glass refraction uses an SVG filter inside `backdrop-filter`, which only Chromium renders.
 * Other browsers keep the plain blur. Touch devices skip it too: the header stays on screen while
 * scrolling, and redrawing the displacement filter every frame made scrolling stutter on phones.
 */
export default defineNuxtPlugin(() => {
  const brands = (navigator as Navigator & { userAgentData?: { brands?: { brand: string }[] } }).userAgentData?.brands
  const isChromium = brands?.some((b) => /Chromium/i.test(b.brand)) ?? false
  const finePointer = window.matchMedia('(pointer: fine)').matches
  if (isChromium && finePointer) document.documentElement.classList.add('can-refract')
})
