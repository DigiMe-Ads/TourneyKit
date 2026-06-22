export interface PlayerStatLine {
  playerId: string
  name: string
  teamId: string
  teamName: string
  goals: number
  assists: number
  yellowCards: number
  redCards: number
}

/** Aggregate match_events into one row per player who has at least one event. */
export function computePlayerStats(players: any[], events: any[], teams: any[]): PlayerStatLine[] {
  const teamName = (id: string) => teams.find(t => t.id === id)?.name ?? '—'
  const byId = new Map<string, PlayerStatLine>()

  function lineFor(playerId: string): PlayerStatLine | undefined {
    if (byId.has(playerId)) return byId.get(playerId)
    const player = players.find(p => p.id === playerId)
    if (!player) return undefined
    const line: PlayerStatLine = {
      playerId,
      name: player.name,
      teamId: player.team_id,
      teamName: teamName(player.team_id),
      goals: 0,
      assists: 0,
      yellowCards: 0,
      redCards: 0,
    }
    byId.set(playerId, line)
    return line
  }

  for (const event of events) {
    const line = lineFor(event.player_id)
    if (line) {
      if (event.type === 'goal') line.goals++
      else if (event.type === 'yellow_card') line.yellowCards++
      else if (event.type === 'red_card') line.redCards++
    }
    if (event.type === 'goal' && event.assist_player_id) {
      const assistLine = lineFor(event.assist_player_id)
      if (assistLine) assistLine.assists++
    }
  }

  return Array.from(byId.values())
}

export function topScorers(stats: PlayerStatLine[], limit = 10): PlayerStatLine[] {
  return stats.filter(s => s.goals > 0).sort((a, b) => b.goals - a.goals).slice(0, limit)
}

export function topAssists(stats: PlayerStatLine[], limit = 10): PlayerStatLine[] {
  return stats.filter(s => s.assists > 0).sort((a, b) => b.assists - a.assists).slice(0, limit)
}

export function disciplineList(stats: PlayerStatLine[]): PlayerStatLine[] {
  return stats
    .filter(s => s.yellowCards > 0 || s.redCards > 0)
    .sort((a, b) => (b.redCards * 2 + b.yellowCards) - (a.redCards * 2 + a.yellowCards))
}
