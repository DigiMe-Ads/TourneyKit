'use client'

import { useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { AlertTriangle, Check, ImageUp } from 'lucide-react'
import { toast } from 'sonner'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Modal } from '@/components/ui/modal'
import { Card, CardHeader, CardTitle } from '@/components/ui/card'
import { Spinner } from '@/components/ui/spinner'
import { TOURNAMENT_THEMES, TOURNAMENT_THEME_IDS, resolveThemeId, type TournamentThemeId } from '@/lib/tournament-themes'
import { ThemePreview } from './theme-preview'
import { cn } from '@/lib/utils'

interface Props {
  tournament: {
    id: string
    name: string
    status: string
    theme?: string | null
    logo_url?: string | null
  }
}

const STATUSES = [
  { value: 'draft', label: 'Draft', desc: 'Still being set up.' },
  { value: 'active', label: 'Active', desc: 'Underway — counts toward your Free plan tournament limit.' },
  { value: 'completed', label: 'Completed', desc: 'Finished — frees up your Free plan tournament slot.' },
]

const MAX_LOGO_BYTES = 2 * 1024 * 1024

// Storage paths look like ".../object/public/tournament-logos/<path>" — pull out
// just the <path> part so a previous logo can be deleted, not just unlinked.
function storagePathFromPublicUrl(url: string): string | null {
  const marker = '/tournament-logos/'
  const i = url.indexOf(marker)
  return i === -1 ? null : url.slice(i + marker.length)
}

export function TournamentSettings({ tournament }: Props) {
  const router = useRouter()
  const [status, setStatus] = useState(tournament.status)
  const [savingStatus, setSavingStatus] = useState<string | null>(null)

  const [theme, setTheme] = useState<TournamentThemeId>(resolveThemeId(tournament.theme))
  const [savingTheme, setSavingTheme] = useState<TournamentThemeId | null>(null)

  const [logoUrl, setLogoUrl] = useState(tournament.logo_url ?? null)
  const [uploadingLogo, setUploadingLogo] = useState(false)
  const [removingLogo, setRemovingLogo] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [deleteOpen, setDeleteOpen] = useState(false)
  const [confirmText, setConfirmText] = useState('')
  const [deleting, setDeleting] = useState(false)

  async function updateStatus(next: string) {
    if (next === status || savingStatus) return
    setSavingStatus(next)
    const supabase = createClient()
    const { error } = await supabase.from('tournaments').update({ status: next }).eq('id', tournament.id)
    setSavingStatus(null)
    if (error) { toast.error(error.message); return }
    setStatus(next)
    toast.success(`Marked as ${next}`)
    router.refresh()
  }

  async function updateTheme(next: TournamentThemeId) {
    if (next === theme || savingTheme) return
    setSavingTheme(next)
    const supabase = createClient()
    const { error } = await supabase.from('tournaments').update({ theme: next }).eq('id', tournament.id)
    setSavingTheme(null)
    if (error) {
      // 23514 = check constraint violation: the DB's tournaments_theme_check
      // predates this theme id. Fixed by running supabase/tournament_themes.sql.
      toast.error(
        error.code === '23514'
          ? `Your database doesn't allow the "${TOURNAMENT_THEMES[next].label}" theme yet — run supabase/tournament_themes.sql.`
          : error.message
      )
      return
    }
    setTheme(next)
    toast.success(`Theme set to ${TOURNAMENT_THEMES[next].label}`)
    router.refresh()
  }

  async function handleLogoSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return

    if (!file.type.startsWith('image/')) {
      toast.error('Please choose an image file')
      return
    }
    if (file.size > MAX_LOGO_BYTES) {
      toast.error('Logo must be smaller than 2MB')
      return
    }

    setUploadingLogo(true)
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { toast.error('Not authenticated'); setUploadingLogo(false); return }

    const ext = file.name.split('.').pop() || 'png'
    const path = `${user.id}/${tournament.id}-${Date.now()}.${ext}`

    const { error: uploadErr } = await supabase.storage
      .from('tournament-logos')
      .upload(path, file, { upsert: true, contentType: file.type })

    if (uploadErr) {
      toast.error(uploadErr.message)
      setUploadingLogo(false)
      return
    }

    const { data: { publicUrl } } = supabase.storage.from('tournament-logos').getPublicUrl(path)

    const { error: updateErr } = await supabase
      .from('tournaments')
      .update({ logo_url: publicUrl })
      .eq('id', tournament.id)

    setUploadingLogo(false)
    if (updateErr) { toast.error(updateErr.message); return }

    // Best-effort cleanup of the file this one just replaced — don't block the
    // (already-successful) update on it.
    const previousPath = logoUrl ? storagePathFromPublicUrl(logoUrl) : null
    if (previousPath) supabase.storage.from('tournament-logos').remove([previousPath]).catch(() => {})

    setLogoUrl(publicUrl)
    toast.success('Logo updated')
    router.refresh()
  }

  async function removeLogo() {
    setRemovingLogo(true)
    const supabase = createClient()
    const { error } = await supabase.from('tournaments').update({ logo_url: null }).eq('id', tournament.id)
    setRemovingLogo(false)
    if (error) { toast.error(error.message); return }

    const previousPath = logoUrl ? storagePathFromPublicUrl(logoUrl) : null
    if (previousPath) supabase.storage.from('tournament-logos').remove([previousPath]).catch(() => {})

    setLogoUrl(null)
    toast.success('Logo removed')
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
              disabled={savingStatus !== null}
              className={cn(
                'flex items-start gap-3 p-3 rounded-xl border text-left transition-colors',
                status === s.value ? 'border-emerald-500 bg-emerald-50' : 'border-gray-200 hover:border-gray-300',
                savingStatus !== null && 'opacity-60 cursor-not-allowed'
              )}
            >
              {savingStatus === s.value ? (
                <Spinner size={16} className="mt-0.5 shrink-0 text-emerald-600" />
              ) : (
                <div className={cn(
                  'w-4 h-4 rounded-full border-2 mt-0.5 shrink-0',
                  status === s.value ? 'border-emerald-600 bg-emerald-600' : 'border-gray-300'
                )} />
              )}
              <div>
                <p className="text-sm font-medium text-gray-900">{s.label}</p>
                <p className="text-xs text-gray-500">{s.desc}</p>
              </div>
            </button>
          ))}
        </div>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Branding</CardTitle>
        </CardHeader>
        <div className="flex flex-col gap-5">
          {/* Logo */}
          <div>
            <p className="text-sm font-medium text-gray-700 mb-2">Logo</p>
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-xl border border-gray-200 bg-gray-50 flex items-center justify-center overflow-hidden shrink-0">
                {uploadingLogo ? (
                  <Spinner size={20} className="text-gray-400" />
                ) : logoUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={logoUrl} alt="Tournament logo" className="w-full h-full object-contain" />
                ) : (
                  <ImageUp size={20} className="text-gray-300" />
                )}
              </div>
              <div className="flex flex-col gap-2">
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={uploadingLogo}
                    loading={uploadingLogo}
                  >
                    {logoUrl ? 'Replace logo' : 'Upload logo'}
                  </Button>
                  {logoUrl && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={removeLogo}
                      disabled={removingLogo}
                      loading={removingLogo}
                    >
                      Remove
                    </Button>
                  )}
                </div>
                <p className="text-xs text-gray-400">PNG, JPG, or SVG. Up to 2MB. Shown on your public shareable link.</p>
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleLogoSelect}
              />
            </div>
          </div>

          {/* Theme */}
          <div>
            <p className="text-sm font-medium text-gray-700 mb-1">Theme</p>
            <p className="text-xs text-gray-400 mb-3">
              Changes the fonts, background and card style of your public link — not just the accent color.
            </p>
            <div className="grid sm:grid-cols-2 gap-3">
              {TOURNAMENT_THEME_IDS.map(id => {
                const t = TOURNAMENT_THEMES[id]
                const isActive = theme === id
                const isSaving = savingTheme === id
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => updateTheme(id)}
                    disabled={savingTheme !== null}
                    className={cn(
                      'group relative flex flex-col rounded-xl border-2 overflow-hidden text-left transition-colors',
                      isActive ? 'border-emerald-500' : 'border-gray-200 hover:border-gray-300',
                      savingTheme !== null && 'cursor-not-allowed',
                      savingTheme !== null && !isSaving && 'opacity-50'
                    )}
                  >
                    <div className="relative">
                      <ThemePreview themeId={id} />
                      {isSaving && (
                        <div className="absolute inset-0 bg-white/60 flex items-center justify-center">
                          <Spinner size={18} className="text-gray-600" />
                        </div>
                      )}
                    </div>
                    <div className="flex items-start gap-2 px-2.5 py-2 border-t border-gray-100 bg-white">
                      <span className={cn(
                        'w-4 h-4 rounded-full border-2 mt-px shrink-0 flex items-center justify-center',
                        isActive ? 'border-emerald-600 bg-emerald-600' : 'border-gray-300'
                      )}>
                        {isActive && <Check size={10} className="text-white" />}
                      </span>
                      <span className="min-w-0">
                        <span className="block text-sm font-medium text-gray-900">{t.label}</span>
                        <span className="block text-xs text-gray-500">{t.tagline}</span>
                      </span>
                    </div>
                  </button>
                )
              })}
            </div>
            <p className="text-xs text-gray-400 mt-2">{TOURNAMENT_THEMES[theme].description}</p>
          </div>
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
            <Button variant="secondary" onClick={closeDeleteModal} disabled={deleting}>Cancel</Button>
            <Button
              variant="danger"
              onClick={handleDelete}
              disabled={confirmText !== tournament.name || deleting}
              loading={deleting}
            >
              Delete tournament
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
