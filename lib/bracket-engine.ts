import type { SupabaseClient } from '@supabase/supabase-js'
import { Trophy, Shield, Award, Medal, type LucideIcon } from 'lucide-react'

export type Tie = any[]

/** Visual theme per bracket, indexed by the bracket's position in tournament.brackets */
export const BRACKET_THEMES = [
  { gradient: 'from-amber-500 to-orange-500', text: 'text-amber-700', light: 'bg-amber-50', border: 'border-amber-400', badge: 'bg-amber-100 text-amber-700', line: '#fbbf24' },
  { gradient: 'from-blue-500 to-indigo-500', text: 'text-blue-700', light: 'bg-blue-50', border: 'border-blue-400', badge: 'bg-blue-100 text-blue-700', line: '#60a5fa' },
  { gradient: 'from-purple-500 to-pink-500', text: 'text-purple-700', light: 'bg-purple-50', border: 'border-purple-400', badge: 'bg-purple-100 text-purple-700', line: '#c084fc' },
  { gradient: 'from-emerald-500 to-teal-500', text: 'text-emerald-700', light: 'bg-emerald-50', border: 'border-emerald-400', badge: 'bg-emerald-100 text-emerald-700', line: '#34d399' },
]

export function bracketTheme(index: number) {
  return BRACKET_THEMES[index % BRACKET_THEMES.length]
}

export function bracketIcon(name: string): LucideIcon {
  const n = name.toLowerCase()
  if (n.includes('shield')) return Shield
  if (n.includes('plate')) return Award
  if (n.includes('bowl')) return Medal
  return Trophy
}

export function roundLabel(round: number): string {
  if (round === 1) return 'Final'
  if (round === 2) return 'Semi-finals'
  if (round === 4) return 'Quarter-finals'
  return `Round of ${round * 2}`
}

/** Sequence of round values for a bracket of the given size, e.g. 8 -> [4, 2, 1] */
export function bracketRounds(size: number): number[] {
  const rounds: number[] = []
  let r = size / 2
  while (r >= 1) {
    rounds.push(r)
    r = r / 2
  }
  return rounds
}

/**
 * Group a round's matches into "ties" (1 match for single leg, 2 legs for home/away),
 * ordered by bracket_slots position (falling back to created_at).
 */
export function groupIntoTies(matches: any[], slots: any[], bracketId: string, round: number): Tie[] {
  const roundMatches = matches.filter(m => m.bracket_id === bracketId && m.round === round)
  if (roundMatches.length === 0) return []

  const groups = new Map<string, any[]>()
  for (const m of roundMatches) {
    const key = [m.home_team_id ?? 'bye', m.away_team_id ?? 'bye'].sort().join('|')
    const arr = groups.get(key) ?? []
    arr.push(m)
    groups.set(key, arr)
  }

  const ties = Array.from(groups.values()).map(tie =>
    tie.slice().sort((a, b) => (a.leg ?? 1) - (b.leg ?? 1))
  )

  const roundSlots = slots.filter(s => s.bracket_id === bracketId && s.round === round)

  function tieOrder(tie: Tie): number {
    const teamIds = [tie[0].home_team_id, tie[0].away_team_id].filter(Boolean)
    const positions = roundSlots.filter(s => teamIds.includes(s.team_id)).map(s => s.position)
    if (positions.length === 0) return Infinity
    return Math.min(...positions)
  }

  return ties.sort((a, b) => {
    const oa = tieOrder(a)
    const ob = tieOrder(b)
    if (oa !== ob) return oa - ob
    return String(a[0].created_at ?? '').localeCompare(String(b[0].created_at ?? ''))
  })
}

export function scoreFor(m: any, teamId: string | null): number | null {
  if (!teamId) return null
  if (m.home_team_id === teamId) return m.home_score
  if (m.away_team_id === teamId) return m.away_score
  return null
}

export function aetScoreFor(m: any, teamId: string | null): number | null {
  if (!teamId) return null
  if (m.home_team_id === teamId) return m.home_score_aet
  if (m.away_team_id === teamId) return m.away_score_aet
  return null
}

export function pensScoreFor(m: any, teamId: string | null): number | null {
  if (!teamId) return null
  if (m.home_team_id === teamId) return m.home_pens
  if (m.away_team_id === teamId) return m.away_pens
  return null
}

function awayGoalsFor(m: any, teamId: string | null): number {
  if (teamId && m.away_team_id === teamId) return m.away_score ?? 0
  return 0
}

export interface TieResult {
  winnerId: string
  loserId: string | null
}

/**
 * Resolve a tie to a winner/loser. Returns null if the tie is an unresolved draw
 * (no extra-time/penalty scores entered yet) or the matches aren't complete.
 */
export function getTieResult(tie: Tie, awayGoalsRule: boolean): TieResult | null {
  if (tie.length === 0) return null

  // Single match (single leg, or one leg of a bye)
  if (tie.length === 1) {
    const m = tie[0]
    if (m.is_bye) {
      const winner = m.home_team_id ?? m.away_team_id
      return winner ? { winnerId: winner, loserId: null } : null
    }
    if (m.status !== 'completed' || m.home_score == null || m.away_score == null) return null

    let h = m.home_score
    let a = m.away_score
    if (h === a && m.home_score_aet != null && m.away_score_aet != null) {
      h = m.home_score_aet
      a = m.away_score_aet
    }
    if (h === a && m.home_pens != null && m.away_pens != null) {
      return h !== a
        ? null
        : m.home_pens > m.away_pens
          ? { winnerId: m.home_team_id, loserId: m.away_team_id }
          : { winnerId: m.away_team_id, loserId: m.home_team_id }
    }
    if (h === a) return null
    return h > a
      ? { winnerId: m.home_team_id, loserId: m.away_team_id }
      : { winnerId: m.away_team_id, loserId: m.home_team_id }
  }

  // Home & away tie (two legs)
  const [leg1, leg2] = tie
  if (leg1.status !== 'completed' || leg2.status !== 'completed') return null
  if ([leg1.home_score, leg1.away_score, leg2.home_score, leg2.away_score].some(s => s == null)) return null

  const teamA = leg1.home_team_id
  const teamB = leg1.away_team_id

  const aggA = (scoreFor(leg1, teamA) ?? 0) + (scoreFor(leg2, teamA) ?? 0)
  const aggB = (scoreFor(leg1, teamB) ?? 0) + (scoreFor(leg2, teamB) ?? 0)

  if (aggA !== aggB) {
    return aggA > aggB ? { winnerId: teamA, loserId: teamB } : { winnerId: teamB, loserId: teamA }
  }

  if (awayGoalsRule) {
    const awayA = awayGoalsFor(leg1, teamA) + awayGoalsFor(leg2, teamA)
    const awayB = awayGoalsFor(leg1, teamB) + awayGoalsFor(leg2, teamB)
    if (awayA !== awayB) {
      return awayA > awayB ? { winnerId: teamA, loserId: teamB } : { winnerId: teamB, loserId: teamA }
    }
  }

  if (leg2.home_score_aet != null && leg2.away_score_aet != null) {
    const aggAaet = (scoreFor(leg1, teamA) ?? 0) + (aetScoreFor(leg2, teamA) ?? 0)
    const aggBaet = (scoreFor(leg1, teamB) ?? 0) + (aetScoreFor(leg2, teamB) ?? 0)
    if (aggAaet !== aggBaet) {
      return aggAaet > aggBaet ? { winnerId: teamA, loserId: teamB } : { winnerId: teamB, loserId: teamA }
    }
  }

  if (leg2.home_pens != null && leg2.away_pens != null) {
    const pensA = pensScoreFor(leg2, teamA) ?? 0
    const pensB = pensScoreFor(leg2, teamB) ?? 0
    if (pensA !== pensB) {
      return pensA > pensB ? { winnerId: teamA, loserId: teamB } : { winnerId: teamB, loserId: teamA }
    }
  }

  return null
}

export function buildRoundInserts(bracket: any, round: number, teamIds: (string | null)[]) {
  const slotInserts: any[] = []
  const matchInserts: any[] = []

  for (let i = 0; i < teamIds.length / 2; i++) {
    const home = teamIds[2 * i]
    const away = teamIds[2 * i + 1]
    const posHome = i * 2 + 1
    const posAway = i * 2 + 2

    slotInserts.push({ bracket_id: bracket.id, tournament_id: bracket.tournament_id, team_id: home, round, position: posHome, is_bye: !home })
    slotInserts.push({ bracket_id: bracket.id, tournament_id: bracket.tournament_id, team_id: away, round, position: posAway, is_bye: !away })

    if (home && away) {
      matchInserts.push({ tournament_id: bracket.tournament_id, bracket_id: bracket.id, home_team_id: home, away_team_id: away, round, leg: 1, status: 'scheduled', is_bye: false })
      if (bracket.leg_format === 'home_away') {
        matchInserts.push({ tournament_id: bracket.tournament_id, bracket_id: bracket.id, home_team_id: away, away_team_id: home, round, leg: 2, status: 'scheduled', is_bye: false })
      }
    } else if (home || away) {
      matchInserts.push({ tournament_id: bracket.tournament_id, bracket_id: bracket.id, home_team_id: home ?? away, away_team_id: null, round, leg: 1, status: 'completed', is_bye: true })
    }
  }

  return { slotInserts, matchInserts }
}

/**
 * Advance brackets that have a fully-resolved round and an empty next round:
 * creates the next round's bracket_slots + matches from winners, and seeds any
 * `bracket_round_losers` bracket configured to receive this round's losers.
 *
 * Idempotent and self-cascading (handles chains of byes / multiple pending rounds
 * in one call). Returns the number of rounds/brackets that were populated.
 */
export async function advanceBrackets(supabase: SupabaseClient, tournament: any): Promise<number> {
  const brackets: any[] = tournament.brackets ?? []
  let matches: any[] = [...(tournament.matches ?? [])]
  let slots: any[] = [...(tournament.bracket_slots ?? [])]

  let totalChanges = 0
  let changed = true

  while (changed) {
    changed = false

    for (const bracket of brackets) {
      for (const round of bracketRounds(bracket.size)) {
        if (round === 1) continue // final — nothing to advance to

        const ties = groupIntoTies(matches, slots, bracket.id, round)
        if (ties.length === 0 || ties.length !== round) continue

        const results = ties.map(tie => getTieResult(tie, bracket.away_goals_rule))
        const allResolved = results.every((r): r is TieResult => r !== null)
        if (!allResolved) continue

        const nextRound = round / 2
        const nextRoundExists = matches.some(m => m.bracket_id === bracket.id && m.round === nextRound)

        if (!nextRoundExists) {
          const winners = results.map(r => r!.winnerId)
          const { slotInserts, matchInserts } = buildRoundInserts(bracket, nextRound, winners)

          if (matchInserts.length > 0) {
            const { data: insertedMatches, error: matchErr } = await supabase.from('matches').insert(matchInserts).select()
            if (!matchErr && insertedMatches) {
              matches = [...matches, ...insertedMatches]
              changed = true
              totalChanges++
            }
          }
          if (slotInserts.length > 0) {
            const { data: insertedSlots, error: slotErr } = await supabase.from('bracket_slots').insert(slotInserts).select()
            if (!slotErr && insertedSlots) {
              slots = [...slots, ...insertedSlots]
            }
          }
        }

        // Route this round's losers into any bracket waiting on them
        const losers = results.map(r => r!.loserId)
        if (losers.some(Boolean)) {
          const loserBracket = brackets.find(b =>
            b.feed_from_type === 'bracket_round_losers' &&
            b.feed_from_config?.bracket_id === bracket.id &&
            b.feed_from_config?.round === round
          )
          if (loserBracket) {
            const alreadyPopulated = matches.some(m => m.bracket_id === loserBracket.id)
            if (!alreadyPopulated) {
              const lRound = losers.length / 2
              const { slotInserts, matchInserts } = buildRoundInserts(loserBracket, lRound, losers)

              if (matchInserts.length > 0) {
                const { data: insertedMatches, error: matchErr } = await supabase.from('matches').insert(matchInserts).select()
                if (!matchErr && insertedMatches) {
                  matches = [...matches, ...insertedMatches]
                  changed = true
                  totalChanges++
                }
              }
              if (slotInserts.length > 0) {
                const { data: insertedSlots, error: slotErr } = await supabase.from('bracket_slots').insert(slotInserts).select()
                if (!slotErr && insertedSlots) {
                  slots = [...slots, ...insertedSlots]
                }
              }
            }
          }
        }
      }
    }
  }

  return totalChanges
}

/** Map of group finishing position -> brackets that qualify for it, with theme info */
export function getQualificationMap(brackets: any[]): Map<number, { name: string; theme: ReturnType<typeof bracketTheme> }[]> {
  const map = new Map<number, { name: string; theme: ReturnType<typeof bracketTheme> }[]>()
  brackets.forEach((bracket, i) => {
    if (bracket.feed_from_type !== 'group_positions') return
    const positions: number[] = bracket.feed_from_config?.positions ?? []
    const theme = bracketTheme(i)
    positions.forEach(pos => {
      const entry = map.get(pos) ?? []
      entry.push({ name: bracket.name, theme })
      map.set(pos, entry)
    })
  })
  return map
}
