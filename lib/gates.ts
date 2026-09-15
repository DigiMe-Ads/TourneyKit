import { createClient } from '@/lib/supabase/server'
import type { PlanStatus } from '@/lib/plan-limits'

export async function getPlanStatus(): Promise<PlanStatus> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) return { tier: 'none', exempt: false, isUnlimited: false }

  const { data: profile } = await supabase
    .from('profiles')
    .select('subscription_tier, plan_exempt')
    .eq('id', user.id)
    .single()

  const tier = profile?.subscription_tier ?? 'free'
  const exempt = profile?.plan_exempt ?? false

  return { tier, exempt, isUnlimited: tier === 'pro' || exempt }
}

export async function getActiveTournamentCount(ownerId: string): Promise<number> {
  const supabase = await createClient()
  const { count } = await supabase
    .from('tournaments')
    .select('id', { count: 'exact', head: true })
    .eq('owner_id', ownerId)
    .neq('status', 'completed')

  return count ?? 0
}

export async function requiresPro(): Promise<{ allowed: boolean; tier: string }> {
  const status = await getPlanStatus()
  return { allowed: status.isUnlimited, tier: status.tier }
}
