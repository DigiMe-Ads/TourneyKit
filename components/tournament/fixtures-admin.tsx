'use client'

import { useState } from 'react'
import { Card } from '@/components/ui/card'
import { useRouter } from 'next/navigation'
import { Clock } from 'lucide-react'
import { cn, byKickoff } from '@/lib/utils'
import { FixtureRow, MatchEditorModal } from './match-editor'

interface Props { tournament: any }

export function FixturesAdmin({ tournament }: Props) {
  const router = useRouter()
  const [editingMatch, setEditingMatch] = useState<any | null>(null)
  const [sortByTime, setSortByTime] = useState(false)
  const matches = (tournament.matches ?? []).filter((m: any) => m.group_id)

  function teamName(id: string | null) {
    if (!id) return null
    for (const g of tournament.groups ?? []) {
      const gt = g.group_teams?.find((t: any) => t.team_id === id)
      if (gt) return gt.teams?.name ?? id
    }
    // The team may have been removed from its group after this fixture was
    // generated — fall back to the tournament's own team list (matching
    // GroupsAdmin/BracketsAdmin) instead of showing the raw id.
    return tournament.teams?.find((t: any) => t.id === id)?.name ?? id
  }

  if (matches.length === 0) {
    return (
      <div className="text-center py-16 text-gray-400">
        <p className="mb-2">No fixtures generated yet.</p>
        <p className="text-sm">Go to the Groups tab and click "Generate group fixtures".</p>
      </div>
    )
  }

  const hasSchedule = matches.some((m: any) => m.scheduled_at)

  function close() {
    setEditingMatch(null)
  }

  function saved() {
    setEditingMatch(null)
    router.refresh()
  }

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
            {[...matches].sort(byKickoff).map((match: any) => (
              <FixtureRow
                key={match.id}
                match={match}
                teamName={teamName}
                groupLabel={tournament.groups?.find((g: any) => g.id === match.group_id)?.name}
                onEdit={() => setEditingMatch(match)}
              />
            ))}
          </div>
        </Card>
      ) : (
        (tournament.groups ?? []).map((group: any) => {
          const groupMatches = matches.filter((m: any) => m.group_id === group.id)
          if (groupMatches.length === 0) return null
          return (
            <Card key={group.id}>
              <h3 className="font-semibold text-gray-900 mb-4">{group.name}</h3>
              <div className="flex flex-col gap-2">
                {groupMatches.map((match: any) => (
                  <FixtureRow
                    key={match.id}
                    match={match}
                    teamName={teamName}
                    onEdit={() => setEditingMatch(match)}
                  />
                ))}
              </div>
            </Card>
          )
        })
      )}

      {editingMatch && (
        <MatchEditorModal
          key={editingMatch.id}
          match={editingMatch}
          homeTeamName={teamName(editingMatch.home_team_id)}
          awayTeamName={teamName(editingMatch.away_team_id)}
          tournament={tournament}
          onClose={close}
          onSaved={saved}
        />
      )}
    </div>
  )
}
