import { createClient } from '@/lib/supabase/server'
import { AccountSettings } from '@/components/dashboard/account-settings'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Account settings' }

export default async function SettingsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  const { data: profile } = await supabase
    .from('profiles')
    .select('display_name, avatar_url, subscription_tier, plan_exempt')
    .eq('id', user!.id)
    .single()

  return (
    <div className="max-w-xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-900 mb-8">Account settings</h1>
      <AccountSettings user={{ email: user!.email!, ...profile }} />
    </div>
  )
}