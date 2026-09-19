'use client'

import { useState } from 'react'
import { MapPin, Clock } from 'lucide-react'
import { byKickoff } from '@/lib/utils'
import { Crest } from './crest'

interface Props {
  groups: any[]
  matches: any[]
}

/** Kickoff split into the pieces the themes lay out separately (big date, weekday, time). */
function kickoffParts(iso?: string | null) {
  if (!iso) return null
  const d = new Date(iso)
  return {
    day: d.toLocaleDateString('en-GB', { day: 'numeric' }),
    month: d.toLocaleDateString('en-GB', { month: 'short' }),
    weekday: d.toLocaleDateString('en-GB', { weekday: 'short' }),
    time: d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }),
  }
}

export function FixtureCard({ match, teamName, groupLabel }: {
  match: any
  teamName: (id: string | null) => string | null
  groupLabel?: string
}) {
  const kickoff = kickoffParts(match.scheduled_at)
  const done = match.status === 'completed'
  const home = teamName(match.home_team_id)
  const away = teamName(match.away_team_id)
  const homeWon = done && match.home_score > match.away_score
  const awayWon = done && match.away_score > match.home_score

  return (
    <article className="tk-fx" data-status={done ? 'completed' : 'scheduled'}>
      <div className="tk-fx-when">
        {kickoff ? (
          <>
            <span className="tk-fx-day">{kickoff.day}<span className="tk-fx-month">{kickoff.month}</span></span>
            <span className="tk-fx-weekday">{kickoff.weekday}</span>
            <span className="tk-fx-time">{kickoff.time}</span>
          </>
        ) : (
          <span className="tk-fx-tbc">TBC</span>
        )}
      </div>

      <div className="tk-fx-side tk-fx-home" data-won={homeWon || undefined}>
        <Crest name={home} />
        <span className="tk-fx-name">{home ?? 'TBD'}</span>
      </div>

      <div className="tk-fx-mid">
        {done ? (
          <>
            <span className="tk-fx-score" data-won={homeWon || undefined}>{match.home_score}</span>
            <span className="tk-fx-sep" aria-hidden="true" />
            <span className="tk-fx-score" data-won={awayWon || undefined}>{match.away_score}</span>
          </>
        ) : (
          <span className="tk-fx-vs">{kickoff ? kickoff.time : 'vs'}</span>
        )}
        {done && <span className="tk-fx-ft">FT</span>}
      </div>

      <div className="tk-fx-side tk-fx-away" data-won={awayWon || undefined}>
        <span className="tk-fx-name">{away ?? 'TBD'}</span>
        <Crest name={away} />
      </div>

      {(groupLabel || match.venue) && (
        <div className="tk-fx-info">
          {groupLabel && <span className="tk-fx-tag">{groupLabel}</span>}
          {match.venue && <span className="tk-fx-venue"><MapPin size={11} /> {match.venue}</span>}
        </div>
      )}
    </article>
  )
}

export function PublicFixtures({ groups, matches }: Props) {
  const [sortByTime, setSortByTime] = useState(false)
  const groupMatches = matches.filter((m: any) => m.group_id)

  function teamName(id: string | null) {
    if (!id) return null
    for (const g of groups) {
      const gt = g.group_teams?.find((t: any) => t.team_id === id)
      if (gt) return gt.teams?.name
    }
    return null
  }

  if (groupMatches.length === 0) {
    return <div className="tk-empty">Fixtures not yet generated.</div>
  }

  const hasSchedule = groupMatches.some((m: any) => m.scheduled_at)

  return (
    <div className="tk-fixtures">
      {hasSchedule && (
        <div className="tk-toolbar">
          <button
            type="button"
            onClick={() => setSortByTime(s => !s)}
            data-active={sortByTime || undefined}
            className="tk-chip-btn"
          >
            <Clock size={13} />
            Sort by kickoff time
          </button>
        </div>
      )}

      {sortByTime ? (
        <section className="tk-fx-group">
          <header className="tk-group-head">
            <h3 className="tk-group-name">All fixtures</h3>
            <span className="tk-group-rule" aria-hidden="true" />
          </header>
          <div className="tk-fx-list">
            {[...groupMatches].sort(byKickoff).map((m: any) => (
              <FixtureCard
                key={m.id}
                match={m}
                teamName={teamName}
                groupLabel={groups.find((g: any) => g.id === m.group_id)?.name}
              />
            ))}
          </div>
        </section>
      ) : (
        groups.map((group: any) => {
          const gMatches = groupMatches.filter((m: any) => m.group_id === group.id)
          if (gMatches.length === 0) return null
          return (
            <section key={group.id} className="tk-fx-group">
              <header className="tk-group-head">
                <h3 className="tk-group-name">{group.name}</h3>
                <span className="tk-group-rule" aria-hidden="true" />
              </header>
              <div className="tk-fx-list">
                {gMatches.map((m: any) => (
                  <FixtureCard key={m.id} match={m} teamName={teamName} />
                ))}
              </div>
            </section>
          )
        })
      )}
    </div>
  )
}
