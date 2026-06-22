import { Card } from '@/components/ui/card'
import { Goal, Square } from 'lucide-react'
import { computePlayerStats, topScorers, topAssists, disciplineList } from '@/lib/stats-engine'

interface Props {
  players: any[]
  events: any[]
  teams: any[]
}

export function PublicStats({ players, events, teams }: Props) {
  const stats = computePlayerStats(players, events, teams)
  const scorers = topScorers(stats)
  const assists = topAssists(stats)
  const discipline = disciplineList(stats)

  if (stats.length === 0) {
    return (
      <div className="text-center py-16 text-gray-400">
        Stats will appear here once match events are recorded.
      </div>
    )
  }

  return (
    <div className="grid md:grid-cols-3 gap-4">
      <Card>
        <h3 className="flex items-center gap-1.5 font-semibold text-gray-900 mb-3"><Goal size={16} className="text-emerald-600" /> Top scorers</h3>
        {scorers.length > 0 ? (
          <ul className="flex flex-col gap-1.5 text-sm">
            {scorers.map((s, i) => (
              <li key={s.playerId} className="flex items-center justify-between">
                <span className="truncate"><span className="text-gray-400 mr-1.5">{i + 1}.</span>{s.name} <span className="text-gray-400">({s.teamName})</span></span>
                <span className="font-semibold shrink-0">{s.goals}</span>
              </li>
            ))}
          </ul>
        ) : <p className="text-sm text-gray-400">No goals recorded yet.</p>}
      </Card>

      <Card>
        <h3 className="font-semibold text-gray-900 mb-3">Top assists</h3>
        {assists.length > 0 ? (
          <ul className="flex flex-col gap-1.5 text-sm">
            {assists.map((s, i) => (
              <li key={s.playerId} className="flex items-center justify-between">
                <span className="truncate"><span className="text-gray-400 mr-1.5">{i + 1}.</span>{s.name} <span className="text-gray-400">({s.teamName})</span></span>
                <span className="font-semibold shrink-0">{s.assists}</span>
              </li>
            ))}
          </ul>
        ) : <p className="text-sm text-gray-400">No assists recorded yet.</p>}
      </Card>

      <Card>
        <h3 className="flex items-center gap-1.5 font-semibold text-gray-900 mb-3"><Square size={14} className="text-amber-500 fill-amber-500" /> Discipline</h3>
        {discipline.length > 0 ? (
          <ul className="flex flex-col gap-1.5 text-sm">
            {discipline.map(s => (
              <li key={s.playerId} className="flex items-center justify-between">
                <span className="truncate">{s.name} <span className="text-gray-400">({s.teamName})</span></span>
                <span className="font-mono text-xs shrink-0">
                  {s.yellowCards > 0 && <span className="text-amber-600">{s.yellowCards}Y</span>}
                  {s.yellowCards > 0 && s.redCards > 0 && ' '}
                  {s.redCards > 0 && <span className="text-red-600">{s.redCards}R</span>}
                </span>
              </li>
            ))}
          </ul>
        ) : <p className="text-sm text-gray-400">No cards recorded yet.</p>}
      </Card>
    </div>
  )
}
