import type { Metadata } from 'next'
import { TournamentWizard } from '@/components/dashboard/tournament-wizard/wizard'

export const metadata: Metadata = { title: 'New tournament' }

export default function NewTournamentPage() {
  return (
    <div className="max-w-3xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Create a tournament</h1>
        <p className="text-sm text-gray-500 mt-1">Set up your groups, brackets, and teams step by step.</p>
      </div>
      <TournamentWizard />
    </div>
  )
}