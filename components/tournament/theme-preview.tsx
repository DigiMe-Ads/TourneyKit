import type { TournamentThemeId } from '@/lib/tournament-themes'

const ROWS = [
  { pos: '1', team: 'Rovers', pts: '9' },
  { pos: '2', team: 'City', pts: '6' },
  { pos: '3', team: 'United', pts: '3' },
]

/** Miniature of the public tournament page, rendered in the theme being previewed. */
export function ThemePreview({ themeId }: { themeId: TournamentThemeId }) {
  return (
    <div
      data-tk-theme={themeId}
      className="tk-mini rounded-lg overflow-hidden pointer-events-none select-none"
      aria-hidden="true"
    >
      <div className="p-2.5">
        <div className="tk-header mb-2">
          <div className="tk-header-row flex items-center gap-1.5">
            <div className="w-4 h-4 rounded-md bg-gray-100 border border-gray-200 shrink-0" />
            <h3 className="text-[11px] font-bold text-gray-900 leading-tight truncate">Spring Cup</h3>
            <span className="text-[7px] font-semibold text-emerald-700 bg-emerald-100 px-1 py-px rounded-full leading-none shrink-0">
              live
            </span>
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-xl p-2">
          <div className="flex items-center justify-between mb-1">
            <span className="text-[8px] font-semibold text-gray-900">Group A</span>
            <span className="text-[7px] text-gray-400">Pts</span>
          </div>
          <div className="flex flex-col gap-1">
            {ROWS.map((r, i) => (
              <div key={r.pos} className="flex items-center gap-1.5 border-b border-gray-50 last:border-0 pb-1 last:pb-0">
                <span className={`w-3 h-3 rounded-full flex items-center justify-center text-[6px] font-bold shrink-0 ${
                  i === 0 ? 'bg-emerald-100 text-emerald-700'
                    : i === 1 ? 'bg-blue-100 text-blue-700'
                    : 'bg-gray-100 text-gray-500'
                }`}>
                  {r.pos}
                </span>
                <span className="text-[8px] text-gray-700 flex-1 truncate">{r.team}</span>
                <span className="text-[8px] font-bold text-gray-900">{r.pts}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
