/**
 * Glass refraction uses an SVG filter inside `backdrop-filter`, which only Chromium renders.
 * Other browsers keep the plain blur.
 */
export default defineNuxtPlugin(() => {
  const brands = (navigator as Navigator & { userAgentData?: { brands?: { brand: string }[] } }).userAgentData?.brands
  const isChromium = brands?.some((b) => /Chromium/i.test(b.brand)) ?? false
  if (isChromium) document.documentElement.classList.add('can-refract')
})
