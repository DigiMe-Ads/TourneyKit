'use client'

import { useState } from 'react'
import { toast } from 'sonner'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Modal } from '@/components/ui/modal'
import { Badge } from '@/components/ui/badge'
import { Calendar, MapPin, Pencil, X } from 'lucide-react'
import { Spinner } from '@/components/ui/spinner'
import { toDatetimeLocal, formatKickoff } from '@/lib/utils'
import { advanceBrackets } from '@/lib/bracket-engine'

export function FixtureRow({ match, teamName, onEdit, groupLabel }: {
  match: any
  teamName: (id: string | null) => string | null
  onEdit: () => void
  groupLabel?: string
}) {
  const kickoff = formatKickoff(match.scheduled_at)

  return (
    <button
      onClick={onEdit}
      className="group w-full flex flex-col gap-1.5 py-2.5 px-2 -mx-2 rounded-lg border-b border-gray-50 last:border-0 hover:bg-gray-50 transition-colors text-left"
    >
      <div className="flex items-center gap-3">
        <span className="text-sm text-gray-700 truncate text-right flex-1">{teamName(match.home_team_id) ?? 'TBD'}</span>
        {match.status === 'completed' ? (
          <span className="text-sm font-semibold tabular-nums bg-gray-100 px-2.5 py-0.5 rounded-md shrink-0">
            {match.home_score} – {match.away_score}
          </span>
        ) : (
          <span className="text-xs text-gray-300 px-2 shrink-0">vs</span>
        )}
        <span className="text-sm text-gray-700 truncate flex-1">{teamName(match.away_team_id) ?? 'TBD'}</span>
        <Pencil size={13} className="text-gray-300 group-hover:text-emerald-600 transition-colors shrink-0" />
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
    </button>
  )
}

function TeamEventsPanel({ teamId, teamName, players, matchId, tournamentId, events, onChange }: {
  teamId: string
  teamName: string | null
  players: any[]
  matchId: string
  tournamentId: string
  events: any[]
  onChange: (events: any[]) => void
}) {
  const [scorer, setScorer] = useState('')
  const [assister, setAssister] = useState('')
  const [cardPlayer, setCardPlayer] = useState('')
  const [cardType, setCardType] = useState<'yellow_card' | 'red_card'>('yellow_card')
  const [savingGoal, setSavingGoal] = useState(false)
  const [savingCard, setSavingCard] = useState(false)
  const [removing, setRemoving] = useState<string | null>(null)

  const teamPlayers = players.filter(p => p.team_id === teamId)

  function playerName(id: string) {
    return players.find(p => p.id === id)?.name ?? '—'
  }

  async function addGoal() {
    if (!scorer) return
    setSavingGoal(true)
    const supabase = createClient()
    const { data, error } = await supabase.from('match_events').insert({
      tournament_id: tournamentId,
      match_id: matchId,
      team_id: teamId,
      player_id: scorer,
      assist_player_id: assister || null,
      type: 'goal',
    }).select().single()
    if (error) {
      toast.error('Failed to record goal: ' + error.message)
    } else {
      onChange([...events, data])
      setScorer('')
      setAssister('')
    }
    setSavingGoal(false)
  }

  async function addCard() {
    if (!cardPlayer) return
    setSavingCard(true)
    const supabase = createClient()
    const { data, error } = await supabase.from('match_events').insert({
      tournament_id: tournamentId,
      match_id: matchId,
      team_id: teamId,
      player_id: cardPlayer,
      type: cardType,
    }).select().single()
    if (error) {
      toast.error('Failed to record card: ' + error.message)
    } else {
      onChange([...events, data])
      setCardPlayer('')
    }
    setSavingCard(false)
  }

  async function removeEvent(id: string) {
    setRemoving(id)
    const supabase = createClient()
    const { error } = await supabase.from('match_events').delete().eq('id', id)
    if (error) {
      toast.error('Failed to remove event: ' + error.message)
    } else {
      onChange(events.filter(e => e.id !== id))
    }
    setRemoving(null)
  }

  return (
    <div className="flex flex-col gap-2 flex-1 min-w-0">
      <p className="text-xs font-semibold text-gray-700 truncate">{teamName ?? 'Team'}</p>

      {events.length > 0 && (
        <ul className="flex flex-col gap-1">
          {events.map(e => (
            <li key={e.id} className="flex items-center justify-between gap-2 text-xs bg-gray-50 rounded-md px-2 py-1">
              <span className="truncate">
                {e.type === 'goal' && <>⚽ {playerName(e.player_id)}{e.assist_player_id && ` (assist: ${playerName(e.assist_player_id)})`}</>}
                {e.type === 'yellow_card' && <>🟨 {playerName(e.player_id)}</>}
                {e.type === 'red_card' && <>🟥 {playerName(e.player_id)}</>}
              </span>
              <button
                onClick={() => removeEvent(e.id)}
                disabled={removing === e.id}
                className="text-gray-300 hover:text-red-500 disabled:opacity-30 transition-colors shrink-0"
              >
                {removing === e.id ? <Spinner size={12} /> : <X size={12} />}
              </button>
            </li>
          ))}
        </ul>
      )}

      {teamPlayers.length === 0 ? (
        <p className="text-xs text-gray-400">No players yet — add a roster in the Stats tab.</p>
      ) : (
        <>
          <div className="flex gap-1.5">
            <select
              value={scorer}
              onChange={e => setScorer(e.target.value)}
              className="flex-1 min-w-0 text-xs border border-gray-200 rounded-md px-1.5 py-1 bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
            >
              <option value="">Scorer...</option>
              {teamPlayers.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
            <select
              value={assister}
              onChange={e => setAssister(e.target.value)}
              className="flex-1 min-w-0 text-xs border border-gray-200 rounded-md px-1.5 py-1 bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
            >
              <option value="">No assist</option>
              {teamPlayers.filter(p => p.id !== scorer).map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
            <button
              onClick={addGoal}
              disabled={!scorer || savingGoal}
              className="flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-md bg-emerald-600 text-white disabled:opacity-40 hover:bg-emerald-700 transition-colors shrink-0"
            >
              {savingGoal ? <Spinner size={12} /> : '⚽'} Add
            </button>
          </div>

          <div className="flex gap-1.5">
            <select
              value={cardPlayer}
              onChange={e => setCardPlayer(e.target.value)}
              className="flex-1 min-w-0 text-xs border border-gray-200 rounded-md px-1.5 py-1 bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
            >
              <option value="">Player...</option>
              {teamPlayers.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
            <select
              value={cardType}
              onChange={e => setCardType(e.target.value as 'yellow_card' | 'red_card')}
              className="text-xs border border-gray-200 rounded-md px-1.5 py-1 bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
            >
              <option value="yellow_card">Yellow</option>
              <option value="red_card">Red</option>
            </select>
            <button
              onClick={addCard}
              disabled={!cardPlayer || savingCard}
              className="flex items-center justify-center gap-1 text-xs font-medium px-2 py-1 rounded-md bg-amber-500 text-white disabled:opacity-40 hover:bg-amber-600 transition-colors shrink-0"
            >
              {savingCard && <Spinner size={12} />} Add
            </button>
          </div>
        </>
      )}
    </div>
  )
}

function MatchEventsEditor({ match, tournament }: { match: any; tournament: any }) {
  const [events, setEvents] = useState<any[]>(
    (tournament.match_events ?? []).filter((e: any) => e.match_id === match.id)
  )

  if (!match.home_team_id || !match.away_team_id) return null

  function teamName(id: string | null) {
    if (!id) return null
    for (const g of tournament.groups ?? []) {
      const gt = g.group_teams?.find((t: any) => t.team_id === id)
      if (gt) return gt.teams?.name
    }
    return tournament.teams?.find((t: any) => t.id === id)?.name ?? null
  }

  return (
    <div className="flex flex-col gap-3 pt-1 border-t border-gray-100">
      <p className="text-sm font-medium text-gray-700">Match events</p>
      <div className="flex gap-4">
        <TeamEventsPanel
          teamId={match.home_team_id}
          teamName={teamName(match.home_team_id)}
          players={tournament.players ?? []}
          matchId={match.id}
          tournamentId={tournament.id}
          events={events.filter(e => e.team_id === match.home_team_id)}
          onChange={updated => setEvents(prev => [...prev.filter(e => e.team_id !== match.home_team_id), ...updated])}
        />
        <TeamEventsPanel
          teamId={match.away_team_id}
          teamName={teamName(match.away_team_id)}
          players={tournament.players ?? []}
          matchId={match.id}
          tournamentId={tournament.id}
          events={events.filter(e => e.team_id === match.away_team_id)}
          onChange={updated => setEvents(prev => [...prev.filter(e => e.team_id !== match.away_team_id), ...updated])}
        />
      </div>
    </div>
  )
}

export function MatchEditorModal({ match, homeTeamName, awayTeamName, tournament, onClose, onSaved }: {
  match: any
  homeTeamName: string | null
  awayTeamName: string | null
  tournament?: any
  onClose: () => void
  onSaved: () => void
}) {
  const [home, setHome] = useState(match.home_score?.toString() ?? '')
  const [away, setAway] = useState(match.away_score?.toString() ?? '')
  const [homeAet, setHomeAet] = useState(match.home_score_aet?.toString() ?? '')
  const [awayAet, setAwayAet] = useState(match.away_score_aet?.toString() ?? '')
  const [homePens, setHomePens] = useState(match.home_pens?.toString() ?? '')
  const [awayPens, setAwayPens] = useState(match.away_pens?.toString() ?? '')
  const [scheduledAt, setScheduledAt] = useState(toDatetimeLocal(match.scheduled_at))
  const [venue, setVenue] = useState(match.venue ?? '')
  const [saving, setSaving] = useState(false)

  const bracket = tournament?.brackets?.find((b: any) => b.id === match.bracket_id)
  const isDraw = home !== '' && away !== '' && Number(home) === Number(away)
  const showAet = !!match.bracket_id && isDraw && !!bracket?.extra_time
  const aetEntered = homeAet !== '' && awayAet !== ''
  const aetIsDraw = aetEntered && Number(homeAet) === Number(awayAet)
  const stillDraw = showAet ? (aetEntered ? aetIsDraw : true) : isDraw
  const showPens = !!match.bracket_id && !!bracket?.penalties && stillDraw
  const hasScores = home !== '' && away !== ''
  // Clearing both fields on an already-completed match doesn't touch the saved
  // result or standings (there's no supported "undo" path here) — block Save
  // and say so, instead of letting it look like the save silently did nothing.
  const clearingCompletedResult = match.status === 'completed' && !hasScores

  async function save() {
    if (clearingCompletedResult) return
    setSaving(true)
    const supabase = createClient()

    if (hasScores && match.group_id) {
      // Must run before updating the match row so it can reverse the previous result
      const { error: rpcError } = await supabase.rpc('update_group_standings', {
        p_match_id: match.id,
        p_home_score: Number(home),
        p_away_score: Number(away),
      })
      if (rpcError) {
        toast.error('Failed to update standings: ' + rpcError.message)
        setSaving(false)
        return
      }
    }

    const updates: Record<string, any> = {
      scheduled_at: scheduledAt ? new Date(scheduledAt).toISOString() : null,
      venue: venue.trim() || null,
    }
    if (hasScores) {
      updates.home_score = Number(home)
      updates.away_score = Number(away)
      updates.status = 'completed'
      // Always set these (not just when the AET/pens inputs are showing) so that
      // correcting a previously-drawn score back to a decisive result clears any
      // stale extra-time/penalty scores left over from before the correction,
      // instead of leaving them stuck on the fixture.
      updates.home_score_aet = showAet && homeAet !== '' ? Number(homeAet) : null
      updates.away_score_aet = showAet && awayAet !== '' ? Number(awayAet) : null
      updates.home_pens = showPens && homePens !== '' ? Number(homePens) : null
      updates.away_pens = showPens && awayPens !== '' ? Number(awayPens) : null
    }

    const { error } = await supabase.from('matches').update(updates).eq('id', match.id)
    if (error) {
      toast.error('Failed to save fixture: ' + error.message)
      setSaving(false)
      return
    }

    if (hasScores && match.bracket_id && tournament) {
      const updatedMatch = { ...match, ...updates }
      const updatedMatches = (tournament.matches ?? []).map((m: any) => m.id === match.id ? updatedMatch : m)
      await advanceBrackets(supabase, { ...tournament, matches: updatedMatches })
    }

    toast.success('Fixture updated')
    setSaving(false)
    onSaved()
  }

  return (
    <Modal open onClose={onClose} title="Match details" size={tournament?.player_stats_enabled ? 'md' : 'sm'}>
      <div className="flex flex-col gap-5">
        <div className="flex items-center justify-center gap-3">
          <p className="flex-1 text-sm font-semibold text-gray-900 text-right truncate">{homeTeamName ?? 'TBD'}</p>
          <div className="flex items-center gap-2 shrink-0">
            <input
              type="number"
              min={0}
              value={home}
              onChange={e => setHome(e.target.value)}
              placeholder="–"
              className="w-14 h-14 text-center text-xl font-bold border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
            <span className="text-gray-300 font-semibold">–</span>
            <input
              type="number"
              min={0}
              value={away}
              onChange={e => setAway(e.target.value)}
              placeholder="–"
              className="w-14 h-14 text-center text-xl font-bold border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>
          <p className="flex-1 text-sm font-semibold text-gray-900 truncate">{awayTeamName ?? 'TBD'}</p>
        </div>

        {showAet && (
          <div className="flex items-center justify-center gap-3">
            <p className="flex-1 text-xs text-gray-400 text-right uppercase tracking-wide">After extra time</p>
            <div className="flex items-center gap-2 shrink-0">
              <input
                type="number"
                min={0}
                value={homeAet}
                onChange={e => setHomeAet(e.target.value)}
                placeholder="–"
                className="w-10 h-10 text-center text-sm font-semibold border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
              <span className="text-gray-300 font-semibold text-xs">–</span>
              <input
                type="number"
                min={0}
                value={awayAet}
                onChange={e => setAwayAet(e.target.value)}
                placeholder="–"
                className="w-10 h-10 text-center text-sm font-semibold border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
            <p className="flex-1 text-xs text-gray-400 uppercase tracking-wide">AET</p>
          </div>
        )}

        {showPens && (
          <div className="flex items-center justify-center gap-3">
            <p className="flex-1 text-xs text-gray-400 text-right uppercase tracking-wide">Penalties</p>
            <div className="flex items-center gap-2 shrink-0">
              <input
                type="number"
                min={0}
                value={homePens}
                onChange={e => setHomePens(e.target.value)}
                placeholder="–"
                className="w-10 h-10 text-center text-sm font-semibold border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
              <span className="text-gray-300 font-semibold text-xs">–</span>
              <input
                type="number"
                min={0}
                value={awayPens}
                onChange={e => setAwayPens(e.target.value)}
                placeholder="–"
                className="w-10 h-10 text-center text-sm font-semibold border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
            <p className="flex-1 text-xs text-gray-400 uppercase tracking-wide">Pens</p>
          </div>
        )}

        <Input
          label="Kickoff time"
          type="datetime-local"
          value={scheduledAt}
          onChange={e => setScheduledAt(e.target.value)}
          hint="Optional — shown next to the fixture and used for sorting"
        />

        <Input
          label="Venue"
          placeholder="e.g. Pitch 2, Riverside Park"
          value={venue}
          onChange={e => setVenue(e.target.value)}
          hint="Optional — shown next to the fixture when set"
        />

        {tournament?.player_stats_enabled && (
          <MatchEventsEditor match={match} tournament={tournament} />
        )}

        {clearingCompletedResult && (
          <p className="text-xs text-amber-600 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
            Clearing a completed result isn&apos;t supported here — enter a new score instead, or leave the existing one in place.
          </p>
        )}

        <div className="flex justify-end gap-2 pt-1">
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button onClick={save} loading={saving} disabled={clearingCompletedResult}>Save</Button>
        </div>
      </div>
    </Modal>
  )
}
