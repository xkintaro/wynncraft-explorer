import Link from 'next/link';

import { ArrowLeft, CalendarDays, ChevronRight, Gamepad2, Hammer, Shield, Skull, Trophy, Users, type LucideIcon } from 'lucide-react';

import { LeaderboardService } from '@/api/leaderboardsService';
import { getLeaderboardName, groupLeaderboards, type LeaderboardGroup } from '@/lib/leaderboards';

export const metadata = { title: 'Leaderboards' };

const GROUP_ICONS: Record<LeaderboardGroup, LucideIcon> = {
    'Players': Users,
    'Guilds': Shield,
    'Professions': Hammer,
    'Raids': Skull,
    'Game modes': Gamepad2,
    'Guild seasons': CalendarDays,
};

export default async function LeaderboardsPage() {
    const groups = groupLeaderboards(await LeaderboardService.getTypes());

    return (
        <div className="global-container">
            <header className="global-header">
                <Link href="/" className="global-back-btn" aria-label="Go back">
                    <ArrowLeft />
                </Link>

                <h1 className="global-title">
                    <Trophy className="leaderboard-icon" />
                    Leaderboards
                </h1>
            </header>

            <div className="flex flex-col gap-12">
                {groups.map(({ group, types }) => {
                    const Icon = GROUP_ICONS[group];
                    const isSeasons = group === 'Guild seasons';

                    return (
                        <section key={group}>
                            <h2 className="section-title mb-6">
                                <Icon />
                                {group}
                            </h2>

                            <div className={isSeasons
                                ? 'grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-4'
                                : 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4'}
                            >
                                {types.map((type) => (
                                    <Link key={type} href={`/leaderboards/${type}`} prefetch={false} className="leaderboard-card">
                                        <span className="title">
                                            {isSeasons ? type.replace('guildSeason', 'Season ') : getLeaderboardName(type)}
                                        </span>
                                        {!isSeasons && <ChevronRight />}
                                    </Link>
                                ))}
                            </div>
                        </section>
                    );
                })}
            </div>
        </div>
    );
}
