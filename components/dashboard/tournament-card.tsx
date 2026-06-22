import Link from 'next/link'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { Globe, Lock, ArrowRight, Calendar } from 'lucide-react'

interface Tournament {
  id: string
  name: string
  slug: string
  status: string
  sport_type: string
  start_date: string | null
  is_public: boolean
  created_at: string
}

const statusVariant: Record<string, 'warning' | 'info' | 'success' | 'default'> = {
  draft: 'default',
  active: 'success',
  completed: 'info',
}

export function TournamentCard({ tournament }: { tournament: Tournament }) {
  return (
    <Card className="hover:border-gray-300 transition-colors group" padding="none">
      <Link href={`/dashboard/${tournament.id}`} className="block p-5">
        <div className="flex items-start justify-between mb-3">
          <Badge variant={statusVariant[tournament.status] ?? 'default'}>
            {tournament.status}
          </Badge>
          <div className="flex items-center gap-1 text-xs text-gray-400">
            {tournament.is_public
              ? <><Globe size={12} /> Public</>
              : <><Lock size={12} /> Private</>
            }
          </div>
        </div>

        <h3 className="font-semibold text-gray-900 mb-1 line-clamp-2 group-hover:text-emerald-700 transition-colors">
          {tournament.name}
        </h3>
        <p className="text-xs text-gray-400 capitalize mb-4">{tournament.sport_type}</p>

        {tournament.start_date && (
          <div className="flex items-center gap-1.5 text-xs text-gray-400 mb-4">
            <Calendar size={12} />
            {new Date(tournament.start_date).toLocaleDateString('en-GB', {
              day: 'numeric', month: 'short', year: 'numeric',
            })}
          </div>
        )}

        <div className="flex items-center justify-between pt-4 border-t border-gray-100">
          <span className="text-xs text-gray-400 font-mono truncate">/t/{tournament.slug}</span>
          <ArrowRight size={14} className="text-gray-400 group-hover:text-emerald-600 transition-colors shrink-0" />
        </div>
      </Link>
    </Card>
  )
}