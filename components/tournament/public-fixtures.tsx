'use client'

import { useState } from 'react'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Calendar, MapPin, Clock } from 'lucide-react'
import { cn, formatKickoff, byKickoff } from '@/lib/utils'

interface Props {
  groups: any[]
  matches: any[]
}

export function FixtureRow({ match, teamName, groupLabel }: {
  match: any
  teamName: (id: string | null) => string | null
  groupLabel?: string
}) {
  const kickoff = formatKickoff(match.scheduled_at)

  return (
    <div className="flex flex-col gap-1.5 py-2 border-b border-gray-50 last:border-0 text-sm">
      <div className="flex items-center gap-3">
        <span className="flex-1 text-right text-gray-700">{teamName(match.home_team_id) ?? '—'}</span>
        <span className={cn(
          'font-semibold tabular-nums px-3 py-0.5 rounded min-w-[60px] text-center shrink-0',
          match.status === 'completed' ? 'bg-gray-100 text-gray-900' : 'text-gray-300'
        )}>
          {match.status === 'completed' ? `${match.home_score} – ${match.away_score}` : 'vs'}
        </span>
        <span className="flex-1 text-left text-gray-700">{teamName(match.away_team_id) ?? '—'}</span>
      </div>
      {(kickoff || match.venue || groupLabel) && (
        <div className="flex items-center justify-center gap-2 flex-wrap text-xs">
          {groupLabel && <Badge variant="outline">{groupLabel}</Badge>}
          {kickoff && (
            <span className="inline-flex items-center gap-1 text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full">
              <Calendar size={11} /> {kickoff}
            </span>
          )}
          {match.venue && (
            <span className="inline-flex items-center gap-1 text-purple-600 bg-purple-50 px-2 py-0.5 rounded-full">
              <MapPin size={11} /> {match.venue}
            </span>
          )}
        </div>
      )}
    </div>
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
    return <div className="text-center py-16 text-gray-400">Fixtures not yet generated.</div>
  }

  const hasSchedule = groupMatches.some((m: any) => m.scheduled_at)

  return (
    <div className="flex flex-col gap-4">
      {hasSchedule && (
        <div className="flex justify-end">
          <button
            onClick={() => setSortByTime(s => !s)}
            className={cn(
              'inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg border transition-colors',
              sortByTime
                ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                : 'bg-white border-gray-200 text-gray-500 hover:border-gray-300'
            )}
          >
            <Clock size={13} />
            Sort by kickoff time
          </button>
        </div>
      )}

      {sortByTime ? (
        <Card>
          <h3 className="font-semibold text-gray-900 mb-4">All fixtures · by kickoff time</h3>
          <div className="flex flex-col gap-2">
            {[...groupMatches].sort(byKickoff).map((m: any) => (
              <FixtureRow
                key={m.id}
                match={m}
                teamName={teamName}
                groupLabel={groups.find((g: any) => g.id === m.group_id)?.name}
              />
            ))}
          </div>
        </Card>
      ) : (
        groups.map((group: any) => {
          const gMatches = groupMatches.filter((m: any) => m.group_id === group.id)
          if (gMatches.length === 0) return null
          return (
            <Card key={group.id}>
              <h3 className="font-semibold text-gray-900 mb-4">{group.name}</h3>
              <div className="flex flex-col gap-2">
                {gMatches.map((m: any) => (
                  <FixtureRow key={m.id} match={m} teamName={teamName} />
                ))}
              </div>
            </Card>
          )
        })
      )}
    </div>
  )
}
