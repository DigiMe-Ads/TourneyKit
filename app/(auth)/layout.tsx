import Link from 'next/link'
import { Trophy } from 'lucide-react'

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
      <Link href="/" className="flex items-center gap-2 font-semibold text-gray-900 mb-8">
        <div className="w-8 h-8 bg-emerald-600 rounded-lg flex items-center justify-center">
          <Trophy size={16} className="text-white" />
        </div>
        TourneyKit
      </Link>
      <div className="w-full max-w-sm">
        {children}
      </div>
    </div>
  )
}