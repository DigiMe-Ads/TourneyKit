import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function toDatetimeLocal(iso?: string | null): string {
  if (!iso) return ''
  const d = new Date(iso)
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

export function formatKickoff(iso?: string | null): string | null {
  if (!iso) return null
  const d = new Date(iso)
  const datePart = d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })
  const timePart = d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
  return `${datePart} · ${timePart}`
}

export function byKickoff(a: { scheduled_at?: string | null }, b: { scheduled_at?: string | null }): number {
  if (!a.scheduled_at && !b.scheduled_at) return 0
  if (!a.scheduled_at) return 1
  if (!b.scheduled_at) return -1
  return new Date(a.scheduled_at).getTime() - new Date(b.scheduled_at).getTime()
}

export function generateSlug(name: string): string {
  const base = name
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')

  // A name with no letters or digits (emoji-only, punctuation-only) strips to
  // nothing — fall back to a base word instead of a slug that's just a
  // leading hyphen plus random characters.
  return (base || 'tournament') + '-' + Math.random().toString(36).substring(2, 7)
}