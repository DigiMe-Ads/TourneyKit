import type { Metadata } from 'next'
import Link from 'next/link'
import { Lock } from 'lucide-react'
import { TournamentWizard } from '@/components/dashboard/tournament-wizard/wizard'
import { Button } from '@/components/ui/button'
import { createClient } from '@/lib/supabase/server'
import { getPlanStatus, getActiveTournamentCount } from '@/lib/gates'

export const metadata: Metadata = { title: 'New tournament' }

export default async function NewTournamentPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  const planStatus = await getPlanStatus()
  const activeCount = user ? await getActiveTournamentCount(user.id) : 0
  const limitReached = !planStatus.isUnlimited && activeCount >= 1

  return (
    <div className="max-w-3xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Create a tournament</h1>
        <p className="text-sm text-gray-500 mt-1">Set up your groups, brackets, and teams step by step.</p>
      </div>
      {limitReached ? (
        <div className="flex flex-col items-center justify-center text-center border border-dashed border-gray-200 rounded-2xl bg-white py-16 px-6">
          <div className="w-14 h-14 bg-amber-100 rounded-2xl flex items-center justify-center mb-4">
            <Lock size={22} className="text-amber-600" />
          </div>
          <h2 className="font-semibold text-gray-900 mb-2">Free plan limit reached</h2>
          <p className="text-sm text-gray-500 mb-6 max-w-sm">
            The Free plan allows 1 active tournament at a time. Mark your current tournament as completed, or upgrade to Pro for unlimited tournaments.
          </p>
          <div className="flex gap-3">
            <Link href="/dashboard"><Button variant="secondary">Back to dashboard</Button></Link>
            <Link href="/pricing"><Button>View Pro plan</Button></Link>
          </div>
        </div>
      ) : (
        <TournamentWizard isUnlimited={planStatus.isUnlimited} />
      )}
    </div>
  )
}
