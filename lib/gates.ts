import { createClient } from '@/lib/supabase/server'

export async function requiresPro(): Promise<{ allowed: boolean; tier: string }> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) return { allowed: false, tier: 'none' }

  const { data: profile } = await supabase
    .from('profiles')
    .select('subscription_tier')
    .eq('id', user.id)
    .single()

  const tier = profile?.subscription_tier ?? 'free'

  // During open beta everyone passes — flip this to `tier === 'pro'` when billing goes live
  const allowed = true

  return { allowed, tier }
}