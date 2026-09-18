// Preset color themes for the public shareable tournament view.
// Keep in sync with the `tournaments_theme_check` DB constraint.
export const TOURNAMENT_THEMES = {
  emerald: {
    label: 'Emerald',
    swatch: '#10b981',
    text: 'text-emerald-600',
    textStrong: 'text-emerald-700',
    bg: 'bg-emerald-600',
    bgHover: 'hover:bg-emerald-700',
    light: 'bg-emerald-50',
    border: 'border-emerald-400',
    badge: 'bg-emerald-100 text-emerald-700',
    ring: 'focus:ring-emerald-500',
    dot: 'bg-emerald-500',
    dotPing: 'bg-emerald-400',
  },
  ocean: {
    label: 'Ocean',
    swatch: '#2563eb',
    text: 'text-blue-600',
    textStrong: 'text-blue-700',
    bg: 'bg-blue-600',
    bgHover: 'hover:bg-blue-700',
    light: 'bg-blue-50',
    border: 'border-blue-400',
    badge: 'bg-blue-100 text-blue-700',
    ring: 'focus:ring-blue-500',
    dot: 'bg-blue-500',
    dotPing: 'bg-blue-400',
  },
  sunset: {
    label: 'Sunset',
    swatch: '#f97316',
    text: 'text-orange-600',
    textStrong: 'text-orange-700',
    bg: 'bg-orange-600',
    bgHover: 'hover:bg-orange-700',
    light: 'bg-orange-50',
    border: 'border-orange-400',
    badge: 'bg-orange-100 text-orange-700',
    ring: 'focus:ring-orange-500',
    dot: 'bg-orange-500',
    dotPing: 'bg-orange-400',
  },
  violet: {
    label: 'Violet',
    swatch: '#7c3aed',
    text: 'text-violet-600',
    textStrong: 'text-violet-700',
    bg: 'bg-violet-600',
    bgHover: 'hover:bg-violet-700',
    light: 'bg-violet-50',
    border: 'border-violet-400',
    badge: 'bg-violet-100 text-violet-700',
    ring: 'focus:ring-violet-500',
    dot: 'bg-violet-500',
    dotPing: 'bg-violet-400',
  },
} as const

export type TournamentThemeId = keyof typeof TOURNAMENT_THEMES
export const DEFAULT_TOURNAMENT_THEME: TournamentThemeId = 'emerald'

export function getTournamentTheme(id: string | null | undefined) {
  return TOURNAMENT_THEMES[(id ?? '') as TournamentThemeId] ?? TOURNAMENT_THEMES[DEFAULT_TOURNAMENT_THEME]
}
