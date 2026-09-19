// Design themes for the public /t/[slug] view. Each one is its own layout language —
// fonts, page art, table shape, fixture cards — not just an accent colour.
// The styles live in app/tournament-themes.css under [data-tk-theme]; this file is
// the metadata the picker renders. Keep the ids in sync with the DB constraint
// `tournaments_theme_check` (see supabase/tournament_themes.sql).
//
// The ids predate the current designs, so they don't all match their labels.
export const TOURNAMENT_THEMES = {
  classic: {
    label: 'Broadcast',
    tagline: 'TV league table',
    description: 'Navy-to-magenta gradient, big position numbers and a single wide white table. Feels like a league broadcast graphic.',
  },
  midnight: {
    label: 'Arena',
    tagline: 'Esports leaderboard',
    description: 'Dark teal, condensed uppercase type and solid-filled rows for teams that qualify. Built for gaming and big screens.',
  },
  editorial: {
    label: 'Noir',
    tagline: 'Black and white results',
    description: 'Pure monochrome with a light burst, extra-wide lettering and boxed scores inside outlined frames.',
  },
  volt: {
    label: 'Volt',
    tagline: 'Matchday poster',
    description: 'Black and electric lime with hexagon crests and angled match cards. Loud, sporty and made for fixtures.',
  },
  playful: {
    label: 'Rally',
    tagline: 'Bold and warm',
    description: 'Navy, orange and cream with pill-shaped fixture bars and chunky rounded type. Friendly for clubs, schools and juniors.',
  },
} as const

export type TournamentThemeId = keyof typeof TOURNAMENT_THEMES
export const DEFAULT_TOURNAMENT_THEME: TournamentThemeId = 'classic'
export const TOURNAMENT_THEME_IDS = Object.keys(TOURNAMENT_THEMES) as TournamentThemeId[]

export function resolveThemeId(id: string | null | undefined): TournamentThemeId {
  return id && id in TOURNAMENT_THEMES ? (id as TournamentThemeId) : DEFAULT_TOURNAMENT_THEME
}
