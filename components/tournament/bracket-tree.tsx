'use client'

import { Trophy, ChevronRight, Pencil } from 'lucide-react'
import { cn } from '@/lib/utils'
import {
  bracketRounds,
  groupIntoTies,
  getTieResult,
  roundLabel,
  scoreFor,
  type Tie,
  type TieResult,
} from '@/lib/bracket-engine'

const CARD_W = 188
const CARD_H_SINGLE = 78
const CARD_H_LEGS = 100
const ROW_GAP = 28
const CONNECTOR_W = 32
const HEADER_H = 36

interface Theme {
  gradient: string
  text: string
  light: string
  border: string
  badge: string
  line: string
}

interface Props {
  bracket: any
  matches: any[]
  slots: any[]
  teamName: (id: string | null) => string | null
  onEditMatch?: (match: any) => void
  theme: Theme
}

function padTies(ties: Tie[], round: number): Tie[] {
  const padded = [...ties]
  while (padded.length < round) padded.push([])
  return padded.slice(0, round)
}

function TeamRow({ teamId, score, isWinner, isLoser, isBye, teamName }: {
  teamId: string | null
  score: number | null
  isWinner: boolean
  isLoser: boolean
  isBye: boolean
  teamName: (id: string | null) => string | null
}) {
  const name = teamId ? (teamName(teamId) ?? 'Unknown team') : (isBye ? 'Bye' : 'TBD')
  return (
    <div className={cn(
      'flex items-center justify-between px-2.5 py-1.5 text-sm rounded-md',
      isWinner && 'bg-emerald-50 font-semibold text-emerald-900',
      isLoser && 'text-gray-400',
      !isWinner && !isLoser && 'text-gray-700'
    )}>
      <span className="truncate flex items-center gap-1 min-w-0">
        {isWinner && <ChevronRight size={13} className="text-emerald-500 shrink-0" />}
        <span className="truncate">{name}</span>
      </span>
      {score != null && <span className="font-bold tabular-nums shrink-0 ml-2">{score}</span>}
    </div>
  )
}

function SingleMatchCard({ match, result, teamName, onEditMatch }: {
  match: any
  result: TieResult | null
  teamName: (id: string | null) => string | null
  onEditMatch?: (match: any) => void
}) {
  const showScores = match.status === 'completed' && !match.is_bye
  const winnerId = result?.winnerId ?? null
  const clickable = !!onEditMatch && !match.is_bye

  const extra = match.home_pens != null
    ? `${match.home_pens}–${match.away_pens} pens`
    : match.home_score_aet != null
      ? `${match.home_score_aet}–${match.away_score_aet} aet`
      : null

  return (
    <button
      type="button"
      onClick={clickable ? () => onEditMatch!(match) : undefined}
      disabled={!clickable}
      style={{ width: CARD_W, height: CARD_H_SINGLE }}
      className={cn(
        'rounded-lg border border-gray-200 bg-white flex flex-col justify-center overflow-hidden text-left shrink-0',
        clickable && 'hover:border-emerald-300 hover:shadow-sm transition-all cursor-pointer',
        !clickable && 'cursor-default'
      )}
    >
      <TeamRow teamId={match.home_team_id} score={showScores ? match.home_score : null} isWinner={winnerId === match.home_team_id} isLoser={!!winnerId && winnerId !== match.home_team_id} isBye={!!match.is_bye} teamName={teamName} />
      <div className="border-t border-gray-100" />
      <TeamRow teamId={match.away_team_id} score={showScores ? match.away_score : null} isWinner={winnerId === match.away_team_id} isLoser={!!winnerId && winnerId !== match.away_team_id} isBye={!!match.is_bye} teamName={teamName} />
      <div className="h-[18px] px-2.5 text-[10px] text-gray-400 leading-[18px] truncate">
        {extra}
      </div>
    </button>
  )
}

function AggRow({ teamId, agg, isWinner, isLoser, teamName }: {
  teamId: string | null
  agg: number | null
  isWinner: boolean
  isLoser: boolean
  teamName: (id: string | null) => string | null
}) {
  const name = teamId ? (teamName(teamId) ?? 'Unknown team') : 'TBD'
  return (
    <div className={cn(
      'flex items-center justify-between px-2.5 py-1 text-sm rounded-md',
      isWinner && 'bg-emerald-50 font-semibold text-emerald-900',
      isLoser && 'text-gray-400',
      !isWinner && !isLoser && 'text-gray-700'
    )}>
      <span className="truncate flex items-center gap-1 min-w-0">
        {isWinner && <ChevronRight size={13} className="text-emerald-500 shrink-0" />}
        <span className="truncate">{name}</span>
      </span>
      {agg != null && <span className="font-bold tabular-nums shrink-0 ml-2">{agg}</span>}
    </div>
  )
}

function TieTwoLegsCard({ legs, result, teamName, onEditMatch }: {
  legs: any[]
  result: TieResult | null
  teamName: (id: string | null) => string | null
  onEditMatch?: (match: any) => void
}) {
  const [leg1, leg2] = legs
  const teamA = leg1.home_team_id
  const teamB = leg1.away_team_id
  const winnerId = result?.winnerId ?? null

  const leg1A = scoreFor(leg1, teamA)
  const leg1B = scoreFor(leg1, teamB)
  const leg2A = scoreFor(leg2, teamA)
  const leg2B = scoreFor(leg2, teamB)

  const bothDone = leg1.status === 'completed' && leg2.status === 'completed'
  const aggA = bothDone ? (leg1A ?? 0) + (leg2A ?? 0) : null
  const aggB = bothDone ? (leg1B ?? 0) + (leg2B ?? 0) : null

  function legScore(a: number | null, b: number | null) {
    return a != null && b != null ? `${a}–${b}` : '–'
  }

  return (
    <div style={{ width: CARD_W, height: CARD_H_LEGS }} className="rounded-lg border border-gray-200 bg-white flex flex-col justify-center overflow-hidden shrink-0">
      <AggRow teamId={teamA} agg={aggA} isWinner={winnerId === teamA} isLoser={!!winnerId && winnerId !== teamA} teamName={teamName} />
      <div className="border-t border-gray-100" />
      <AggRow teamId={teamB} agg={aggB} isWinner={winnerId === teamB} isLoser={!!winnerId && winnerId !== teamB} teamName={teamName} />
      <div className="flex items-center justify-between px-2.5 h-[22px] text-[10px] text-gray-400">
        <span>L1 {legScore(leg1A, leg1B)} · L2 {legScore(leg2A, leg2B)}</span>
        {onEditMatch && (
          <span className="flex items-center gap-1">
            <button type="button" onClick={() => onEditMatch(leg1)} className="hover:text-emerald-600 flex items-center gap-0.5">
              <Pencil size={10} />1
            </button>
            <button type="button" onClick={() => onEditMatch(leg2)} className="hover:text-emerald-600 flex items-center gap-0.5">
              <Pencil size={10} />2
            </button>
          </span>
        )}
      </div>
    </div>
  )
}

function TbdCard({ height }: { height: number }) {
  return (
    <div style={{ width: CARD_W, height }} className="rounded-lg border border-dashed border-gray-200 bg-gray-50/60 flex flex-col justify-center px-2.5 gap-1 shrink-0">
      <span className="text-xs text-gray-300">TBD</span>
      <div className="border-t border-dashed border-gray-200" />
      <span className="text-xs text-gray-300">TBD</span>
    </div>
  )
}

function TieCard({ tie, cardHeight, awayGoalsRule, teamName, onEditMatch }: {
  tie: Tie
  cardHeight: number
  awayGoalsRule: boolean
  teamName: (id: string | null) => string | null
  onEditMatch?: (match: any) => void
}) {
  if (tie.length === 0) return <TbdCard height={cardHeight} />

  const result = getTieResult(tie, awayGoalsRule)

  if (tie.length === 1) {
    return <SingleMatchCard match={tie[0]} result={result} teamName={teamName} onEditMatch={onEditMatch} />
  }

  return <TieTwoLegsCard legs={tie} result={result} teamName={teamName} onEditMatch={onEditMatch} />
}

function Connectors({ count, slotHeight, color }: { count: number; slotHeight: number; color: string }) {
  if (count < 2) return <div style={{ width: CONNECTOR_W }} className="shrink-0" />
  const totalHeight = count * slotHeight
  const mid = CONNECTOR_W / 2
  const lines: { x1: number; y1: number; x2: number; y2: number }[] = []

  for (let k = 0; k < count / 2; k++) {
    const centerTop = 2 * k * slotHeight + slotHeight / 2
    const centerBottom = (2 * k + 1) * slotHeight + slotHeight / 2
    const nextCenter = (2 * k + 1) * slotHeight
    lines.push({ x1: 0, y1: centerTop, x2: mid, y2: centerTop })
    lines.push({ x1: 0, y1: centerBottom, x2: mid, y2: centerBottom })
    lines.push({ x1: mid, y1: centerTop, x2: mid, y2: centerBottom })
    lines.push({ x1: mid, y1: nextCenter, x2: CONNECTOR_W, y2: nextCenter })
  }

  return (
    <svg width={CONNECTOR_W} height={totalHeight} className="shrink-0" style={{ marginTop: HEADER_H }}>
      {lines.map((l, i) => (
        <line key={i} x1={l.x1} y1={l.y1} x2={l.x2} y2={l.y2} stroke={color} strokeWidth={1.5} />
      ))}
    </svg>
  )
}

export function BracketTree({ bracket, matches, slots, teamName, onEditMatch, theme }: Props) {
  const rounds = bracketRounds(bracket.size)
  const isHomeAway = bracket.leg_format === 'home_away'
  const cardHeight = isHomeAway ? CARD_H_LEGS : CARD_H_SINGLE
  const baseSlot = cardHeight + ROW_GAP

  const columns = rounds.map(round => padTies(groupIntoTies(matches, slots, bracket.id, round), round))

  const finalTie = columns[columns.length - 1]?.[0] ?? []
  const finalResult = finalTie.length > 0 ? getTieResult(finalTie, bracket.away_goals_rule) : null
  const champion = finalResult?.winnerId ?? null
  // The final's single tie fills the whole bracket height, so the champion column
  // uses the same slot height to sit level with the final match card.
  const finalSlotH = baseSlot * Math.pow(2, columns.length - 1)

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-start overflow-x-auto pb-1 -mx-1 px-1">
        {columns.map((ties, i) => {
          const slotH = baseSlot * Math.pow(2, i)
          return (
            <div key={i} className="flex items-start">
              <div className="flex flex-col">
                <div className={cn('text-xs font-semibold uppercase tracking-wide mb-2 px-2.5 py-1 rounded-md w-fit whitespace-nowrap', theme.light, theme.text)}>
                  {roundLabel(rounds[i])}
                </div>
                <div className="flex flex-col">
                  {ties.map((tie, idx) => (
                    <div key={idx} style={{ height: slotH }} className="flex items-center">
                      <TieCard tie={tie} cardHeight={cardHeight} awayGoalsRule={bracket.away_goals_rule} teamName={teamName} onEditMatch={onEditMatch} />
                    </div>
                  ))}
                </div>
              </div>
              {i < columns.length - 1 && <Connectors count={ties.length} slotHeight={slotH} color={theme.line} />}
            </div>
          )
        })}

        {champion && (
          <div className="flex items-start">
            <svg
              width={CONNECTOR_W}
              height={2}
              className="shrink-0"
              style={{ marginTop: HEADER_H + finalSlotH / 2 - 1 }}
            >
              <line x1={0} y1={1} x2={CONNECTOR_W} y2={1} stroke={theme.line} strokeWidth={1.5} />
            </svg>
            <div className="flex flex-col">
              <div className={cn('text-xs font-semibold uppercase tracking-wide mb-2 px-2.5 py-1 rounded-md w-fit whitespace-nowrap', theme.light, theme.text)}>
                Champion
              </div>
              <div style={{ height: finalSlotH }} className="flex items-center">
                <div className={cn('flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r text-white shrink-0', theme.gradient)}>
                  <Trophy size={18} />
                  <span className="text-sm font-semibold whitespace-nowrap">{teamName(champion) ?? 'Champions'} win the {bracket.name}!</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
