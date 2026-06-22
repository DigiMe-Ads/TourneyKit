'use client'

import { Input } from '@/components/ui/input'
import type { WizardData } from './wizard'

interface Props {
  data: WizardData
  update: (partial: Partial<WizardData>) => void
}

export function StepMetadata({ data, update }: Props) {
  return (
    <div className="flex flex-col gap-5">
      <div>
        <h2 className="text-lg font-semibold text-gray-900 mb-0.5">Tournament details</h2>
        <p className="text-sm text-gray-500">Basic information about your tournament.</p>
      </div>

      <Input
        label="Tournament name"
        placeholder="Copa del Sol 2026"
        value={data.name}
        onChange={e => update({ name: e.target.value })}
        hint="This will appear on the public page and in the share link."
      />

      <div className="flex flex-col gap-1.5">
        <label className="text-sm font-medium text-gray-700">Description (optional)</label>
        <textarea
          rows={3}
          placeholder="Annual 5-a-side tournament hosted by Colombo FC..."
          value={data.description}
          onChange={e => update({ description: e.target.value })}
          className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200 bg-white text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent resize-none"
        />
      </div>

      <Input
        label="Start date (optional)"
        type="date"
        value={data.startDate}
        onChange={e => update({ startDate: e.target.value })}
      />

      <div className="flex flex-col gap-3 pt-2">
        <label className="text-sm font-medium text-gray-700">Options</label>

        <label className="flex items-start gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={data.isPublic}
            onChange={e => update({ isPublic: e.target.checked })}
            className="mt-0.5 accent-emerald-600"
          />
          <div>
            <p className="text-sm font-medium text-gray-800">Public tournament</p>
            <p className="text-xs text-gray-500">Anyone with the link can view standings and brackets without an account.</p>
          </div>
        </label>

        <label className="flex items-start gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={data.playerStatsEnabled}
            onChange={e => update({ playerStatsEnabled: e.target.checked })}
            className="mt-0.5 accent-emerald-600"
          />
          <div>
            <p className="text-sm font-medium text-gray-800">Enable player stats</p>
            <p className="text-xs text-gray-500">Track goal scorers, assists, and cards. Adds a stats tab to the public view.</p>
          </div>
        </label>
      </div>
    </div>
  )
}