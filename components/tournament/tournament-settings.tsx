'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { AlertTriangle } from 'lucide-react'
import { toast } from 'sonner'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Modal } from '@/components/ui/modal'
import { Card, CardHeader, CardTitle } from '@/components/ui/card'
import { cn } from '@/lib/utils'

interface Props {
  tournament: { id: string; name: string; status: string }
}

const STATUSES = [
  { value: 'draft', label: 'Draft', desc: 'Still being set up.' },
  { value: 'active', label: 'Active', desc: 'Underway — counts toward your Free plan tournament limit.' },
  { value: 'completed', label: 'Completed', desc: 'Finished — frees up your Free plan tournament slot.' },
]

export function TournamentSettings({ tournament }: Props) {
  const router = useRouter()
  const [status, setStatus] = useState(tournament.status)
  const [savingStatus, setSavingStatus] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [confirmText, setConfirmText] = useState('')
  const [deleting, setDeleting] = useState(false)

  async function updateStatus(next: string) {
    if (next === status || savingStatus) return
    setSavingStatus(true)
    const supabase = createClient()
    const { error } = await supabase.from('tournaments').update({ status: next }).eq('id', tournament.id)
    setSavingStatus(false)
    if (error) { toast.error(error.message); return }
    setStatus(next)
    toast.success(`Marked as ${next}`)
    router.refresh()
  }

  function closeDeleteModal() {
    setDeleteOpen(false)
    setConfirmText('')
  }

  async function handleDelete() {
    setDeleting(true)
    const supabase = createClient()
    const { error } = await supabase.from('tournaments').delete().eq('id', tournament.id)
    setDeleting(false)
    if (error) { toast.error(error.message); return }
    toast.success('Tournament deleted')
    router.push('/dashboard')
    router.refresh()
  }

  return (
    <div className="flex flex-col gap-6 max-w-xl">
      <Card>
        <CardHeader>
          <CardTitle>Status</CardTitle>
        </CardHeader>
        <div className="flex flex-col gap-2">
          {STATUSES.map(s => (
            <button
              key={s.value}
              type="button"
              onClick={() => updateStatus(s.value)}
              disabled={savingStatus}
              className={cn(
                'flex items-start gap-3 p-3 rounded-xl border text-left transition-colors',
                status === s.value ? 'border-emerald-500 bg-emerald-50' : 'border-gray-200 hover:border-gray-300',
                savingStatus && 'opacity-60 cursor-not-allowed'
              )}
            >
              <div className={cn(
                'w-4 h-4 rounded-full border-2 mt-0.5 shrink-0',
                status === s.value ? 'border-emerald-600 bg-emerald-600' : 'border-gray-300'
              )} />
              <div>
                <p className="text-sm font-medium text-gray-900">{s.label}</p>
                <p className="text-xs text-gray-500">{s.desc}</p>
              </div>
            </button>
          ))}
        </div>
      </Card>

      <Card className="border-red-200">
        <CardHeader>
          <CardTitle className="text-red-700">Danger zone</CardTitle>
        </CardHeader>
        <div className="flex items-center justify-between gap-4">
          <p className="text-sm text-gray-500">
            Permanently delete this tournament, including all groups, brackets, teams, and match data. This cannot be undone.
          </p>
          <Button variant="danger" className="shrink-0" onClick={() => setDeleteOpen(true)}>
            Delete
          </Button>
        </div>
      </Card>

      <Modal open={deleteOpen} onClose={closeDeleteModal} title="Delete tournament" size="sm">
        <div className="flex flex-col gap-4">
          <div className="flex items-start gap-3 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg p-3">
            <AlertTriangle size={16} className="mt-0.5 shrink-0" />
            <p>This will permanently delete <strong>{tournament.name}</strong> and all of its groups, brackets, teams, and matches. This cannot be undone.</p>
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700 mb-1.5 block">
              Type <span className="font-mono">{tournament.name}</span> to confirm
            </label>
            <input
              value={confirmText}
              onChange={e => setConfirmText(e.target.value)}
              className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-red-500"
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={closeDeleteModal}>Cancel</Button>
            <Button
              variant="danger"
              onClick={handleDelete}
              disabled={confirmText !== tournament.name || deleting}
            >
              {deleting ? 'Deleting...' : 'Delete tournament'}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
