import Link from 'next/link'
import { Trophy } from 'lucide-react'

export function Footer() {
  return (
    <footer className="border-t border-gray-100 bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2 text-sm font-medium text-gray-700">
          <div className="w-6 h-6 bg-emerald-600 rounded-md flex items-center justify-center">
            <Trophy size={12} className="text-white" />
          </div>
          TourneyKit
        </div>
        <nav className="flex gap-6 text-sm text-gray-500">
          <Link href="/pricing" className="hover:text-gray-700 transition-colors">Pricing</Link>
          <Link href="/#features" className="hover:text-gray-700 transition-colors">Features</Link>
          <Link href="mailto:hello@tourneykit.com" className="hover:text-gray-700 transition-colors">Contact</Link>
        </nav>
        <p className="text-xs text-gray-400">© {new Date().getFullYear()} TourneyKit. All rights reserved.</p>
      </div>
    </footer>
  )
}