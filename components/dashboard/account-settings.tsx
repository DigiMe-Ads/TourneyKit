'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

interface Props {
  user: {
    email: string
    display_name?: string | null
    subscription_tier?: string | null
    plan_exempt?: boolean | null
  }
}

const profileSchema = z.object({ displayName: z.string().min(2, 'At least 2 characters') })
const passwordSchema = z.object({
  password: z.string().min(8, 'At least 8 characters'),
  confirm: z.string(),
}).refine(d => d.password === d.confirm, { message: 'Passwords do not match', path: ['confirm'] })

type ProfileData = z.infer<typeof profileSchema>
type PasswordData = z.infer<typeof passwordSchema>

export function AccountSettings({ user }: Props) {
  const [profileLoading, setProfileLoading] = useState(false)
  const [passwordLoading, setPasswordLoading] = useState(false)

  const profileForm = useForm<ProfileData>({
    resolver: zodResolver(profileSchema),
    defaultValues: { displayName: user.display_name ?? '' },
  })

  const passwordForm = useForm<PasswordData>({
    resolver: zodResolver(passwordSchema),
  })

  async function updateProfile(data: ProfileData) {
    setProfileLoading(true)
    const supabase = createClient()
    const { data: { user: authUser } } = await supabase.auth.getUser()
    const { error } = await supabase
      .from('profiles')
      .update({ display_name: data.displayName })
      .eq('id', authUser!.id)
    setProfileLoading(false)
    error ? toast.error(error.message) : toast.success('Profile updated')
  }

  async function updatePassword(data: PasswordData) {
    setPasswordLoading(true)
    const supabase = createClient()
    const { error } = await supabase.auth.updateUser({ password: data.password })
    setPasswordLoading(false)
    if (error) { toast.error(error.message); return }
    toast.success('Password updated')
    passwordForm.reset()
  }

  return (
    <div className="flex flex-col gap-6">

      {/* Plan */}
      <Card>
        <CardHeader>
          <CardTitle>Plan</CardTitle>
        </CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <Badge variant={user.subscription_tier === 'pro' || user.plan_exempt ? 'success' : 'default'} className="mb-1">
              {user.subscription_tier === 'pro' ? 'Pro' : user.plan_exempt ? 'Free (unlimited)' : 'Free'}
            </Badge>
            <p className="text-sm text-gray-500">
              {user.subscription_tier === 'pro'
                ? 'You have full access to all features.'
                : user.plan_exempt
                ? 'Your account was created before Free plan limits took effect, so it keeps unrestricted access.'
                : 'Free plan: 1 active tournament, a single Cup bracket, up to 4 groups and 16 teams.'}
            </p>
          </div>
          <Button variant="secondary" size="sm" disabled>
            Billing coming soon
          </Button>
        </div>
      </Card>

      {/* Profile */}
      <Card>
        <CardHeader>
          <CardTitle>Profile</CardTitle>
        </CardHeader>
        <form onSubmit={profileForm.handleSubmit(updateProfile)} className="flex flex-col gap-4">
          <Input
            label="Display name"
            error={profileForm.formState.errors.displayName?.message}
            {...profileForm.register('displayName')}
          />
          <Input label="Email" value={user.email} disabled hint="Email changes are not yet supported." />
          <div className="flex justify-end">
            <Button type="submit" size="sm" loading={profileLoading}>Save profile</Button>
          </div>
        </form>
      </Card>

      {/* Password */}
      <Card>
        <CardHeader>
          <CardTitle>Change password</CardTitle>
        </CardHeader>
        <form onSubmit={passwordForm.handleSubmit(updatePassword)} className="flex flex-col gap-4">
          <Input
            label="New password"
            type="password"
            error={passwordForm.formState.errors.password?.message}
            {...passwordForm.register('password')}
          />
          <Input
            label="Confirm new password"
            type="password"
            error={passwordForm.formState.errors.confirm?.message}
            {...passwordForm.register('confirm')}
          />
          <div className="flex justify-end">
            <Button type="submit" size="sm" loading={passwordLoading}>Update password</Button>
          </div>
        </form>
      </Card>

    </div>
  )
}