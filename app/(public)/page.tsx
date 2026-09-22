import Link from 'next/link'
import { Button } from '@/components/ui/button'
import {
  Trophy, Users, Globe, Zap, GitBranch, Shield,
  ArrowRight, CheckCircle2
} from 'lucide-react'

const features = [
  {
    icon: GitBranch,
    title: 'Parallel brackets',
    description: 'Run Cup, Plate, Shield and Bowl simultaneously. Define as many brackets as you need — each with its own qualification rules and leg format.',
  },
  {
    icon: Users,
    title: 'Flexible group stages',
    description: 'Create any combination of groups. Mix 5-team and 3-team groups in the same tournament. Every group can be a different size.',
  },
  {
    icon: Globe,
    title: 'Public share links',
    description: 'Every tournament gets a shareable link. Spectators and teams see live standings and brackets with no account needed.',
  },
  {
    icon: Zap,
    title: 'Real-time updates',
    description: 'Enter a score and every viewer sees the standings update instantly. No refresh, no delay.',
  },
  {
    icon: Shield,
    title: 'Full loser routes',
    description: 'Configure where group stage losers and knockout losers go. Plate draws from Cup round 1 losers, Bowl draws from Shield semi losers — all automatic.',
  },
  {
    icon: Trophy,
    title: 'Any sport, any format',
    description: 'Built for football with custom points systems, penalties, and away goals. Easily extensible for other sports.',
  },
]

const steps = [
  { step: '01', title: 'Create a tournament', description: 'Name your tournament, set up your groups, define your brackets and qualification rules.' },
  { step: '02', title: 'Add your teams', description: 'Add teams manually or import via CSV. Seed them into groups with drag and drop.' },
  { step: '03', title: 'Share the link', description: 'Copy your public tournament link and send it to players, parents, and spectators.' },
  { step: '04', title: 'Enter scores live', description: 'As matches complete, enter scores from any device. Standings and brackets update instantly for all viewers.' },
]

export default function LandingPage() {
  return (
    <div className="overflow-x-hidden">

      {/* Hero */}
      <section className="hero-gradient relative bg-gradient-to-b from-emerald-50 to-white py-20 md:py-32 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 bg-emerald-100 text-emerald-700 text-xs font-medium px-3 py-1.5 rounded-full mb-6">
            <Zap size={12} />
            Free during open beta — no card required
          </div>
          <h1 className="text-4xl md:text-6xl font-bold text-gray-900 leading-tight tracking-tight mb-6">
            Run any football<br />
            <span className="text-emerald-600">tournament, your way</span>
          </h1>
          <p className="text-lg md:text-xl text-gray-500 max-w-2xl mx-auto mb-10 leading-relaxed">
            Build group stages, knockout brackets, and parallel competitions like Cup, Plate, Shield, and Bowl — then share a live public link with everyone.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link href="/signup">
              <Button size="lg" className="w-full sm:w-auto">
                Create your first tournament
                <ArrowRight size={16} />
              </Button>
            </Link>
            <Link href="/#how-it-works">
              <Button variant="secondary" size="lg" className="w-full sm:w-auto">
                See how it works
              </Button>
            </Link>
          </div>
        </div>

        {/* Mock bracket preview */}
        <div className="max-w-3xl mx-auto mt-16 bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-lg">
          <div className="bg-gray-50 border-b border-gray-200 px-4 py-3 flex items-center gap-2">
            <div className="flex gap-1.5">
              <div className="w-3 h-3 rounded-full bg-red-400" />
              <div className="w-3 h-3 rounded-full bg-amber-400" />
              <div className="w-3 h-3 rounded-full bg-emerald-400" />
            </div>
            <span className="text-xs text-gray-400 mx-auto">tourneykit.com/t/copa-del-sol-2026</span>
          </div>
          <div className="p-6 grid grid-cols-2 md:grid-cols-4 gap-3">
            {['Cup', 'Plate', 'Shield', 'Bowl'].map((name, i) => (
              <div key={name} className="flex flex-col gap-2">
                <div className={`text-xs font-semibold px-2 py-1 rounded-md text-center ${
                  i === 0 ? 'bg-blue-100 text-blue-700' :
                  i === 1 ? 'bg-amber-100 text-amber-700' :
                  i === 2 ? 'bg-emerald-100 text-emerald-700' :
                  'bg-red-100 text-red-700'
                }`}>{name}</div>
                {[1,2,3].map(r => (
                  <div key={r} className="border border-gray-100 rounded-lg p-2 space-y-1">
                    <div className="flex justify-between items-center">
                      <div className="h-2.5 bg-gray-200 rounded w-16" />
                      <div className="h-2.5 bg-gray-300 rounded w-4" />
                    </div>
                    <div className="flex justify-between items-center">
                      <div className="h-2.5 bg-gray-100 rounded w-12" />
                      <div className="h-2.5 bg-gray-200 rounded w-4" />
                    </div>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="py-20 px-4 bg-white">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="text-3xl font-bold text-gray-900 mb-3">Up and running in minutes</h2>
            <p className="text-gray-500 text-lg">No complicated setup. Just build, share, and play.</p>
          </div>
          <div className="grid md:grid-cols-4 gap-8">
            {steps.map(({ step, title, description }) => (
              <div key={step} className="flex flex-col gap-3">
                <div className="text-3xl font-bold text-emerald-200">{step}</div>
                <h3 className="font-semibold text-gray-900">{title}</h3>
                <p className="text-sm text-gray-500 leading-relaxed">{description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-20 px-4 bg-gray-50">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="text-3xl font-bold text-gray-900 mb-3">Everything you need to run a serious tournament</h2>
            <p className="text-gray-500 text-lg max-w-xl mx-auto">Built for tournament directors who need flexibility, not just a bracket generator.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {features.map(({ icon: Icon, title, description }) => (
              <div key={title} className="bg-white rounded-xl p-6 border border-gray-200">
                <div className="w-10 h-10 bg-emerald-100 rounded-lg flex items-center justify-center mb-4">
                  <Icon size={20} className="text-emerald-600" />
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">{title}</h3>
                <p className="text-sm text-gray-500 leading-relaxed">{description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Social proof / use cases */}
      <section className="py-20 px-4 bg-white">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">Built for real tournaments</h2>
          <p className="text-gray-500 text-lg mb-12">From school sports days to corporate leagues and club festivals.</p>
          <div className="grid md:grid-cols-3 gap-6 text-left">
            {[
              { title: 'School & youth festivals', desc: 'Multiple age groups, multiple brackets, one platform. Parents follow along with the public link.' },
              { title: 'Corporate events', desc: 'Set up a one-day tournament with group stages and a knockout final in under 10 minutes.' },
              { title: 'Club invitationals', desc: 'Run Cup and Shield draws simultaneously with automatic loser routing between brackets.' },
            ].map(({ title, desc }) => (
              <div key={title} className="bg-gray-50 rounded-xl p-6 border border-gray-100">
                <div className="flex items-start gap-2 mb-2">
                  <CheckCircle2 size={16} className="text-emerald-500 mt-0.5 shrink-0" />
                  <h3 className="font-semibold text-gray-900 text-sm">{title}</h3>
                </div>
                <p className="text-sm text-gray-500 leading-relaxed pl-6">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-4 bg-emerald-600">
        <div className="max-w-2xl mx-auto text-center">
          <h2 className="text-3xl font-bold text-white mb-4">Ready to build your tournament?</h2>
          <p className="text-emerald-100 text-lg mb-8">Free during open beta. No credit card required.</p>
          <Link href="/signup">
            <Button size="lg" className="bg-white text-emerald-700 hover:bg-emerald-50">
              Get started for free
              <ArrowRight size={16} />
            </Button>
          </Link>
        </div>
      </section>

    </div>
  )
}