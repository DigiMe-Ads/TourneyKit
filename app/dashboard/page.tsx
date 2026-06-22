import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { TournamentCard } from '@/components/dashboard/tournament-card'
import { Plus, Trophy } from 'lucide-react'

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { data: tournaments } = await supabase
    .from('tournaments')
    .select('id, name, slug, status, sport_type, start_date, is_public, created_at')
    .eq('owner_id', user!.id)
    .order('created_at', { ascending: false })

  return (
    <div className="max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">My tournaments</h1>
          <p className="text-sm text-gray-500 mt-1">
            {tournaments?.length ?? 0} tournament{tournaments?.length !== 1 ? 's' : ''}
          </p>
        </div>
        <Link href="/dashboard/new">
          <Button>
            <Plus size={16} />
            New tournament
          </Button>
        </Link>
      </div>

      {tournaments && tournaments.length > 0 ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {tournaments.map(t => (
            <TournamentCard key={t.id} tournament={t} />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-24 text-center border border-dashed border-gray-200 rounded-2xl bg-white">
          <div className="w-14 h-14 bg-emerald-100 rounded-2xl flex items-center justify-center mb-4">
            <Trophy size={24} className="text-emerald-600" />
          </div>
          <h2 className="font-semibold text-gray-900 mb-2">No tournaments yet</h2>
          <p className="text-sm text-gray-500 mb-6 max-w-xs">
            Create your first tournament and get a public link to share with players and spectators.
          </p>
          <Link href="/dashboard/new">
            <Button>
              <Plus size={16} />
              Create tournament
            </Button>
          </Link>
        </div>
      )}
    </div>
  )
}