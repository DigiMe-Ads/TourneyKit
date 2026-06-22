-- Run this once in the Supabase SQL editor (Project > SQL Editor > New query).
-- Adds player rosters and per-match events (goals, assists, cards) backing the Stats tab.

-- Safe to re-run: drops any partially-created tables from a prior failed attempt first.
drop table if exists match_events cascade;
drop table if exists players cascade;

create table if not exists players (
  id uuid primary key default gen_random_uuid(),
  tournament_id uuid not null references tournaments(id) on delete cascade,
  team_id uuid not null references teams(id) on delete cascade,
  name text not null,
  jersey_number int,
  created_at timestamptz not null default now()
);

create table if not exists match_events (
  id uuid primary key default gen_random_uuid(),
  tournament_id uuid not null references tournaments(id) on delete cascade,
  match_id uuid not null references matches(id) on delete cascade,
  team_id uuid not null references teams(id) on delete cascade,
  player_id uuid not null references players(id) on delete cascade,
  assist_player_id uuid references players(id) on delete set null,
  type text not null check (type in ('goal', 'yellow_card', 'red_card')),
  minute int,
  created_at timestamptz not null default now()
);

create index if not exists players_tournament_id_idx on players(tournament_id);
create index if not exists players_team_id_idx on players(team_id);
create index if not exists match_events_tournament_id_idx on match_events(tournament_id);
create index if not exists match_events_match_id_idx on match_events(match_id);
create index if not exists match_events_player_id_idx on match_events(player_id);

alter table players enable row level security;
alter table match_events enable row level security;

drop policy if exists "players_select_public_or_owner" on players;
create policy "players_select_public_or_owner" on players for select
  using (
    exists (
      select 1 from tournaments t
      where t.id = players.tournament_id and (t.is_public = true or t.owner_id = auth.uid())
    )
  );

drop policy if exists "players_write_owner" on players;
create policy "players_write_owner" on players for all
  using (
    exists (select 1 from tournaments t where t.id = players.tournament_id and t.owner_id = auth.uid())
  )
  with check (
    exists (select 1 from tournaments t where t.id = players.tournament_id and t.owner_id = auth.uid())
  );

drop policy if exists "match_events_select_public_or_owner" on match_events;
create policy "match_events_select_public_or_owner" on match_events for select
  using (
    exists (
      select 1 from tournaments t
      where t.id = match_events.tournament_id and (t.is_public = true or t.owner_id = auth.uid())
    )
  );

drop policy if exists "match_events_write_owner" on match_events;
create policy "match_events_write_owner" on match_events for all
  using (
    exists (select 1 from tournaments t where t.id = match_events.tournament_id and t.owner_id = auth.uid())
  )
  with check (
    exists (select 1 from tournaments t where t.id = match_events.tournament_id and t.owner_id = auth.uid())
  );
