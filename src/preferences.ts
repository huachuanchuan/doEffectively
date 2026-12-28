export const DEFAULT_PREFERENCES: AppearancePreferences = {
  theme: 'light',
  opacity: 86,
  adaptToDisplay: true,
  followWallpaper: true,
  liveRefraction: false,
  fontFamily: 'system',
  fontSize: 14,
  accentColor: '#3866dc',
  textColor: '#192a45',
  glassTint: '#ffffff',
  motto: '把今天的行动，放进长期的节奏里',
}

export function sanitizePreferences(value: unknown): AppearancePreferences {
  if (!value || typeof value !== 'object') return { ...DEFAULT_PREFERENCES }
  const prefs = value as Partial<AppearancePreferences>
  const color = (v: unknown, fallback: string) =>
    typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v) ? v.toLowerCase() : fallback
  const clamp = (v: unknown, min: number, max: number, fallback: number) =>
    typeof v === 'number' && Number.isFinite(v) ? Math.max(min, Math.min(max, Math.round(v))) : fallback
  return {
    theme: prefs.theme === 'dark' ? 'dark' : 'light',
    opacity: clamp(prefs.opacity, 45, 100, DEFAULT_PREFERENCES.opacity),
    adaptToDisplay: prefs.adaptToDisplay !== false,
    followWallpaper: prefs.followWallpaper !== false,
    liveRefraction: prefs.liveRefraction === true,
    fontFamily: prefs.fontFamily && ['system', 'rounded', 'serif', 'mono'].includes(prefs.fontFamily)
      ? prefs.fontFamily : DEFAULT_PREFERENCES.fontFamily,
    fontSize: clamp(prefs.fontSize, 12, 18, DEFAULT_PREFERENCES.fontSize),
    accentColor: color(prefs.accentColor, DEFAULT_PREFERENCES.accentColor),
    textColor: color(prefs.textColor, DEFAULT_PREFERENCES.textColor),
    glassTint: color(prefs.glassTint, DEFAULT_PREFERENCES.glassTint),
    motto: (typeof prefs.motto === 'string' && prefs.motto.trim().slice(0, 120)) || DEFAULT_PREFERENCES.motto,
  }
}
