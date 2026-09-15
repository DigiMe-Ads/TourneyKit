// Free tier limits — keep these in sync with the enforcement triggers in Supabase
// (enforce_tournament_limits / enforce_group_limits / enforce_team_limits / enforce_bracket_limits).
// The DB triggers are the source of truth (unbypassable); these constants only drive UI-level gating.
export const FREE_PLAN_LIMITS = {
  maxActiveTournaments: 1,
  maxGroupsPerTournament: 4,
  maxTeamsPerTournament: 16,
  maxBracketsPerTournament: 1,
  allowedBracketName: 'Cup',
} as const

export type PlanStatus = {
  tier: string
  exempt: boolean
  isUnlimited: boolean
}
