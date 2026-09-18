'use client'

import { useState } from 'react'
import { toast } from 'sonner'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Plus, X, Goal, Square } from 'lucide-react'
import { Spinner } from '@/components/ui/spinner'
import { computePlayerStats, topScorers, topAssists, disciplineList } from '@/lib/stats-engine'

interface Props { tournament: any }

function TeamRoster({ team, players, tournamentId, onRefresh }: {
  team: any
  players: any[]
  tournamentId: string
  onRefresh: () => void
}) {
  const [name, setName] = useState('')
  const [jersey, setJersey] = useState('')
  const [adding, setAdding] = useState(false)
  const [removing, setRemoving] = useState<string | null>(null)

  async function addPlayer() {
    const trimmed = name.trim()
    if (!trimmed) return
    setAdding(true)
    const supabase = createClient()
    const { error } = await supabase.from('players').insert({
      tournament_id: tournamentId,
      team_id: team.id,
      name: trimmed,
      jersey_number: jersey ? Number(jersey) : null,
    })
    if (error) {
      toast.error('Failed to add player: ' + error.message)
    } else {
      setName('')
      setJersey('')
      onRefresh()
    }
    setAdding(false)
  }

  async function removePlayer(id: string) {
    setRemoving(id)
    const supabase = createClient()
    const { error } = await supabase.from('players').delete().eq('id', id)
    if (error) {
      toast.error('Failed to remove player: ' + error.message)
    } else {
      onRefresh()
    }
    setRemoving(null)
  }

  return (
    <Card>
      <h3 className="font-semibold text-gray-900 mb-3">{team.name}</h3>

      {players.length > 0 ? (
        <ul className="flex flex-col gap-1.5 mb-3">
          {players.map(p => (
            <li key={p.id} className="flex items-center justify-between gap-2 text-sm bg-gray-50 rounded-lg px-3 py-1.5">
              <span className="truncate">
                {p.jersey_number != null && <span className="text-gray-400 font-mono mr-1.5">#{p.jersey_number}</span>}
                {p.name}
              </span>
              <button
                onClick={() => removePlayer(p.id)}
                disabled={removing === p.id}
                className="text-gray-300 hover:text-red-500 disabled:opacity-30 transition-colors shrink-0"
              >
                {removing === p.id ? <Spinner size={14} /> : <X size={14} />}
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-gray-400 mb-3">No players yet.</p>
      )}

      <div className="flex gap-2">
        <Input
          placeholder="Player name"
          value={name}
          onChange={e => setName(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addPlayer() } }}
          className="flex-1"
        />
        <Input
          placeholder="#"
          type="number"
          min={0}
          value={jersey}
          onChange={e => setJersey(e.target.value)}
          className="w-16"
        />
        <Button size="md" onClick={addPlayer} disabled={!name.trim()} loading={adding}>
          <Plus size={15} />
        </Button>
      </div>
    </Card>
  )
}

export function StatsAdmin({ tournament }: Props) {
  const router = useRouter()
  const teams = tournament.teams ?? []
  const players = tournament.players ?? []
  const events = tournament.match_events ?? []

  const stats = computePlayerStats(players, events, teams)
  const scorers = topScorers(stats)
  const assists = topAssists(stats)
  const discipline = disciplineList(stats)

  if (teams.length === 0) {
    return <div className="text-center py-16 text-gray-400">Add teams to this tournament before tracking player stats.</div>
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="text-lg font-semibold text-gray-900 mb-1">Team rosters</h2>
        <p className="text-sm text-gray-500 mb-4">Add players here, then record goals, assists and cards from each match's editor.</p>
        <div className="grid md:grid-cols-2 gap-4">
          {teams.map((team: any) => (
            <TeamRoster
              key={team.id}
              team={team}
              players={players.filter((p: any) => p.team_id === team.id)}
              tournamentId={tournament.id}
              onRefresh={() => router.refresh()}
            />
          ))}
        </div>
      </div>

      <div>
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Leaderboards</h2>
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
      </div>
    </div>
  )
}
