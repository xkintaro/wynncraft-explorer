import type { Metadata } from 'next';

import { LeaderboardService } from '@/api/leaderboardsService';
import { getLeaderboardName, toEntries } from '@/lib/leaderboards';
import { orNotFound } from '@/lib/orNotFound';

import LeaderboardView from './LeaderboardView';

type Props = { params: Promise<{ type: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { type } = await params;
    return { title: `${getLeaderboardName(type)} leaderboard` };
}

export default async function LeaderboardDetailPage({ params }: Props) {
    const { type } = await params;
    return <LeaderboardView type={type} entries={toEntries(await orNotFound(LeaderboardService.getLeaderboard(type)))} />;
}
