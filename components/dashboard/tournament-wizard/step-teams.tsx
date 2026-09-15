'use client'

import { useState } from 'react'
import { Plus, Trash2, Upload } from 'lucide-react'
import { toast } from 'sonner'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { FREE_PLAN_LIMITS } from '@/lib/plan-limits'
import type { WizardData } from './wizard'

interface Props {
  data: WizardData
  update: (partial: Partial<WizardData>) => void
  isUnlimited: boolean
}

export function StepTeams({ data, update, isUnlimited }: Props) {
  const [newName, setNewName] = useState('')
  const totalSlots = data.groups.reduce((sum, g) => sum + g.teamCount, 0)
  const maxTeams = isUnlimited ? Infinity : FREE_PLAN_LIMITS.maxTeamsPerTournament
  const atTeamCap = data.teams.length >= maxTeams

  function addTeam() {
    const trimmed = newName.trim()
    if (!trimmed) return
    if (atTeamCap) {
      toast.error(`Free plan allows a maximum of ${FREE_PLAN_LIMITS.maxTeamsPerTournament} teams per tournament.`)
      return
    }
    update({ teams: [...data.teams, { name: trimmed }] })
    setNewName('')
  }

  function removeTeam(i: number) {
    update({ teams: data.teams.filter((_, idx) => idx !== i) })
  }

  function handleCSV(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = ev => {
      const text = ev.target?.result as string
      const names = text.split('\n')
        .map(l => l.split(',')[0].replace(/"/g, '').trim())
        .filter(Boolean)
      const room = maxTeams - data.teams.length
      const toAdd = isUnlimited ? names : names.slice(0, Math.max(0, room))
      if (!isUnlimited && toAdd.length < names.length) {
        toast.error(`Only added ${toAdd.length} of ${names.length} teams — Free plan allows a maximum of ${FREE_PLAN_LIMITS.maxTeamsPerTournament} teams per tournament.`)
      }
      update({ teams: [...data.teams, ...toAdd.map(name => ({ name }))] })
    }
    reader.readAsText(file)
    e.target.value = ''
  }

  const remaining = totalSlots - data.teams.length
  const isOver = remaining < 0

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h2 className="text-lg font-semibold text-gray-900 mb-0.5">Add teams</h2>
        <p className="text-sm text-gray-500">
          You have {totalSlots} total group slots across {data.groups.length} group{data.groups.length !== 1 ? 's' : ''}.
          You can also add teams later.
        </p>
      </div>

      {/* Slot indicator */}
      <div className={`rounded-xl p-4 text-sm font-medium ${isOver ? 'bg-red-50 text-red-700 border border-red-200' : 'bg-emerald-50 text-emerald-700 border border-emerald-200'}`}>
        {data.teams.length} / {totalSlots} team slots filled
        {isOver && ' — you have more teams than slots. Adjust your groups or remove teams.'}
        {!isOver && remaining > 0 && ` — ${remaining} slot${remaining !== 1 ? 's' : ''} remaining`}
        {!isOver && remaining === 0 && ' — all slots filled!'}
      </div>

      {/* Add team input */}
      <div className="flex gap-2">
        <Input
          placeholder="Team name..."
          value={newName}
          onChange={e => setNewName(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addTeam() } }}
          className="flex-1"
        />
        <Button onClick={addTeam} disabled={!newName.trim() || atTeamCap} size="md">
          <Plus size={16} />
          Add
        </Button>
      </div>

      {!isUnlimited && (
        <p className="text-xs text-gray-400">
          Free plan: up to {FREE_PLAN_LIMITS.maxTeamsPerTournament} teams per tournament. Upgrade to Pro for unlimited teams.
        </p>
      )}

      {/* CSV import */}
      <div>
        <label className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700 cursor-pointer w-fit transition-colors">
          <Upload size={14} />
          Import from CSV (one team name per row)
          <input type="file" accept=".csv,.txt" className="hidden" onChange={handleCSV} />
        </label>
      </div>

      {/* Team list */}
      {data.teams.length > 0 && (
        <div className="flex flex-col gap-1.5">
          {data.teams.map((team, i) => (
            <div key={i} className="flex items-center justify-between px-4 py-2.5 bg-gray-50 rounded-lg border border-gray-100">
              <div className="flex items-center gap-3">
                <span className="text-xs font-mono text-gray-400 w-5">{i + 1}</span>
                <span className="text-sm text-gray-800">{team.name}</span>
              </div>
              <button
                onClick={() => removeTeam(i)}
                className="text-gray-300 hover:text-red-500 transition-colors"
              >
                <Trash2 size={14} />
              </button>
            </div>
          ))}
        </div>
      )}

      {data.teams.length === 0 && (
        <p className="text-sm text-gray-400 text-center py-8">
          No teams added yet. You can add them now or after creating the tournament.
        </p>
      )}
    </div>
  )
}