'use client'

import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { GroupsAdmin } from './groups-admin'
import { FixturesAdmin } from './fixtures-admin'
import { BracketsAdmin } from './brackets-admin'
import { StatsAdmin } from './stats-admin'
import { TournamentSettings } from './tournament-settings'

interface Props {
  tournament: any
}

export function TournamentAdmin({ tournament }: Props) {
  return (
    <Tabs defaultValue="groups">
      <TabsList className="mb-6">
        <TabsTrigger value="groups">Groups</TabsTrigger>
        <TabsTrigger value="fixtures">Fixtures</TabsTrigger>
        <TabsTrigger value="brackets">Brackets</TabsTrigger>
        {tournament.player_stats_enabled && (
          <TabsTrigger value="stats">Stats</TabsTrigger>
        )}
        <TabsTrigger value="settings">Settings</TabsTrigger>
      </TabsList>
      <TabsContent value="groups">
        <GroupsAdmin tournament={tournament} />
      </TabsContent>
      <TabsContent value="fixtures">
        <FixturesAdmin tournament={tournament} />
      </TabsContent>
      <TabsContent value="brackets">
        <BracketsAdmin tournament={tournament} />
      </TabsContent>
      {tournament.player_stats_enabled && (
        <TabsContent value="stats">
          <StatsAdmin tournament={tournament} />
        </TabsContent>
      )}
      <TabsContent value="settings">
        <TournamentSettings tournament={tournament} />
      </TabsContent>
    </Tabs>
  )
}