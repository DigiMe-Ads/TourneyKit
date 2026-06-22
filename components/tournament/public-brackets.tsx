'use client'

import { Card } from '@/components/ui/card'
import { BracketTree } from './bracket-tree'
import { bracketTheme, bracketIcon } from '@/lib/bracket-engine'
import { cn } from '@/lib/utils'

interface Props {
  brackets: any[]
  matches: any[]
  groups: any[]
  slots: any[]
  teams?: any[]
}

export function PublicBrackets({ brackets, matches, groups, slots, teams = [] }: Props) {
  if (brackets.length === 0) {
    return <div className="text-center py-16 text-gray-400">No brackets configured.</div>
  }

  function teamName(id: string | null) {
    if (!id) return null
    for (const g of groups) {
      const gt = g.group_teams?.find((t: any) => t.team_id === id)
      if (gt) return gt.teams?.name
    }
    return teams.find((t: any) => t.id === id)?.name ?? null
  }

  return (
    <div className="flex flex-col gap-5">
      {brackets.map((bracket: any, i: number) => {
        const bracketMatches = matches.filter((m: any) => m.bracket_id === bracket.id)
        const theme = bracketTheme(i)
        const Icon = bracketIcon(bracket.name)

        return (
          <Card key={bracket.id} padding="none" className="overflow-hidden">
            <div className={cn('flex items-center gap-2.5 px-5 py-3.5 bg-gradient-to-r text-white', theme.gradient)}>
              <Icon size={18} />
              <h3 className="font-semibold">{bracket.name}</h3>
            </div>

            <div className="p-5">
              {bracketMatches.length > 0 ? (
                <BracketTree
                  bracket={bracket}
                  matches={matches}
                  slots={slots}
                  teamName={teamName}
                  theme={theme}
                />
              ) : (
                <p className="text-sm text-gray-400">
                  Bracket will populate once qualifying rounds complete.
                </p>
              )}
            </div>
          </Card>
        )
      })}
    </div>
  )
}
