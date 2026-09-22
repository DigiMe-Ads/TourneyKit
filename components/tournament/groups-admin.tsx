'use client'

import { useState } from 'react'
import { toast } from 'sonner'
import { createClient } from '@/lib/supabase/client'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { useRouter } from 'next/navigation'
import { Plus, X, Shuffle, Trophy } from 'lucide-react'
import { advanceBrackets, getQualificationMap } from '@/lib/bracket-engine'
import { Spinner } from '@/components/ui/spinner'
import { cn } from '@/lib/utils'

interface Props { tournament: any }

function sortStandings(groupTeams: any[]) {
  return groupTeams.slice().sort((a: any, b: any) =>
    b.points - a.points ||
    (b.goal_difference ?? 0) - (a.goal_difference ?? 0) ||
    (b.goals_for ?? 0) - (a.goals_for ?? 0)
  )
}

export function GroupsAdmin({ tournament }: Props) {
  const router = useRouter()
  const [generatingFixtures, setGeneratingFixtures] = useState(false)
  const [advancing, setAdvancing] = useState(false)
  const [assigningGroup, setAssigningGroup] = useState<string | null>(null)
  const [selectedTeam, setSelectedTeam] = useState<Record<string, string>>({})
  const [removing, setRemoving] = useState<string | null>(null)
  const [distributing, setDistributing] = useState(false)

  const groups = tournament.groups ?? []
  const allTeams = tournament.teams ?? []
  const qualMap = getQualificationMap(tournament.brackets ?? [])

  const groupMatches = (tournament.matches ?? []).filter((m: any) => m.group_id)
  const allGroupMatchesCompleted = groupMatches.length > 0 && groupMatches.every((m: any) => m.status === 'completed')
  const feederBrackets = (tournament.brackets ?? []).filter((b: any) => b.feed_from_type === 'group_positions')
  const knockoutPopulated = feederBrackets.length > 0 && feederBrackets.every((b: any) =>
    (tournament.matches ?? []).some((m: any) => m.bracket_id === b.id)
  )

  // Get teams already assigned anywhere
  const assignedTeamIds = new Set(
    groups.flatMap((g: any) =>
      (g.group_teams ?? []).map((gt: any) => gt.team_id)
    )
  )

  // Unassigned teams available to add
  const unassignedTeams = allTeams.filter(
    (t: any) => !assignedTeamIds.has(t.id)
  )

  async function assignTeam(groupId: string) {
    const teamId = selectedTeam[groupId]
    if (!teamId) return
    setAssigningGroup(groupId)
    const supabase = createClient()

    const { error } = await supabase.from('group_teams').insert({
      group_id: groupId,
      team_id: teamId,
      tournament_id: tournament.id,
    })

    if (error) {
      toast.error(error.message)
    } else {
      toast.success('Team assigned')
      setSelectedTeam(prev => ({ ...prev, [groupId]: '' }))
      router.refresh()
    }
    setAssigningGroup(null)
  }

  async function removeTeam(groupTeamId: string) {
    setRemoving(groupTeamId)
    const supabase = createClient()
    const { error } = await supabase
      .from('group_teams')
      .delete()
      .eq('id', groupTeamId)

    if (error) {
      toast.error(error.message)
    } else {
      toast.success('Team removed')
      router.refresh()
    }
    setRemoving(null)
  }

  async function autoDistribute() {
    if (unassignedTeams.length === 0) {
      toast.error('All teams are already assigned')
      return
    }

    setDistributing(true)
    const supabase = createClient()
    const shuffled = [...unassignedTeams].sort(() => Math.random() - 0.5)
    const inserts: any[] = []

    shuffled.forEach((team: any, i: number) => {
      const group = groups[i % groups.length]
      inserts.push({
        group_id: group.id,
        team_id: team.id,
        tournament_id: tournament.id,
      })
    })

    const { error } = await supabase.from('group_teams').insert(inserts)
    if (error) {
      toast.error(error.message)
    } else {
      toast.success(`${inserts.length} teams distributed across groups`)
      router.refresh()
    }
    setDistributing(false)
  }

  async function generateFixtures() {
    setGeneratingFixtures(true)
    const supabase = createClient()
    const insertMatches: any[] = []

    for (const group of groups) {
      const teams = (group.group_teams ?? []).map((gt: any) => gt.team_id)
      if (teams.length < 2) continue

      // Pairs that already have a fixture in this group (either home/away order)
      // — skip them so re-running this after adding a team never duplicates matches.
      const existingPairs = new Set(
        groupMatches
          .filter((m: any) => m.group_id === group.id)
          .map((m: any) => [m.home_team_id, m.away_team_id].sort().join('|'))
      )

      for (let i = 0; i < teams.length; i++) {
        for (let j = i + 1; j < teams.length; j++) {
          const key = [teams[i], teams[j]].sort().join('|')
          if (existingPairs.has(key)) continue
          insertMatches.push({
            tournament_id: tournament.id,
            group_id: group.id,
            home_team_id: teams[i],
            away_team_id: teams[j],
            status: 'scheduled',
          })
        }
      }
    }

    if (insertMatches.length === 0) {
      toast.error(
        groupMatches.length > 0
          ? 'All possible fixtures already exist for these groups'
          : 'Assign at least 2 teams to a group first'
      )
      setGeneratingFixtures(false)
      return
    }

    const { error } = await supabase.from('matches').insert(insertMatches)
    if (error) {
      toast.error(error.message)
    } else {
      toast.success(`${insertMatches.length} fixture${insertMatches.length !== 1 ? 's' : ''} generated`)
      router.refresh()
    }
    setGeneratingFixtures(false)
  }

  async function advanceToKnockout() {
    if (!allGroupMatchesCompleted) {
      toast.error('All group fixtures must be completed before advancing to the knockout stage')
      return
    }

    // Validate every feeder bracket's qualifier count against its configured size
    // *before* writing anything — a mismatch here used to be a cosmetic warning
    // only, which let "Advance to knockout stage" truncate an odd number of
    // qualifiers (silently dropping the last team) or create matches at a round
    // number the bracket-size-derived UI can never render.
    for (const bracket of feederBrackets) {
      if ((tournament.matches ?? []).some((m: any) => m.bracket_id === bracket.id)) continue
      const positions: number[] = bracket.feed_from_config?.positions ?? []
      if (positions.length === 0) continue
      const qualifierCount = positions.length * groups.length
      if (qualifierCount !== bracket.size) {
        toast.error(
          `${bracket.name}: ${groups.length} group${groups.length !== 1 ? 's' : ''} × ${positions.length} position${positions.length !== 1 ? 's' : ''} = ${qualifierCount} qualifiers, but the bracket is set up for ${bracket.size} teams. Fix the qualifying positions or bracket size in the Brackets tab first.`
        )
        return
      }
    }

    setAdvancing(true)
    const supabase = createClient()

    // 1. Lock in final standings for each group
    const standingsByGroup: Record<string, any[]> = {}
    const lockedGroupTeamIds: string[] = []
    for (const group of groups) {
      const sorted = sortStandings(group.group_teams ?? [])
      standingsByGroup[group.id] = sorted
      for (let i = 0; i < sorted.length; i++) {
        const { error } = await supabase
          .from('group_teams')
          .update({ final_position: i + 1 })
          .eq('id', sorted[i].id)
        if (error) {
          toast.error('Failed to lock standings: ' + error.message)
          // Roll back the final_position values this call already set, so a
          // retry doesn't have to guess which groups were already locked.
          if (lockedGroupTeamIds.length > 0) {
            await supabase.from('group_teams').update({ final_position: null }).in('id', lockedGroupTeamIds)
          }
          setAdvancing(false)
          router.refresh()
          return
        }
        lockedGroupTeamIds.push(sorted[i].id)
      }
    }

    // 2. Seed brackets fed directly from group finishing positions
    let populated = 0
    const newMatches: any[] = []
    const newSlots: any[] = []
    for (const bracket of feederBrackets) {
      if ((tournament.matches ?? []).some((m: any) => m.bracket_id === bracket.id)) continue

      const positions: number[] = bracket.feed_from_config?.positions ?? []
      if (positions.length === 0) continue

      const qualifiers = positions.flatMap(pos =>
        groups.map((g: any) => standingsByGroup[g.id]?.[pos - 1]).filter(Boolean)
      )
      if (qualifiers.length < 2) continue

      const n = qualifiers.length
      const round = n / 2

      const slotInserts: any[] = []
      const matchInserts: any[] = []
      for (let i = 0; i < n / 2; i++) {
        const home = qualifiers[i]
        const away = qualifiers[n - 1 - i]
        slotInserts.push(
          { bracket_id: bracket.id, tournament_id: tournament.id, team_id: home.team_id, round, position: i * 2 + 1 },
          { bracket_id: bracket.id, tournament_id: tournament.id, team_id: away.team_id, round, position: i * 2 + 2 },
        )
        matchInserts.push({
          tournament_id: tournament.id,
          bracket_id: bracket.id,
          home_team_id: home.team_id,
          away_team_id: away.team_id,
          round,
          leg: 1,
          status: 'scheduled',
        })
        if (bracket.leg_format === 'home_away') {
          matchInserts.push({
            tournament_id: tournament.id,
            bracket_id: bracket.id,
            home_team_id: away.team_id,
            away_team_id: home.team_id,
            round,
            leg: 2,
            status: 'scheduled',
          })
        }
      }

      const { error: slotError } = await supabase.from('bracket_slots').insert(slotInserts)
      if (slotError) {
        toast.error(`Failed to seed ${bracket.name}: ` + slotError.message)
        setAdvancing(false)
        // Refresh so a retry sees any earlier brackets in this loop that DID get
        // seeded successfully — without this, stale props would make the retry
        // seed those brackets a second time.
        router.refresh()
        return
      }

      const { data: insertedMatches, error: matchError } = await supabase.from('matches').insert(matchInserts).select()
      if (matchError) {
        toast.error(`Failed to create ${bracket.name} fixtures: ` + matchError.message)
        setAdvancing(false)
        router.refresh()
        return
      }

      newMatches.push(...(insertedMatches ?? []))
      newSlots.push(...slotInserts)
      populated++
    }

    if (populated === 0) {
      toast.error('No brackets are waiting on group positions')
    } else {
      await advanceBrackets(supabase, {
        ...tournament,
        matches: [...(tournament.matches ?? []), ...newMatches],
        bracket_slots: [...(tournament.bracket_slots ?? []), ...newSlots],
      })
      toast.success('Knockout stage populated — check the Brackets tab')
      router.refresh()
    }
    setAdvancing(false)
  }

  return (
    <div className="flex flex-col gap-6">

      {/* Actions bar */}
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-2 text-sm text-gray-500">
          <span className="font-medium text-gray-700">{allTeams.length}</span> teams total
          <span className="text-gray-300">·</span>
          <span className="font-medium text-gray-700">{assignedTeamIds.size}</span> assigned
          <span className="text-gray-300">·</span>
          <span className="font-medium text-amber-600">{unassignedTeams.length}</span> unassigned
        </div>
        <div className="flex gap-2">
          {unassignedTeams.length > 0 && (
            <Button variant="secondary" size="sm" onClick={autoDistribute} loading={distributing}>
              <Shuffle size={14} />
              Auto-distribute
            </Button>
          )}
          <Button
            variant="secondary"
            size="sm"
            onClick={generateFixtures}
            loading={generatingFixtures}
          >
            {groupMatches.length > 0 ? 'Add missing fixtures' : 'Generate fixtures'}
          </Button>
          {feederBrackets.length > 0 && (
            knockoutPopulated ? (
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-lg">
                <Trophy size={14} />
                Knockout stage populated
              </span>
            ) : (
              <Button
                size="sm"
                onClick={advanceToKnockout}
                loading={advancing}
                disabled={!allGroupMatchesCompleted}
                title={!allGroupMatchesCompleted ? 'Complete all group fixtures first' : undefined}
              >
                <Trophy size={14} />
                Advance to knockout stage
              </Button>
            )
          )}
        </div>
      </div>

      {/* Unassigned teams warning */}
      {unassignedTeams.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
          <p className="text-sm font-medium text-amber-800 mb-2">
            {unassignedTeams.length} unassigned team{unassignedTeams.length !== 1 ? 's' : ''}
          </p>
          <div className="flex flex-wrap gap-2">
            {unassignedTeams.map((t: any) => (
              <span key={t.id} className="text-xs bg-amber-100 text-amber-700 px-2 py-1 rounded-md font-medium">
                {t.name}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Group cards */}
      <div className="grid md:grid-cols-2 gap-4">
        {groups.map((group: any) => {
          const groupTeams = (group.group_teams ?? [])
            .slice()
            .sort((a: any, b: any) =>
              b.points - a.points ||
              (b.goal_difference ?? 0) - (a.goal_difference ?? 0)
            )

          // Teams not yet in THIS group (but might be in another)
          const availableForGroup = allTeams.filter(
            (t: any) => !assignedTeamIds.has(t.id)
          )

          return (
            <Card key={group.id}>
              {/* Group header */}
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-gray-900">{group.name}</h3>
                <span className="text-xs text-gray-400">{groupTeams.length} teams</span>
              </div>

              {/* Standings table */}
              {groupTeams.length > 0 ? (
                <table className="w-full text-sm mb-4">
                  <thead>
                    <tr className="text-xs text-gray-400 border-b border-gray-100">
                      <th className="text-left pb-2 font-medium">Team</th>
                      <th className="text-center pb-2 font-medium w-8">P</th>
                      <th className="text-center pb-2 font-medium w-8">W</th>
                      <th className="text-center pb-2 font-medium w-8">D</th>
                      <th className="text-center pb-2 font-medium w-8">L</th>
                      <th className="text-center pb-2 font-medium w-10">GD</th>
                      <th className="text-center pb-2 font-medium w-10">Pts</th>
                      <th className="w-6" />
                    </tr>
                  </thead>
                  <tbody>
                    {groupTeams.map((gt: any, i: number) => {
                      const quals = qualMap.get(i + 1) ?? []
                      return (
                      <tr key={gt.id} className={cn(
                        'border-b border-gray-50 last:border-0 group/row',
                        quals.length > 0 && `border-l-2 ${quals[0].theme.border}`
                      )}>
                        <td className="py-2 flex items-center gap-2">
                          <span className={`w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                            i === 0 ? 'bg-emerald-100 text-emerald-700' :
                            i === 1 ? 'bg-blue-100 text-blue-700' :
                            i === groupTeams.length - 1 ? 'bg-red-100 text-red-500' :
                            'bg-gray-100 text-gray-500'
                          }`}>{i + 1}</span>
                          <span className="truncate">{gt.teams?.name ?? '—'}</span>
                          {quals.map(q => (
                            <span key={q.name} className={cn('text-[10px] font-semibold px-1.5 py-0.5 rounded-full shrink-0', q.theme.badge)}>
                              → {q.name}
                            </span>
                          ))}
                        </td>
                        <td className="text-center py-2 text-gray-500">{gt.played}</td>
                        <td className="text-center py-2 text-gray-500">{gt.won}</td>
                        <td className="text-center py-2 text-gray-500">{gt.drawn}</td>
                        <td className="text-center py-2 text-gray-500">{gt.lost}</td>
                        <td className="text-center py-2 text-gray-500">
                          {gt.goal_difference >= 0 ? `+${gt.goal_difference}` : gt.goal_difference}
                        </td>
                        <td className="text-center py-2 font-semibold">{gt.points}</td>
                        <td className="text-center py-2">
                          <button
                            onClick={() => removeTeam(gt.id)}
                            disabled={removing === gt.id || gt.played > 0}
                            title={gt.played > 0 ? 'Cannot remove — team has played matches' : 'Remove from group'}
                            className={cn(
                              'text-gray-300 hover:text-red-500 disabled:opacity-20 disabled:cursor-not-allowed transition-all',
                              removing === gt.id ? 'opacity-100' : 'opacity-0 group-hover/row:opacity-100'
                            )}
                          >
                            {removing === gt.id ? <Spinner size={14} /> : <X size={14} />}
                          </button>
                        </td>
                      </tr>
                      )
                    })}
                  </tbody>
                </table>
              ) : (
                <p className="text-sm text-gray-400 mb-4">No teams assigned yet.</p>
              )}

              {/* Add team to group */}
              {availableForGroup.length > 0 ? (
                <div className="flex gap-2 pt-3 border-t border-gray-100">
                  <select
                    value={selectedTeam[group.id] ?? ''}
                    onChange={e => setSelectedTeam(prev => ({ ...prev, [group.id]: e.target.value }))}
                    className="flex-1 text-sm border border-gray-200 rounded-lg px-3 py-1.5 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  >
                    <option value="">Add a team...</option>
                    {availableForGroup.map((t: any) => (
                      <option key={t.id} value={t.id}>{t.name}</option>
                    ))}
                  </select>
                  <Button
                    size="sm"
                    onClick={() => assignTeam(group.id)}
                    disabled={!selectedTeam[group.id]}
                    loading={assigningGroup === group.id}
                  >
                    <Plus size={14} />
                    Add
                  </Button>
                </div>
              ) : (
                <div className="pt-3 border-t border-gray-100">
                  <p className="text-xs text-gray-400">
                    {allTeams.length === 0
                      ? 'No teams in this tournament yet.'
                      : 'All teams are assigned to groups.'}
                  </p>
                </div>
              )}
            </Card>
          )
        })}
      </div>
    </div>
  )
}