-- Run this once in the Supabase SQL editor.
-- Adds the tables behind the public tournament page to the realtime publication,
-- so viewers see score/standings/bracket updates live without refreshing.
-- Each table is wrapped in its own DO block so re-running this script (or a table
-- already being published) never aborts the rest of the script.

do $$ begin
  alter publication supabase_realtime add table tournaments;
exception when duplicate_object then null;
end $$;

do $$ begin
  alter publication supabase_realtime add table groups;
exception when duplicate_object then null;
end $$;

do $$ begin
  alter publication supabase_realtime add table group_teams;
exception when duplicate_object then null;
end $$;

do $$ begin
  alter publication supabase_realtime add table teams;
exception when duplicate_object then null;
end $$;

do $$ begin
  alter publication supabase_realtime add table brackets;
exception when duplicate_object then null;
end $$;

do $$ begin
  alter publication supabase_realtime add table matches;
exception when duplicate_object then null;
end $$;

do $$ begin
  alter publication supabase_realtime add table bracket_slots;
exception when duplicate_object then null;
end $$;

do $$ begin
  alter publication supabase_realtime add table players;
exception when duplicate_object then null;
end $$;

do $$ begin
  alter publication supabase_realtime add table match_events;
exception when duplicate_object then null;
end $$;
