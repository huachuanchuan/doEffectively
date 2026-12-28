// Windows nativeImage bitmaps use BGRA. Group similar hues before averaging
// so a blue sky and a warm foreground don't cancel each other out.
export function wallpaperColor(pixels: Uint8Array): string | null {
  const bins = Array.from({ length: 13 }, () => ({ weight: 0, r: 0, g: 0, b: 0 }))
  for (let i = 0; i + 3 < pixels.length; i += 4) {
    if (pixels[i + 3] < 220) continue
    const b = pixels[i], g = pixels[i + 1], r = pixels[i + 2]
    const high = Math.max(r, g, b)
    const range = high - Math.min(r, g, b)
    let bin = bins[12]
    if (range >= 16) {
      const hue = high === r ? (g - b) / range : high === g ? 2 + (b - r) / range : 4 + (r - g) / range
      bin = bins[(Math.round(hue * 2) + 12) % 12]
    }
    const weight = range + 8
    bin.weight += weight
    bin.r += r * weight
    bin.g += g * weight
    bin.b += b * weight
  }
  const best = bins.reduce((a, b) => a.weight >= b.weight ? a : b)
  if (!best.weight) return null
  return '#' + [best.r, best.g, best.b].map(c => Math.round(c / best.weight).toString(16).padStart(2, '0')).join('')
}
