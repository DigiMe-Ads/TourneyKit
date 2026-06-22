import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import { LiveTournamentView } from '@/components/tournament/live-tournament-view'
import type { Metadata } from 'next'

interface Props { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const supabase = await createClient()
  const { data } = await supabase
    .from('tournaments')
    .select('name, description')
    .eq('slug', slug)
    .eq('is_public', true)
    .single()
  if (!data) return { title: 'Tournament not found' }
  return {
    title: data.name,
    description: data.description ?? `Live standings and brackets for ${data.name}`,
    openGraph: {
      title: data.name,
      description: data.description ?? `Follow ${data.name} live on TourneyKit`,
    },
  }
}

export default async function PublicTournamentPage({ params }: Props) {
  const { slug } = await params
  const supabase = await createClient()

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
    .eq('slug', slug)
    .eq('is_public', true)
    .single()

  if (!tournament) notFound()

  return <LiveTournamentView tournament={tournament} />
}
