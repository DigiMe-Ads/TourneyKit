'use client'

import type { TournamentThemeId } from '@/lib/tournament-themes'
import { GroupStandings } from './live-tournament-view'
import { FixtureCard } from './public-fixtures'

const TEAMS = ['Rovers', 'City', 'United']
const SAMPLE_GROUP = {
  id: 'preview',
  name: 'Group A',
  group_teams: TEAMS.map((name, i) => ({
    id: name,
    teams: { name },
    played: 3,
    won: 3 - i,
    drawn: 0,
    lost: i,
    goal_difference: 4 - i * 3,
    points: (3 - i) * 3,
  })),
}
const SAMPLE_MATCH = {
  id: 'preview',
  status: 'completed',
  home_team_id: 'Rovers',
  away_team_id: 'City',
  home_score: 2,
  away_score: 1,
  scheduled_at: '2026-06-11T13:00:00',
}
const EMPTY_QUALS = new Map()

/**
 * Miniature of the public tournament page, rendered with the real public markup
 * in the theme being previewed and scaled down with CSS zoom.
 */
export function ThemePreview({ themeId }: { themeId: TournamentThemeId }) {
  return (
    <div className="tk-preview-frame pointer-events-none select-none" aria-hidden="true">
      <div data-tk-theme={themeId} className="tk tk-mini">
        <div className="tk-art" />
        <div className="tk-shell">
          <header className="tk-hero">
            <h1 className="tk-title" data-text="Spring Cup"><span>Spring Cup</span></h1>
          </header>
          <GroupStandings group={SAMPLE_GROUP} qualMap={EMPTY_QUALS} />
          <div className="tk-fx-list">
            <FixtureCard match={SAMPLE_MATCH} teamName={id => id} />
          </div>
        </div>
      </div>
    </div>
  )
}
