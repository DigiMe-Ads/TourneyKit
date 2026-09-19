'use client'

import { BracketTree } from './bracket-tree'
import { bracketTheme, bracketIcon } from '@/lib/bracket-engine'

interface Props {
  brackets: any[]
  matches: any[]
  groups: any[]
  slots: any[]
  teams?: any[]
}

export function PublicBrackets({ brackets, matches, groups, slots, teams = [] }: Props) {
  if (brackets.length === 0) {
    return <div className="tk-empty">No brackets configured.</div>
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
    <div className="tk-brackets">
      {brackets.map((bracket: any, i: number) => {
        const bracketMatches = matches.filter((m: any) => m.bracket_id === bracket.id)
        const theme = bracketTheme(i)
        const Icon = bracketIcon(bracket.name)

        return (
          <section
            key={bracket.id}
            className="tk-bracket"
            style={{ '--tk-q': theme.line } as React.CSSProperties}
          >
            <header className="tk-bracket-head">
              <Icon size={18} />
              <h3 className="tk-bracket-name">{bracket.name}</h3>
            </header>

            <div className="tk-bracket-body">
              {bracketMatches.length > 0 ? (
                <BracketTree
                  bracket={bracket}
                  matches={matches}
                  slots={slots}
                  teamName={teamName}
                  theme={theme}
                />
              ) : (
                <p className="tk-empty tk-empty-sm">
                  Bracket will populate once qualifying rounds complete.
                </p>
              )}
            </div>
          </section>
        )
      })}
    </div>
  )
}
