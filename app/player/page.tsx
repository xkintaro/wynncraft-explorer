import Link from 'next/link';

import { ArrowLeft, Users } from 'lucide-react';

import { LeaderboardService } from '@/api/leaderboardsService';
import { DAY } from '@/api/wynnClient';
import SearchPlayer from '@/components/SearchPlayer';
import TopPlayers from '@/components/TopPlayers';
import { toEntries } from '@/lib/leaderboards';

export const metadata = { title: 'Players' };

const BOARDS = [
    { type: 'totalGlobalLevel', title: 'Total level' },
    { type: 'globalPlayerContent', title: 'Content completed' },
    { type: 'warsCompletion', title: 'Guild wars' },
];

export default async function PlayerSearchPage() {
    // Refreshed once a day, so the page costs almost no ISR writes.
    const boards = await Promise.all(BOARDS.map(async ({ type, title }) => ({
        type,
        title,
        entries: toEntries(await LeaderboardService.getLeaderboard(type, DAY)).slice(0, 5),
    })));

    return (
        <div className="global-container">
            <header className="global-header">
                <Link href="/" className="global-back-btn" aria-label="Go back">
                    <ArrowLeft />
                </Link>

                <h1 className="global-title">
                    <Users />
                    Players
                </h1>
            </header>

            <SearchPlayer />

            <h2 className="section-title mt-14 mb-6">Top players</h2>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {boards.map((board) => <TopPlayers key={board.type} {...board} />)}
            </div>
        </div>
    );
}
