'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { PublicFixtures } from './public-fixtures'
import { PublicBrackets } from './public-brackets'
import { PublicStats } from './public-stats'
import { Crest } from './crest'
import { getQualificationMap } from '@/lib/bracket-engine'
import { resolveThemeId } from '@/lib/tournament-themes'
import { Lock, Calendar } from 'lucide-react'

interface Props { tournament: any }

const TOURNAMENT_SELECT = `
  *,
  teams (*),
  group_stages (*),
  groups (*, group_teams (*, teams (*))),
  brackets (*),
  matches (*),
  bracket_slots (*),
  players (*),
  match_events (*)
`

// Tables a viewer's actions on the admin side touch — any change to these for
// this tournament means the page's data is stale and should be refetched.
const WATCHED_TABLES = ['tournaments', 'groups', 'group_teams', 'teams', 'brackets', 'matches', 'bracket_slots', 'players', 'match_events']

type QualMap = ReturnType<typeof getQualificationMap>

export function LiveTournamentView({ tournament: initialTournament }: Props) {
  const [tournament, setTournament] = useState(initialTournament)
  const [live, setLive] = useState(false)
  const [tab, setTab] = useState('groups')
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const refetch = useCallback(async () => {
    const supabase = createClient()
    const { data } = await supabase
      .from('tournaments')
      .select(TOURNAMENT_SELECT)
      .eq('id', initialTournament.id)
      .single()
    if (data) setTournament(data)
  }, [initialTournament.id])

  useEffect(() => {
    const supabase = createClient()
    const channel = supabase.channel(`tournament-${initialTournament.id}`)

    function scheduleRefetch() {
      if (debounceRef.current) clearTimeout(debounceRef.current)
      debounceRef.current = setTimeout(refetch, 400)
    }

    for (const table of WATCHED_TABLES) {
      channel.on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table,
          filter: table === 'tournaments' ? `id=eq.${initialTournament.id}` : `tournament_id=eq.${initialTournament.id}`,
        },
        scheduleRefetch
      )
    }

    channel.subscribe(status => setLive(status === 'SUBSCRIBED'))

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current)
      supabase.removeChannel(channel)
    }
  }, [initialTournament.id, refetch])

  const qualMap = getQualificationMap(tournament.brackets ?? [])
  const themeId = resolveThemeId(tournament.theme)
  const startDate = tournament.start_date
    ? new Date(tournament.start_date).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
    : null

  const tabs = [
    { value: 'groups', label: 'Standings' },
    { value: 'fixtures', label: 'Fixtures' },
    { value: 'brackets', label: 'Brackets' },
    ...(tournament.player_stats_enabled ? [{ value: 'stats', label: 'Stats' }] : []),
  ]

  return (
    <div className="tk flex-1" data-tk-theme={themeId}>
      <div className="tk-art" aria-hidden="true" />
      <div className="tk-shell">

        <header className="tk-hero">
          <div className="tk-hero-top">
            {tournament.logo_url && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={tournament.logo_url} alt={`${tournament.name} logo`} className="tk-logo" />
            )}
            <div className="tk-meta">
              <span className="tk-status" data-status={tournament.status}>{tournament.status}</span>
              {live && (
                <span className="tk-live">
                  <span className="tk-live-dot" />
                  Live
                </span>
              )}
              {!tournament.is_public && <span className="tk-meta-item"><Lock size={12} /> Private</span>}
            </div>
          </div>
          <h1 className="tk-title" data-text={tournament.name}>
            <span>{tournament.name}</span>
          </h1>
          {tournament.description && <p className="tk-desc">{tournament.description}</p>}
          {startDate && (
            <p className="tk-date"><Calendar size={14} /> {startDate}</p>
          )}
        </header>

        <nav className="tk-tabs" role="tablist">
          {tabs.map(t => (
            <button
              key={t.value}
              type="button"
              role="tab"
              aria-selected={tab === t.value}
              data-active={tab === t.value || undefined}
              onClick={() => setTab(t.value)}
              className="tk-tab"
            >
              {t.label}
            </button>
          ))}
        </nav>

        {tab === 'groups' && (
          (tournament.groups ?? []).length === 0 ? (
            <div className="tk-empty">Groups haven&apos;t been drawn yet.</div>
          ) : (
            <div className="tk-groups">
              {(tournament.groups ?? []).map((group: any) => (
                <GroupStandings key={group.id} group={group} qualMap={qualMap} />
              ))}
            </div>
          )
        )}

        {tab === 'fixtures' && (
          <PublicFixtures groups={tournament.groups ?? []} matches={tournament.matches ?? []} />
        )}

        {tab === 'brackets' && (
          <PublicBrackets
            brackets={tournament.brackets ?? []}
            matches={tournament.matches ?? []}
            groups={tournament.groups ?? []}
            slots={tournament.bracket_slots ?? []}
            teams={tournament.teams ?? []}
          />
        )}

        {tab === 'stats' && tournament.player_stats_enabled && (
          <PublicStats
            players={tournament.players ?? []}
            events={tournament.match_events ?? []}
            teams={tournament.teams ?? []}
          />
        )}
      </div>
    </div>
  )
}

export function GroupStandings({ group, qualMap }: { group: any; qualMap: QualMap }) {
  const rows = (group.group_teams ?? [])
    .slice()
    .sort((a: any, b: any) => b.points - a.points || b.goal_difference - a.goal_difference)

  return (
    <section className="tk-group">
      <header className="tk-group-head">
        <h3 className="tk-group-name">{group.name}</h3>
        <span className="tk-group-rule" aria-hidden="true" />
      </header>
      {rows.length > 0 ? (
        <div className="tk-table-wrap">
          <table className="tk-table">
            <thead>
              <tr>
                <th className="tk-c-pos">Pos</th>
                <th className="tk-c-team">Team</th>
                <th className="tk-c-num">P</th>
                <th className="tk-c-num tk-c-split">W</th>
                <th className="tk-c-num tk-c-split">D</th>
                <th className="tk-c-num tk-c-split">L</th>
                <th className="tk-c-wld">W-L-D</th>
                <th className="tk-c-num">GD</th>
                <th className="tk-c-pts">Pts</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((gt: any, i: number) => {
                const quals = qualMap.get(i + 1) ?? []
                // With no brackets feeding from the groups, light up the top two instead.
                const zone = quals.length > 0 || (qualMap.size === 0 && i < 2) ? 'up' : 'out'
                const gd = gt.goal_difference
                return (
                  <tr
                    key={gt.id}
                    className="tk-row"
                    data-zone={zone}
                    data-rank={i + 1}
                    style={quals[0] ? ({ '--tk-q': quals[0].theme.line } as React.CSSProperties) : undefined}
                  >
                    <td className="tk-c-pos"><span className="tk-pos">{i + 1}</span></td>
                    <td className="tk-c-team">
                      <span className="tk-team">
                        <Crest name={gt.teams?.name} />
                        <span className="tk-team-name">{gt.teams?.name}</span>
                        {quals.map(q => (
                          <span
                            key={q.name}
                            className="tk-qual"
                            style={{ '--tk-q': q.theme.line } as React.CSSProperties}
                          >
                            {q.name}
                          </span>
                        ))}
                      </span>
                    </td>
                    <td className="tk-c-num">{gt.played}</td>
                    <td className="tk-c-num tk-c-split">{gt.won}</td>
                    <td className="tk-c-num tk-c-split">{gt.drawn}</td>
                    <td className="tk-c-num tk-c-split">{gt.lost}</td>
                    <td className="tk-c-wld">{gt.won} - {gt.lost} - {gt.drawn}</td>
                    <td className="tk-c-num">{gd > 0 ? `+${gd}` : gd}</td>
                    <td className="tk-c-pts">{gt.points}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="tk-empty tk-empty-sm">No teams yet.</p>
      )}
    </section>
  )
}
