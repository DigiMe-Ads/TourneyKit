'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { PublicFixtures } from './public-fixtures'
import { PublicBrackets } from './public-brackets'
import { PublicStats } from './public-stats'
import { getQualificationMap } from '@/lib/bracket-engine'
import { resolveThemeId } from '@/lib/tournament-themes'
import { cn } from '@/lib/utils'
import { Globe, Lock, Calendar } from 'lucide-react'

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

export function LiveTournamentView({ tournament: initialTournament }: Props) {
  const [tournament, setTournament] = useState(initialTournament)
  const [live, setLive] = useState(false)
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

  const statusVariant: Record<string, 'warning' | 'success' | 'info'> = {
    draft: 'warning', active: 'success', completed: 'info',
  }

  const qualMap = getQualificationMap(tournament.brackets ?? [])
  const themeId = resolveThemeId(tournament.theme)

  return (
    <div className="tk-page flex-1" data-tk-theme={themeId}>
    <div className="max-w-5xl mx-auto px-4 py-10">

      {/* Header */}
      <div className="tk-header mb-8">
        <div className="tk-header-row flex flex-wrap items-center gap-3 mb-2">
          {tournament.logo_url && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={tournament.logo_url}
              alt={`${tournament.name} logo`}
              className="w-12 h-12 rounded-lg object-contain border border-gray-100 bg-white shrink-0"
            />
          )}
          <h1 className="tk-title text-3xl font-bold text-gray-900">{tournament.name}</h1>
          <Badge variant={statusVariant[tournament.status] ?? 'default'}>{tournament.status}</Badge>
          <span className="flex items-center gap-1 text-xs text-gray-400">
            {tournament.is_public ? <><Globe size={12} /> Public</> : <><Lock size={12} /> Private</>}
          </span>
          {live && (
            <span className="flex items-center gap-1.5 text-xs font-medium text-emerald-600">
              <span className="relative flex w-2 h-2">
                <span className="absolute inline-flex w-full h-full rounded-full bg-emerald-400 opacity-75 animate-ping" />
                <span className="relative inline-flex w-2 h-2 rounded-full bg-emerald-500" />
              </span>
              Live
            </span>
          )}
        </div>
        {tournament.description && (
          <p className="text-gray-500 mb-3">{tournament.description}</p>
        )}
        {tournament.start_date && (
          <div className="tk-header-meta flex items-center gap-1.5 text-sm text-gray-400">
            <Calendar size={14} />
            {new Date(tournament.start_date).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}
          </div>
        )}
      </div>

      <Tabs defaultValue="groups">
        <TabsList className="mb-6 flex-wrap h-auto">
          <TabsTrigger value="groups">Groups</TabsTrigger>
          <TabsTrigger value="fixtures">Fixtures</TabsTrigger>
          <TabsTrigger value="brackets">Brackets</TabsTrigger>
          {tournament.player_stats_enabled && <TabsTrigger value="stats">Stats</TabsTrigger>}
        </TabsList>

        {/* Groups tab */}
        <TabsContent value="groups">
          <div className="grid md:grid-cols-2 gap-4">
            {(tournament.groups ?? []).map((group: any) => {
              const groupTeams = (group.group_teams ?? [])
                .slice()
                .sort((a: any, b: any) => b.points - a.points || b.goal_difference - a.goal_difference)
              return (
                <Card key={group.id}>
                  <h3 className="font-semibold text-gray-900 mb-4">{group.name}</h3>
                  {groupTeams.length > 0 ? (
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="text-xs text-gray-400 border-b border-gray-100">
                          <th className="text-left pb-2 font-medium">Team</th>
                          <th className="text-center pb-2 font-medium w-8">P</th>
                          <th className="text-center pb-2 font-medium w-8">W</th>
                          <th className="text-center pb-2 font-medium w-8">D</th>
                          <th className="text-center pb-2 font-medium w-8">L</th>
                          <th className="text-center pb-2 font-medium w-10">GD</th>
                          <th className="text-center pb-2 font-medium w-10">Pts</th>
                        </tr>
                      </thead>
                      <tbody>
                        {groupTeams.map((gt: any, i: number) => {
                          const quals = qualMap.get(i + 1) ?? []
                          return (
                          <tr key={gt.id} className={cn(
                            'border-b border-gray-50 last:border-0',
                            quals.length > 0 && `border-l-2 ${quals[0].theme.border}`
                          )}>
                            <td className="py-2.5 flex items-center gap-2">
                              <span className={cn(
                                'w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold',
                                i === 0 ? 'bg-emerald-100 text-emerald-700' :
                                i === 1 ? 'bg-blue-100 text-blue-700' :
                                i === groupTeams.length - 1 ? 'bg-red-100 text-red-500' :
                                'bg-gray-100 text-gray-500'
                              )}>{i + 1}</span>
                              <span className="font-medium text-gray-800">{gt.teams?.name}</span>
                              {quals.map(q => (
                                <span key={q.name} className={cn('text-[10px] font-semibold px-1.5 py-0.5 rounded-full shrink-0', q.theme.badge)}>
                                  → {q.name}
                                </span>
                              ))}
                            </td>
                            <td className="text-center py-2.5 text-gray-500">{gt.played}</td>
                            <td className="text-center py-2.5 text-gray-500">{gt.won}</td>
                            <td className="text-center py-2.5 text-gray-500">{gt.drawn}</td>
                            <td className="text-center py-2.5 text-gray-500">{gt.lost}</td>
                            <td className="text-center py-2.5 text-gray-500">{gt.goal_difference >= 0 ? `+${gt.goal_difference}` : gt.goal_difference}</td>
                            <td className="text-center py-2.5 font-bold text-gray-900">{gt.points}</td>
                          </tr>
                          )
                        })}
                      </tbody>
                    </table>
                  ) : (
                    <p className="text-sm text-gray-400">No teams yet.</p>
                  )}
                </Card>
              )
            })}
          </div>
        </TabsContent>

        {/* Fixtures tab */}
        <TabsContent value="fixtures">
          <PublicFixtures groups={tournament.groups ?? []} matches={tournament.matches ?? []} />
        </TabsContent>

        {/* Brackets tab */}
        <TabsContent value="brackets">
          <PublicBrackets
            brackets={tournament.brackets ?? []}
            matches={tournament.matches ?? []}
            groups={tournament.groups ?? []}
            slots={tournament.bracket_slots ?? []}
            teams={tournament.teams ?? []}
          />
        </TabsContent>

        {tournament.player_stats_enabled && (
          <TabsContent value="stats">
            <PublicStats
              players={tournament.players ?? []}
              events={tournament.match_events ?? []}
              teams={tournament.teams ?? []}
            />
          </TabsContent>
        )}
      </Tabs>
    </div>
    </div>
  )
}
