'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card } from '@/components/ui/card'

const schema = z.object({
  displayName: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Enter a valid email'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
})

type FormData = z.infer<typeof schema>

export function SignupForm() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  })

  async function onSubmit(data: FormData) {
    setLoading(true)
    const supabase = createClient()
    const { data: signUpData, error } = await supabase.auth.signUp({
      email: data.email,
      password: data.password,
      options: {
        data: { display_name: data.displayName },
        emailRedirectTo: `${process.env.NEXT_PUBLIC_SITE_URL}/auth/callback`,
      },
    })

    if (error) {
      toast.error(error.message)
      setLoading(false)
      return
    }

    // Supabase returns success with no error for signUp() against an email that's
    // already registered (it deliberately doesn't reveal which, to avoid leaking
    // who has an account) — an empty identities array is how it signals this.
    if (signUpData.user && signUpData.user.identities?.length === 0) {
      toast.error('An account with this email already exists. Try logging in instead.')
      setLoading(false)
      return
    }

    if (signUpData.session) {
      // Email confirmation is off for this project — already signed in.
      toast.success('Account created!')
      router.push('/dashboard')
    } else {
      // Confirmation required — there's no session yet, so /dashboard would just
      // bounce back to /login. Send them there directly with the real next step.
      toast.success('Account created! Check your email to confirm, then log in.')
      router.push('/login')
    }
    setLoading(false)
  }

  return (
    <Card className="p-8">
      <div className="mb-6">
        <h1 className="text-xl font-bold text-gray-900 mb-1">Create your account</h1>
        <p className="text-sm text-gray-500">Free during open beta — no card required</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
        <Input
          label="Your name"
          placeholder="Alex Johnson"
          error={errors.displayName?.message}
          {...register('displayName')}
        />
        <Input
          label="Email"
          type="email"
          placeholder="alex@example.com"
          error={errors.email?.message}
          {...register('email')}
        />
        <Input
          label="Password"
          type="password"
          placeholder="Minimum 8 characters"
          error={errors.password?.message}
          {...register('password')}
        />
        <Button type="submit" loading={loading} className="mt-2 w-full">
          Create account
        </Button>
      </form>

      <p className="text-center text-sm text-gray-500 mt-6">
        Already have an account?{' '}
        <Link href="/login" className="text-emerald-600 hover:underline font-medium">
          Log in
        </Link>
      </p>
    </Card>
  )
}