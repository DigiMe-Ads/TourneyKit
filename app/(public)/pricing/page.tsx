import type { Metadata } from 'next'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { CheckCircle2, Zap } from 'lucide-react'

export const metadata: Metadata = { title: 'Pricing' }

const freeTier = [
  'Unlimited tournaments',
  'Unlimited groups and teams',
  'All bracket types (Cup, Plate, Shield, Bowl)',
  'Public shareable links',
  'Real-time live updates',
  'Parallel brackets',
  'Home & away legs',
  'Penalty shootout tracking',
]

const proTier = [
  'Everything in Free',
  'Player stats and top scorers',
  'Tournament templates',
  'Co-admin / editor access',
  'Private tournaments with password',
  'Export to PDF and CSV',
  'Priority support',
  'Custom branding (coming soon)',
]

export default function PricingPage() {
  return (
    <div className="py-20 px-4">
      <div className="max-w-4xl mx-auto">

        {/* Header */}
        <div className="text-center mb-14">
          <div className="inline-flex items-center gap-2 bg-emerald-100 text-emerald-700 text-xs font-medium px-3 py-1.5 rounded-full mb-6">
            <Zap size={12} />
            Open beta — everything free until billing launches
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Simple, honest pricing</h1>
          <p className="text-gray-500 text-lg max-w-xl mx-auto">
            TourneyKit is free during open beta. When billing launches, all existing accounts keep full access to the features they used during beta.
          </p>
        </div>

        {/* Plans */}
        <div className="grid md:grid-cols-2 gap-6 mb-14">

          {/* Free */}
          <div className="bg-white rounded-2xl border border-gray-200 p-8">
            <div className="mb-6">
              <h2 className="text-xl font-bold text-gray-900 mb-1">Free</h2>
              <p className="text-gray-500 text-sm">For running occasional tournaments</p>
              <div className="mt-4">
                <span className="text-4xl font-bold text-gray-900">$0</span>
                <span className="text-gray-400 text-sm ml-1">/ month</span>
              </div>
            </div>
            <Link href="/signup">
              <Button variant="secondary" className="w-full mb-8">Get started free</Button>
            </Link>
            <ul className="space-y-3">
              {freeTier.map(item => (
                <li key={item} className="flex items-start gap-2.5 text-sm text-gray-600">
                  <CheckCircle2 size={16} className="text-emerald-500 mt-0.5 shrink-0" />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          {/* Pro */}
          <div className="bg-gray-900 rounded-2xl border border-gray-800 p-8 relative overflow-hidden">
            <div className="absolute top-4 right-4">
              <span className="bg-emerald-500 text-white text-xs font-semibold px-2.5 py-1 rounded-full">
                Coming soon
              </span>
            </div>
            <div className="mb-6">
              <h2 className="text-xl font-bold text-white mb-1">Pro</h2>
              <p className="text-gray-400 text-sm">For clubs, schools, and tournament directors</p>
              <div className="mt-4">
                <span className="text-4xl font-bold text-white">$9</span>
                <span className="text-gray-500 text-sm ml-1">/ month</span>
              </div>
            </div>
            <Button disabled className="w-full mb-8 bg-emerald-600 text-white opacity-60 cursor-not-allowed">
              Billing not yet active
            </Button>
            <ul className="space-y-3">
              {proTier.map(item => (
                <li key={item} className="flex items-start gap-2.5 text-sm text-gray-300">
                  <CheckCircle2 size={16} className="text-emerald-400 mt-0.5 shrink-0" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* FAQ */}
        <div className="border-t border-gray-100 pt-14">
          <h2 className="text-2xl font-bold text-gray-900 mb-8 text-center">Frequently asked questions</h2>
          <div className="grid md:grid-cols-2 gap-8">
            {[
              {
                q: 'Is it really free during beta?',
                a: 'Yes — all features, unlimited tournaments, no card required. When billing launches we will give you advance notice.',
              },
              {
                q: 'What happens to my tournaments when billing starts?',
                a: 'All tournaments you created during beta remain yours and stay accessible. You will not lose any data.',
              },
              {
                q: 'Can multiple people manage a tournament?',
                a: 'Co-admin access is a Pro feature coming soon. During beta the tournament owner handles all score entry.',
              },
              {
                q: 'How many tournaments can I create?',
                a: 'Unlimited — on both Free and Pro. Each tournament gets its own public link and can run independently at the same time.',
              },
              {
                q: 'Can spectators view without an account?',
                a: 'Yes. Public tournament links require no login. Anyone with the link sees live standings and brackets.',
              },
              {
                q: 'Do you support sports other than football?',
                a: 'The platform is football-first but designed to be sport-agnostic. Other sport presets are on the roadmap.',
              },
            ].map(({ q, a }) => (
              <div key={q}>
                <h3 className="font-semibold text-gray-900 mb-1.5 text-sm">{q}</h3>
                <p className="text-sm text-gray-500 leading-relaxed">{a}</p>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  )
}