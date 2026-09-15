'use client'

import { Plus, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { FREE_PLAN_LIMITS } from '@/lib/plan-limits'
import type { WizardData, GroupConfig } from './wizard'

interface Props {
  data: WizardData
  update: (partial: Partial<WizardData>) => void
  isUnlimited: boolean
}

function updateGroup(groups: GroupConfig[], id: string, patch: Partial<GroupConfig>): GroupConfig[] {
  return groups.map(g => g.id === id ? { ...g, ...patch } : g)
}

export function StepGroups({ data, update, isUnlimited }: Props) {
  const { groups } = data
  const totalTeams = groups.reduce((sum, g) => sum + g.teamCount, 0)
  const atGroupCap = !isUnlimited && groups.length >= FREE_PLAN_LIMITS.maxGroupsPerTournament
  const atTeamCap = !isUnlimited && totalTeams >= FREE_PLAN_LIMITS.maxTeamsPerTournament

  function addGroup() {
    if (atGroupCap || atTeamCap) return
    const letter = String.fromCharCode(65 + groups.length)
    update({
      groups: [...groups, {
        id: crypto.randomUUID(),
        name: `Group ${letter}`,
        teamCount: 3,
      }],
    })
  }

  function maxTeamCountFor(group: GroupConfig): number {
    if (isUnlimited) return 8
    const others = totalTeams - group.teamCount
    return Math.max(3, Math.min(8, FREE_PLAN_LIMITS.maxTeamsPerTournament - others))
  }

  function removeGroup(id: string) {
    if (groups.length <= 1) return
    update({ groups: groups.filter(g => g.id !== id) })
  }

  function patchGroup(id: string, patch: Partial<GroupConfig>) {
    update({ groups: updateGroup(groups, id, patch) })
  }

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h2 className="text-lg font-semibold text-gray-900 mb-0.5">Group stage setup</h2>
        <p className="text-sm text-gray-500">
          Define your groups. Each group can have a different number of teams.
        </p>
      </div>

      <div className="flex flex-col gap-3">
        {groups.map((group, i) => (
          <div key={group.id} className="flex items-center gap-3 p-4 bg-gray-50 rounded-xl border border-gray-200">
            <div className="w-8 h-8 bg-emerald-100 rounded-lg flex items-center justify-center text-sm font-bold text-emerald-700 shrink-0">
              {String.fromCharCode(65 + i)}
            </div>
            <div className="flex-1 min-w-0">
              <Input
                placeholder="Group name"
                value={group.name}
                onChange={e => patchGroup(group.id, { name: e.target.value })}
                className="h-8 text-sm"
              />
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <span className="text-xs text-gray-500 hidden sm:block">Teams:</span>
              <select
                value={group.teamCount}
                onChange={e => patchGroup(group.id, { teamCount: Number(e.target.value) })}
                className="text-sm border border-gray-200 rounded-lg px-2 py-1.5 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                {[3, 4, 5, 6, 7, 8].filter(n => n <= maxTeamCountFor(group)).map(n => (
                  <option key={n} value={n}>{n}</option>
                ))}
              </select>
            </div>
            <button
              onClick={() => removeGroup(group.id)}
              disabled={groups.length <= 1}
              className="text-gray-300 hover:text-red-500 disabled:opacity-20 disabled:cursor-not-allowed transition-colors shrink-0"
            >
              <Trash2 size={16} />
            </button>
          </div>
        ))}
      </div>

      <Button
        variant="secondary"
        size="sm"
        onClick={addGroup}
        disabled={atGroupCap || atTeamCap}
        className="self-start"
      >
        <Plus size={15} />
        Add group
      </Button>

      <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 text-sm text-emerald-800">
        <span className="font-semibold">{groups.length} group{groups.length !== 1 ? 's' : ''}</span>
        {' · '}
        <span className="font-semibold">{totalTeams} total team slots</span>
        <p className="text-xs text-emerald-600 mt-1">You will assign teams to groups in the final step.</p>
      </div>

      {!isUnlimited && (
        <p className="text-xs text-gray-400">
          Free plan: up to {FREE_PLAN_LIMITS.maxGroupsPerTournament} groups and {FREE_PLAN_LIMITS.maxTeamsPerTournament} teams total. Upgrade to Pro for unlimited groups and teams.
        </p>
      )}
    </div>
  )
}