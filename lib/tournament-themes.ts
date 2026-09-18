// Design themes for the public /t/[slug] view. Each one changes fonts, page
// background, card styling, corner radius and accent — not just an accent colour.
// The visual tokens live in globals.css under [data-tk-theme]; this file is the
// metadata the picker renders. Keep the ids in sync with the DB constraint
// `tournaments_theme_check`.
export const TOURNAMENT_THEMES = {
  classic: {
    label: 'Classic',
    tagline: 'Clean and professional',
    description: 'Crisp white cards and a confident green accent. Safe for clubs, workplaces and sponsors.',
  },
  playful: {
    label: 'Playful',
    tagline: 'Bright and kid-friendly',
    description: 'Big rounded corners, a warm background and rounded lettering. Built for school and junior events.',
  },
  midnight: {
    label: 'Midnight',
    tagline: 'Dark and serious',
    description: 'High-contrast scoreboard look with sharp edges and uppercase headings. Great on big screens.',
  },
  editorial: {
    label: 'Editorial',
    tagline: 'Formal and prestigious',
    description: 'Ivory paper, serif headlines and a deep claret accent. Suits finals, cups and invitationals.',
  },
} as const

export type TournamentThemeId = keyof typeof TOURNAMENT_THEMES
export const DEFAULT_TOURNAMENT_THEME: TournamentThemeId = 'classic'
export const TOURNAMENT_THEME_IDS = Object.keys(TOURNAMENT_THEMES) as TournamentThemeId[]

export function resolveThemeId(id: string | null | undefined): TournamentThemeId {
  return id && id in TOURNAMENT_THEMES ? (id as TournamentThemeId) : DEFAULT_TOURNAMENT_THEME
}
