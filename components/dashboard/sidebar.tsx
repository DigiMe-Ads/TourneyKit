'use client'

import Link from 'next/link'
import { useState } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { cn } from '@/lib/utils'
import { createClient } from '@/lib/supabase/client'
import { Trophy, LayoutDashboard, Plus, Settings, LogOut, User } from 'lucide-react'
import { toast } from 'sonner'
import { Badge } from '@/components/ui/badge'
import { Spinner } from '@/components/ui/spinner'
import { ThemeToggle } from '@/components/theme-toggle'

interface SidebarProps {
  user: {
    email: string
    display_name?: string | null
    avatar_url?: string | null
    subscription_tier?: string | null
  }
}

const navItems = [
  { href: '/dashboard', label: 'My tournaments', icon: LayoutDashboard, exact: true },
  { href: '/dashboard/new', label: 'New tournament', icon: Plus },
]

export function Sidebar({ user }: SidebarProps) {
  const pathname = usePathname()
  const router = useRouter()
  const [signingOut, setSigningOut] = useState(false)

  async function handleSignOut() {
    if (signingOut) return
    setSigningOut(true)
    const supabase = createClient()
    const { error } = await supabase.auth.signOut()
    setSigningOut(false)
    if (error) { toast.error(error.message); return }
    toast.success('Signed out')
    router.push('/')
    router.refresh()
  }

  return (
    <aside className="w-60 shrink-0 bg-white border-r border-gray-200 flex flex-col min-h-screen sticky top-0">
      {/* Logo */}
      <div className="px-5 py-5 border-b border-gray-100 flex items-center justify-between gap-2">
        <Link href="/" className="flex items-center gap-2 font-semibold text-gray-900 min-w-0">
          <div className="w-7 h-7 bg-emerald-600 rounded-lg flex items-center justify-center shrink-0">
            <Trophy size={14} className="text-white" />
          </div>
          TourneyKit
        </Link>
        <ThemeToggle />
      </div>

      {/* Nav */}
      <nav className="flex-1 p-3 flex flex-col gap-1">
        {navItems.map(({ href, label, icon: Icon, exact }) => {
          const active = exact ? pathname === href : pathname.startsWith(href)
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                'flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-colors',
                active
                  ? 'bg-emerald-50 text-emerald-700 font-medium'
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
              )}
            >
              <Icon size={16} />
              {label}
            </Link>
          )
        })}
      </nav>

      {/* User */}
      <div className="p-3 border-t border-gray-100">
        <div className="flex items-center gap-2.5 px-3 py-2 mb-1">
          <div className="w-7 h-7 bg-gray-200 rounded-full flex items-center justify-center shrink-0">
            {user.avatar_url
              ? <img src={user.avatar_url} alt="" className="w-7 h-7 rounded-full object-cover" />
              : <User size={14} className="text-gray-500" />
            }
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-medium text-gray-900 truncate">
              {user.display_name || user.email}
            </p>
            <Badge variant={user.subscription_tier === 'pro' ? 'success' : 'default'} className="text-[10px] px-1.5 py-0">
              {user.subscription_tier === 'pro' ? 'Pro' : 'Free'}
            </Badge>
          </div>
        </div>
        <Link
          href="/dashboard/settings"
          className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-gray-600 hover:bg-gray-50 hover:text-gray-900 transition-colors"
        >
          <Settings size={16} />
          Settings
        </Link>
        <button
          onClick={handleSignOut}
          disabled={signingOut}
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-gray-600 hover:bg-gray-50 hover:text-red-600 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {signingOut ? <Spinner size={16} /> : <LogOut size={16} />}
          Sign out
        </button>
      </div>
    </aside>
  )
}