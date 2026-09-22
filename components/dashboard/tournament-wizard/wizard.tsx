'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { createClient } from '@/lib/supabase/client'
import { generateSlug } from '@/lib/utils'
import { StepMetadata } from './step-metadata'
import { StepGroups } from './step-groups'
import { StepBrackets } from './step-brackets'
import { StepTeams } from './step-teams'
import { cn } from '@/lib/utils'

const STEPS = ['Details', 'Groups', 'Brackets', 'Teams']

export type GroupConfig = {
  id: string
  name: string
  teamCount: number
}

export type BracketConfig = {
  id: string
  name: string
  feedFromType: 'group_positions' | 'bracket_round_losers' | 'manual'
  feedFromConfig: Record<string, unknown>
  legFormat: 'single' | 'home_away'
  extraTime: boolean
  penalties: boolean
  awayGoalsRule: boolean
  size: number
  displayOrder: number
}

export type WizardData = {
  name: string
  description: string
  startDate: string
  isPublic: boolean
  playerStatsEnabled: boolean
  groups: GroupConfig[]
  brackets: BracketConfig[]
  teams: { name: string }[]
}

const defaultData: WizardData = {
  name: '',
  description: '',
  startDate: '',
  isPublic: true,
  playerStatsEnabled: false,
  groups: [{ id: crypto.randomUUID(), name: 'Group A', teamCount: 4 }],
  brackets: [
    {
      id: crypto.randomUUID(),
      name: 'Cup',
      feedFromType: 'group_positions',
      feedFromConfig: { positions: [1, 2] },
      legFormat: 'single',
      extraTime: true,
      penalties: true,
      awayGoalsRule: false,
      size: 8,
      displayOrder: 0,
    },
  ],
  teams: [],
}

interface TournamentWizardProps {
  isUnlimited: boolean
}

export function TournamentWizard({ isUnlimited }: TournamentWizardProps) {
  const router = useRouter()
  const [step, setStep] = useState(0)
  const [data, setData] = useState<WizardData>(defaultData)
  const [saving, setSaving] = useState(false)

  function update(partial: Partial<WizardData>) {
    setData(prev => ({ ...prev, ...partial }))
  }

  const nameMissing = data.name.trim() === ''

  async function handleSubmit() {
    if (nameMissing) { toast.error('Give your tournament a name first'); setStep(0); return }
    setSaving(true)
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { toast.error('Not authenticated'); setSaving(false); return }

    const slug = generateSlug(data.name)

    // 1. Create tournament
    const { data: tournament, error: tErr } = await supabase
      .from('tournaments')
      .insert({
        owner_id: user.id,
        name: data.name,
        slug,
        description: data.description || null,
        start_date: data.startDate || null,
        is_public: data.isPublic,
        player_stats_enabled: data.playerStatsEnabled,
        status: 'draft',
      })
      .select('id')
      .single()

    if (tErr || !tournament) {
      toast.error(tErr?.message || 'Failed to create tournament')
      setSaving(false)
      return
    }

    const tid = tournament.id

    // Steps 2-5 have no database transaction to wrap them in, so a failure partway
    // through would otherwise leave an empty, broken tournament behind — occupying
    // the Free plan's one-active-tournament slot until someone notices and deletes
    // it by hand. `fail` deletes that tournament (cascading to anything already
    // created under it) before surfacing the original error, so a failed attempt
    // leaves nothing behind to clean up.
    async function fail(message: string) {
      await supabase.from('tournaments').delete().eq('id', tid)
      toast.error(message)
      setSaving(false)
    }

    // 2. Create group stage
    const { data: groupStage, error: gsErr } = await supabase
      .from('group_stages')
      .insert({ tournament_id: tid, name: 'Group Stage' })
      .select('id')
      .single()

    if (gsErr || !groupStage) {
      await fail(gsErr?.message || 'Failed to create group stage')
      return
    }

    // 3. Create groups
    if (data.groups.length > 0) {
      const { error: gErr } = await supabase.from('groups').insert(
        data.groups.map((g, i) => ({
          group_stage_id: groupStage.id,
          tournament_id: tid,
          name: g.name,
          display_order: i,
        }))
      )
      if (gErr) { await fail(gErr.message || 'Failed to create groups'); return }
    }

    // 4. Create brackets
    if (data.brackets.length > 0) {
      const { error: bErr } = await supabase.from('brackets').insert(
        data.brackets.map(b => ({
          tournament_id: tid,
          name: b.name,
          feed_from_type: b.feedFromType,
          feed_from_config: b.feedFromConfig,
          leg_format: b.legFormat,
          extra_time: b.extraTime,
          penalties: b.penalties,
          away_goals_rule: b.awayGoalsRule,
          size: b.size,
          display_order: b.displayOrder,
        }))
      )
      if (bErr) { await fail(bErr.message || 'Failed to create brackets'); return }
    }

    // 5. Create teams
    if (data.teams.length > 0) {
      const { error: teamErr } = await supabase.from('teams').insert(
        data.teams.map(t => ({ tournament_id: tid, name: t.name }))
      )
      if (teamErr) { await fail(teamErr.message || 'Failed to add teams'); return }
    }

    toast.success('Tournament created!')
    router.push(`/dashboard/${tid}`)
  }

  const stepProps = { data, update, isUnlimited }

  return (
    <div>
      {/* Step indicator */}
      <div className="flex items-center gap-0 mb-8">
        {STEPS.map((label, i) => (
          <div key={label} className="flex items-center flex-1 last:flex-none">
            <div className="flex items-center gap-2">
              <div className={cn(
                'w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold transition-colors',
                i < step ? 'bg-emerald-600 text-white' :
                i === step ? 'bg-emerald-600 text-white ring-4 ring-emerald-100' :
                'bg-gray-100 text-gray-400'
              )}>
                {i < step ? '✓' : i + 1}
              </div>
              <span className={cn(
                'text-sm font-medium hidden sm:block',
                i === step ? 'text-gray-900' : 'text-gray-400'
              )}>{label}</span>
            </div>
            {i < STEPS.length - 1 && (
              <div className={cn(
                'flex-1 h-px mx-3 transition-colors',
                i < step ? 'bg-emerald-600' : 'bg-gray-200'
              )} />
            )}
          </div>
        ))}
      </div>

      {/* Step content */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6 md:p-8 mb-6">
        {step === 0 && <StepMetadata {...stepProps} />}
        {step === 1 && <StepGroups {...stepProps} />}
        {step === 2 && <StepBrackets {...stepProps} />}
        {step === 3 && <StepTeams {...stepProps} />}
      </div>

      {/* Navigation */}
      <div className="flex justify-between">
        <button
          onClick={() => setStep(s => s - 1)}
          disabled={step === 0}
          className="px-4 py-2 text-sm font-medium text-gray-600 hover:text-gray-900 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
        >
          ← Back
        </button>
        {step < STEPS.length - 1 ? (
          <button
            onClick={() => setStep(s => s + 1)}
            disabled={step === 0 && nameMissing}
            title={step === 0 && nameMissing ? 'Give your tournament a name first' : undefined}
            className="px-5 py-2 text-sm font-medium bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            Continue →
          </button>
        ) : (
          <button
            onClick={handleSubmit}
            disabled={saving || nameMissing}
            title={nameMissing ? 'Give your tournament a name first' : undefined}
            className="px-5 py-2 text-sm font-medium bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 disabled:opacity-60 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
          >
            {saving && <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />}
            {saving ? 'Creating...' : 'Create tournament'}
          </button>
        )}
      </div>
    </div>
  )
}