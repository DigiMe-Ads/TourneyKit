'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { createClient } from '@/lib/supabase/client'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { MatchEditorModal } from './match-editor'
import { BracketTree } from './bracket-tree'
import { BracketSeed } from './bracket-seed'
import { bracketTheme, bracketIcon } from '@/lib/bracket-engine'
import { cn } from '@/lib/utils'

const MAX_QUALIFYING_POSITION = 8

interface Props { tournament: any }

function QualifyingPositionsEditor({ bracket, groupCount, onSaved }: {
  bracket: any
  groupCount: number
  onSaved: () => void
}) {
  const [positions, setPositions] = useState<number[]>(bracket.feed_from_config?.positions ?? [])
  const [saving, setSaving] = useState(false)
  const dirty = JSON.stringify(positions) !== JSON.stringify(bracket.feed_from_config?.positions ?? [])
  const qualifierCount = positions.length * groupCount

  function toggle(pos: number) {
    setPositions(prev =>
      prev.includes(pos) ? prev.filter(p => p !== pos) : [...prev, pos].sort((a, b) => a - b)
    )
  }

  async function save() {
    setSaving(true)
    const supabase = createClient()
    const { error } = await supabase
      .from('brackets')
      .update({ feed_from_config: { ...bracket.feed_from_config, positions } })
      .eq('id', bracket.id)

    if (error) {
      toast.error('Failed to save qualifying positions: ' + error.message)
    } else {
      toast.success('Qualifying positions updated')
      onSaved()
    }
    setSaving(false)
  }

  return (
    <div className="flex flex-col gap-2">
      <p className="text-xs text-gray-500">
        Which group finish positions feed into <span className="font-medium text-gray-700">{bracket.name}</span>?
      </p>
      <div className="flex flex-wrap gap-2">
        {Array.from({ length: MAX_QUALIFYING_POSITION }, (_, i) => i + 1).map(pos => {
          const active = positions.includes(pos)
          return (
            <button
              key={pos}
              type="button"
              onClick={() => toggle(pos)}
              className={cn(
                'w-9 h-9 rounded-lg text-sm font-semibold border transition-colors',
                active
                  ? 'bg-emerald-600 text-white border-emerald-600'
                  : 'bg-white text-gray-600 border-gray-200 hover:border-emerald-400'
              )}
            >
              {pos}
            </button>
          )
        })}
      </div>
      <p className={cn('text-xs', qualifierCount !== bracket.size ? 'text-amber-600' : 'text-gray-400')}>
        {groupCount} group{groupCount !== 1 ? 's' : ''} × {positions.length} position{positions.length !== 1 ? 's' : ''} = {qualifierCount} qualifier{qualifierCount !== 1 ? 's' : ''}
        {qualifierCount !== bracket.size && ` — doesn't match the ${bracket.size}-team bracket size`}
      </p>
      <Button size="sm" onClick={save} loading={saving} disabled={!dirty || positions.length === 0} className="self-start">
        Save positions
      </Button>
    </div>
  )
}

export function BracketsAdmin({ tournament }: Props) {
  const router = useRouter()
  const [editingMatch, setEditingMatch] = useState<any | null>(null)
  const brackets = tournament.brackets ?? []
  const groupCount = (tournament.groups ?? []).length

  function teamName(id: string | null) {
    if (!id) return null
    for (const g of tournament.groups ?? []) {
      const gt = g.group_teams?.find((t: any) => t.team_id === id)
      if (gt) return gt.teams?.name
    }
    return tournament.teams?.find((t: any) => t.id === id)?.name ?? null
  }

  if (brackets.length === 0) {
    return (
      <div className="text-center py-16 text-gray-400">
        No brackets configured for this tournament.
      </div>
    )
  }

  function close() {
    setEditingMatch(null)
  }

  function saved() {
    setEditingMatch(null)
    router.refresh()
  }

  return (
    <div className="flex flex-col gap-5">
      {brackets.map((bracket: any, i: number) => {
        const matches = (tournament.matches ?? []).filter((m: any) => m.bracket_id === bracket.id)
        const theme = bracketTheme(i)
        const Icon = bracketIcon(bracket.name)

        let feedDescription = ''
        if (bracket.feed_from_type === 'group_positions') feedDescription = 'Group stage positions'
        else if (bracket.feed_from_type === 'bracket_round_losers') feedDescription = 'Another bracket — round losers'
        else feedDescription = 'Manual seeding'

        // Brackets whose feed config is unset can never auto-populate — fall back to manual seeding
        const canAutoPopulate = bracket.feed_from_type === 'group_positions'
          ? (bracket.feed_from_config?.positions?.length ?? 0) > 0
          : bracket.feed_from_type === 'bracket_round_losers'
            ? !!(bracket.feed_from_config?.bracket_id && bracket.feed_from_config?.round)
            : false

        return (
          <Card key={bracket.id} padding="none" className="overflow-hidden">
            <div className={cn('flex items-center justify-between gap-3 px-5 py-3.5 bg-gradient-to-r text-white', theme.gradient)}>
              <div className="flex items-center gap-2.5">
                <Icon size={18} />
                <h3 className="font-semibold">{bracket.name}</h3>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="outline" className="border-white/40 text-white">{bracket.size} teams</Badge>
                <span className="text-xs text-white/80 capitalize">
                  {bracket.leg_format === 'home_away' ? 'H&A' : 'Single leg'}
                </span>
              </div>
            </div>

            <div className="p-5">
              <div className="text-xs text-gray-500 mb-4">
                <span className="font-medium">Teams from: </span>
                {feedDescription}
              </div>

              {matches.length > 0 ? (
                <BracketTree
                  bracket={bracket}
                  matches={tournament.matches ?? []}
                  slots={tournament.bracket_slots ?? []}
                  teamName={teamName}
                  onEditMatch={setEditingMatch}
                  theme={theme}
                />
              ) : bracket.feed_from_type === 'group_positions' ? (
                <div className="flex flex-col gap-3">
                  <QualifyingPositionsEditor
                    bracket={bracket}
                    groupCount={groupCount}
                    onSaved={() => router.refresh()}
                  />
                  {canAutoPopulate && (
                    <p className="text-xs text-gray-400">
                      Bracket will populate once the group stage is complete — use "Advance to knockout stage" in the Groups tab.
                    </p>
                  )}
                </div>
              ) : canAutoPopulate && bracket.feed_from_type === 'bracket_round_losers' ? (
                <p className="text-xs text-gray-400">
                  Bracket will populate once qualifying rounds complete.
                </p>
              ) : (
                <BracketSeed bracket={bracket} tournament={tournament} />
              )}
            </div>
          </Card>
        )
      })}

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
