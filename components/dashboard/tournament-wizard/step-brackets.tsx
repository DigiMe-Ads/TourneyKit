'use client'

import { Trash2, ChevronDown, ChevronUp } from 'lucide-react'
import { useState } from 'react'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'
import type { WizardData, BracketConfig } from './wizard'

interface Props {
  data: WizardData
  update: (partial: Partial<WizardData>) => void
  isUnlimited: boolean
}

function patchBracket(brackets: BracketConfig[], id: string, patch: Partial<BracketConfig>): BracketConfig[] {
  return brackets.map(b => b.id === id ? { ...b, ...patch } : b)
}

const BRACKET_PRESETS = [
  { name: 'Cup', feedFromType: 'group_positions' as const, feedFromConfig: { positions: [1, 2] }, size: 8 },
  { name: 'Shield', feedFromType: 'group_positions' as const, feedFromConfig: { positions: [3, 4] }, size: 8 },
  { name: 'Plate', feedFromType: 'bracket_round_losers' as const, feedFromConfig: { round: 1 }, size: 8 },
  { name: 'Bowl', feedFromType: 'bracket_round_losers' as const, feedFromConfig: { round: 1 }, size: 4 },
]

export function StepBrackets({ data, update, isUnlimited }: Props) {
  const { brackets, groups } = data
  const [expanded, setExpanded] = useState<string | null>(brackets[0]?.id ?? null)
  const maxGroupSize = Math.max(1, ...groups.map(g => g.teamCount))

  function togglePosition(bracket: BracketConfig, pos: number) {
    const current: number[] = (bracket.feedFromConfig.positions as number[] | undefined) ?? []
    const next = current.includes(pos)
      ? current.filter(p => p !== pos)
      : [...current, pos].sort((a, b) => a - b)
    patch(bracket.id, { feedFromConfig: { ...bracket.feedFromConfig, positions: next } })
  }

  function addBracket(preset?: typeof BRACKET_PRESETS[0]) {
    const newBracket: BracketConfig = {
      id: crypto.randomUUID(),
      name: preset?.name ?? 'New bracket',
      feedFromType: preset?.feedFromType ?? 'group_positions',
      feedFromConfig: preset?.feedFromConfig ?? { positions: [1] },
      legFormat: 'single',
      extraTime: true,
      penalties: true,
      awayGoalsRule: false,
      size: preset?.size ?? 8,
      displayOrder: brackets.length,
    }
    update({ brackets: [...brackets, newBracket] })
    setExpanded(newBracket.id)
  }

  function removeBracket(id: string) {
    if (brackets.length <= 1) return
    update({ brackets: brackets.filter(b => b.id !== id) })
  }

  function patch(id: string, p: Partial<BracketConfig>) {
    update({ brackets: patchBracket(brackets, id, p) })
  }

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h2 className="text-lg font-semibold text-gray-900 mb-0.5">Brackets</h2>
        <p className="text-sm text-gray-500">
          {isUnlimited
            ? 'Define each knockout bracket and where teams come from. Run Cup, Plate, Shield, and Bowl in parallel.'
            : 'Free plan includes a single Cup bracket. Upgrade to Pro for Plate, Shield, Bowl, and parallel brackets.'}
        </p>
      </div>

      {/* Presets */}
      {isUnlimited && (
        <div>
          <p className="text-xs font-medium text-gray-500 mb-2">Quick add</p>
          <div className="flex flex-wrap gap-2">
            {BRACKET_PRESETS.map(p => (
              <button
                key={p.name}
                onClick={() => addBracket(p)}
                className="px-3 py-1.5 text-xs font-medium border border-gray-200 rounded-lg hover:border-emerald-400 hover:text-emerald-700 transition-colors bg-white"
              >
                + {p.name}
              </button>
            ))}
            <button
              onClick={() => addBracket()}
              className="px-3 py-1.5 text-xs font-medium border border-dashed border-gray-300 rounded-lg hover:border-emerald-400 hover:text-emerald-700 transition-colors bg-white"
            >
              + Custom
            </button>
          </div>
        </div>
      )}

      {/* Bracket list */}
      <div className="flex flex-col gap-3">
        {brackets.map((bracket, i) => (
          <div key={bracket.id} className="border border-gray-200 rounded-xl overflow-hidden">
            {/* Header */}
            <div
              role="button"
              tabIndex={0}
              onClick={() => setExpanded(expanded === bracket.id ? null : bracket.id)}
              onKeyDown={e => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault()
                  setExpanded(expanded === bracket.id ? null : bracket.id)
                }
              }}
              className="w-full flex items-center justify-between px-4 py-3 bg-gray-50 hover:bg-gray-100 transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <div className={cn(
                  'w-2 h-2 rounded-full',
                  i === 0 ? 'bg-blue-500' :
                  i === 1 ? 'bg-amber-500' :
                  i === 2 ? 'bg-emerald-500' :
                  'bg-red-400'
                )} />
                <span className="text-sm font-semibold text-gray-900">{bracket.name}</span>
                <span className="text-xs text-gray-400">
                  {bracket.size} teams · {bracket.legFormat === 'home_away' ? 'H&A' : 'single leg'}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={e => { e.stopPropagation(); removeBracket(bracket.id) }}
                  disabled={brackets.length <= 1}
                  className="text-gray-300 hover:text-red-500 disabled:opacity-20 disabled:cursor-not-allowed transition-colors p-1"
                >
                  <Trash2 size={14} />
                </button>
                {expanded === bracket.id ? <ChevronUp size={16} className="text-gray-400" /> : <ChevronDown size={16} className="text-gray-400" />}
              </div>
            </div>

            {/* Expanded config */}
            {expanded === bracket.id && (
              <div className="p-4 flex flex-col gap-4 bg-white">
                <Input
                  label="Bracket name"
                  value={bracket.name}
                  onChange={e => patch(bracket.id, { name: e.target.value })}
                  disabled={!isUnlimited}
                  hint={!isUnlimited ? 'Free plan brackets must be named "Cup". Upgrade to Pro to rename or add more brackets.' : undefined}
                />

                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-sm font-medium text-gray-700">Bracket size</label>
                    <select
                      value={bracket.size}
                      onChange={e => patch(bracket.id, { size: Number(e.target.value) })}
                      className="text-sm border border-gray-200 rounded-lg px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    >
                      {[4, 8, 16, 32].map(n => (
                        <option key={n} value={n}>{n} teams</option>
                      ))}
                    </select>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-sm font-medium text-gray-700">Leg format</label>
                    <select
                      value={bracket.legFormat}
                      onChange={e => patch(bracket.id, { legFormat: e.target.value as 'single' | 'home_away' })}
                      className="text-sm border border-gray-200 rounded-lg px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    >
                      <option value="single">Single leg</option>
                      <option value="home_away">Home & away</option>
                    </select>
                  </div>
                </div>

                {/* Feed from */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-sm font-medium text-gray-700">Teams come from</label>
                  <select
                    value={bracket.feedFromType}
                    onChange={e => patch(bracket.id, {
                      feedFromType: e.target.value as BracketConfig['feedFromType'],
                      feedFromConfig: {},
                    })}
                    className="text-sm border border-gray-200 rounded-lg px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  >
                    <option value="group_positions">Group stage — by finish position</option>
                    <option value="bracket_round_losers">Another bracket — round losers</option>
                    <option value="manual">Manual seeding</option>
                  </select>
                </div>

                {bracket.feedFromType === 'group_positions' && (
                  <div className="flex flex-col gap-2">
                    <label className="text-sm font-medium text-gray-700">Qualifying finish positions</label>
                    <div className="flex flex-wrap gap-2">
                      {Array.from({ length: maxGroupSize }, (_, i) => i + 1).map(pos => {
                        const positions: number[] = (bracket.feedFromConfig.positions as number[] | undefined) ?? []
                        const active = positions.includes(pos)
                        return (
                          <button
                            key={pos}
                            type="button"
                            onClick={() => togglePosition(bracket, pos)}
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
                    {(() => {
                      const positions: number[] = (bracket.feedFromConfig.positions as number[] | undefined) ?? []
                      const qualifierCount = positions.length * groups.length
                      const mismatch = qualifierCount !== bracket.size
                      return (
                        <p className={cn('text-xs', mismatch ? 'text-amber-600' : 'text-gray-500')}>
                          {groups.length} group{groups.length !== 1 ? 's' : ''} × {positions.length} position{positions.length !== 1 ? 's' : ''} = {qualifierCount} qualifier{qualifierCount !== 1 ? 's' : ''}
                          {mismatch && ` — doesn't match the ${bracket.size}-team bracket size above`}
                        </p>
                      )
                    })()}
                  </div>
                )}

                {bracket.feedFromType === 'bracket_round_losers' && (
                  <div className="bg-amber-50 rounded-lg p-3 text-xs text-amber-700">
                    Teams who lose in a specific round of another bracket will feed into this one. You will link the exact bracket and round after creation.
                  </div>
                )}

                {bracket.feedFromType === 'manual' && (
                  <div className="bg-gray-50 rounded-lg p-3 text-xs text-gray-600">
                    You will manually seed teams into this bracket from the tournament admin page.
                  </div>
                )}

                {/* Options */}
                <div className="flex flex-col gap-2 pt-1">
                  <p className="text-sm font-medium text-gray-700">Options</p>
                  {[
                    { key: 'extraTime', label: 'Extra time', desc: 'Play extra time before penalties on draws' },
                    { key: 'penalties', label: 'Penalties', desc: 'Penalty shootout to decide drawn knockout matches' },
                    { key: 'awayGoalsRule', label: 'Away goals rule', desc: 'Away goals count double in H&A ties (deprecated in most competitions)' },
                  ].map(({ key, label, desc }) => (
                    <label key={key} className="flex items-start gap-3 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={bracket[key as keyof BracketConfig] as boolean}
                        onChange={e => patch(bracket.id, { [key]: e.target.checked })}
                        className="mt-0.5 accent-emerald-600"
                      />
                      <div>
                        <p className="text-sm text-gray-800">{label}</p>
                        <p className="text-xs text-gray-500">{desc}</p>
                      </div>
                    </label>
                  ))}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}