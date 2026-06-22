import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import { TournamentAdmin } from '@/components/tournament/tournament-admin'
import { ExternalLink, Copy } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import Link from 'next/link'
import type { Metadata } from 'next'

interface Props { params: Promise<{ id: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params
  const supabase = await createClient()
  const { data } = await supabase.from('tournaments').select('name').eq('id', id).single()
  return { title: data?.name ?? 'Tournament' }
}

export default async function TournamentAdminPage({ params }: Props) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { data: tournament } = await supabase
    .from('tournaments')
    .select(`
      *,
      teams (*),
      group_stages (*),
      groups (*, group_teams (*, teams (*))),
      brackets (*),
      matches (*),
      bracket_slots (*),
      players (*),
      match_events (*)
    `)
    .eq('id', id)
    .eq('owner_id', user!.id)
    .single()

  if (!tournament) notFound()

  const statusVariant: Record<string, 'warning' | 'success' | 'info'> = {
    draft: 'warning',
    active: 'success',
    completed: 'info',
  }

  const publicUrl = `${process.env.NEXT_PUBLIC_SITE_URL}/t/${tournament.slug}`

  return (
    <div className="max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <h1 className="text-2xl font-bold text-gray-900">{tournament.name}</h1>
            <Badge variant={statusVariant[tournament.status] ?? 'default'}>
              {tournament.status}
            </Badge>
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <span className="font-mono text-xs">{publicUrl}</span>
            <Link href={`/t/${tournament.slug}`} target="_blank">
              <ExternalLink size={14} className="hover:text-emerald-600 transition-colors" />
            </Link>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href={`/t/${tournament.slug}`}
            target="_blank"
            className="flex items-center gap-2 px-3 py-2 text-sm font-medium border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <ExternalLink size={14} />
            Public view
          </Link>
        </div>
      </div>

      <TournamentAdmin tournament={tournament} />
    </div>
  )
}