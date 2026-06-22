'use client'

import { useState } from 'react'
import { toast } from 'sonner'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { buildRoundInserts, advanceBrackets } from '@/lib/bracket-engine'

interface Props {
  bracket: any
  tournament: any
}

export function BracketSeed({ bracket, tournament }: Props) {
  const router = useRouter()
  const [selections, setSelections] = useState<Record<number, string>>({})
  const [saving, setSaving] = useState(false)

  const teams = tournament.teams ?? []
  const rows = bracket.size / 2
  const usedIds = new Set(Object.values(selections).filter(Boolean))

  function setSlot(index: number, value: string) {
    setSelections(prev => ({ ...prev, [index]: value }))
  }

  function renderSelect(index: number) {
    return (
      <select
        value={selections[index] ?? ''}
        onChange={e => setSlot(index, e.target.value)}
        className="flex-1 text-sm border border-gray-200 rounded-lg px-2.5 py-1.5 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
      >
        <option value="">— Bye / TBD —</option>
        {teams
          .filter((t: any) => t.id === selections[index] || !usedIds.has(t.id))
          .map((t: any) => (
            <option key={t.id} value={t.id}>{t.name}</option>
          ))}
      </select>
    )
  }

  async function generate() {
    const teamIds: (string | null)[] = []
    for (let i = 0; i < bracket.size; i++) {
      teamIds.push(selections[i] || null)
    }
    if (teamIds.every(t => t === null)) {
      toast.error('Assign at least one team')
      return
    }

    setSaving(true)
    const supabase = createClient()
    const { slotInserts, matchInserts } = buildRoundInserts(bracket, bracket.size / 2, teamIds)

    if (slotInserts.length > 0) {
      const { error } = await supabase.from('bracket_slots').insert(slotInserts)
      if (error) {
        toast.error('Failed to seed bracket: ' + error.message)
        setSaving(false)
        return
      }
    }

    let insertedMatches: any[] = []
    if (matchInserts.length > 0) {
      const { data, error } = await supabase.from('matches').insert(matchInserts).select()
      if (error) {
        toast.error('Failed to create fixtures: ' + error.message)
        setSaving(false)
        return
      }
      insertedMatches = data ?? []
    }

    await advanceBrackets(supabase, {
      ...tournament,
      matches: [...(tournament.matches ?? []), ...insertedMatches],
      bracket_slots: [...(tournament.bracket_slots ?? []), ...slotInserts],
    })

    toast.success(`${bracket.name} seeded`)
    setSaving(false)
    router.refresh()
  }

  return (
    <div className="flex flex-col gap-3">
      <p className="text-xs text-gray-500">
        Manually assign teams to {bracket.name}&apos;s first round. Leave a slot as &ldquo;Bye / TBD&rdquo; if there&apos;s no team for that position.
      </p>
      <div className="flex flex-col gap-2">
        {Array.from({ length: rows }).map((_, row) => (
          <div key={row} className="flex items-center gap-2">
            <span className="text-xs text-gray-400 w-5 text-right shrink-0">{row + 1}</span>
            {renderSelect(row * 2)}
            <span className="text-xs text-gray-300 shrink-0">vs</span>
            {renderSelect(row * 2 + 1)}
          </div>
        ))}
      </div>
      <div>
        <Button size="sm" onClick={generate} loading={saving}>Generate fixtures</Button>
      </div>
    </div>
  )
}
