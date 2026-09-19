import { Goal, Square, Footprints } from 'lucide-react'
import { computePlayerStats, topScorers, topAssists, disciplineList } from '@/lib/stats-engine'

interface Props {
  players: any[]
  events: any[]
  teams: any[]
}

interface BoardRow {
  id: string
  name: string
  team: string
  value: React.ReactNode
}

function Board({ title, icon, rows, empty }: {
  title: string
  icon: React.ReactNode
  rows: BoardRow[]
  empty: string
}) {
  return (
    <section className="tk-board">
      <header className="tk-group-head">
        <h3 className="tk-group-name"><span className="tk-board-icon">{icon}</span>{title}</h3>
        <span className="tk-group-rule" aria-hidden="true" />
      </header>
      {rows.length > 0 ? (
        <ol className="tk-board-list">
          {rows.map((r, i) => (
            <li key={r.id} className="tk-board-row" data-rank={i + 1}>
              <span className="tk-pos">{i + 1}</span>
              <span className="tk-board-who">
                <span className="tk-board-name">{r.name}</span>
                <span className="tk-board-team">{r.team}</span>
              </span>
              <span className="tk-board-val">{r.value}</span>
            </li>
          ))}
        </ol>
      ) : (
        <p className="tk-empty tk-empty-sm">{empty}</p>
      )}
    </section>
  )
}

export function PublicStats({ players, events, teams }: Props) {
  const stats = computePlayerStats(players, events, teams)

  if (stats.length === 0) {
    return <div className="tk-empty">Stats will appear here once match events are recorded.</div>
  }

  const scorers = topScorers(stats).map(s => ({ id: s.playerId, name: s.name, team: s.teamName, value: s.goals }))
  const assists = topAssists(stats).map(s => ({ id: s.playerId, name: s.name, team: s.teamName, value: s.assists }))
  const discipline = disciplineList(stats).map(s => ({
    id: s.playerId,
    name: s.name,
    team: s.teamName,
    value: (
      <span className="tk-cards">
        {s.yellowCards > 0 && <span className="tk-card-y">{s.yellowCards}</span>}
        {s.redCards > 0 && <span className="tk-card-r">{s.redCards}</span>}
      </span>
    ),
  }))

  return (
    <div className="tk-boards">
      <Board title="Top scorers" icon={<Goal size={16} />} rows={scorers} empty="No goals recorded yet." />
      <Board title="Top assists" icon={<Footprints size={16} />} rows={assists} empty="No assists recorded yet." />
      <Board title="Discipline" icon={<Square size={14} />} rows={discipline} empty="No cards recorded yet." />
    </div>
  )
}
