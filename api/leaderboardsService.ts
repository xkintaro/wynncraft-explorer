import type { LeaderboardEntry } from '@/lib/leaderboards';

import { DAY, wynnFetch } from './wynnClient';

export const LeaderboardService = {
    getTypes: () => {
        return wynnFetch<string[]>('/leaderboards/types', { revalidate: DAY });
    },
    getLeaderboard: (type: string, revalidate = 600) => {
        return wynnFetch<Record<string, Omit<LeaderboardEntry, 'position'>>>(`/leaderboards/${type}?resultLimit=10`, { revalidate });
    },
};
