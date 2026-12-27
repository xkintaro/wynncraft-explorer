'use client';

import { useParams } from 'next/navigation';

import Skeleton from '@/components/Skeleton';
import { getPlaceholderEntries } from '@/lib/leaderboards';

import LeaderboardView from './LeaderboardView';

export default function Loading() {
    const { type } = useParams<{ type: string }>();
    return (
        <Skeleton>
            <LeaderboardView type={type} entries={getPlaceholderEntries(type)} />
        </Skeleton>
    );
}
