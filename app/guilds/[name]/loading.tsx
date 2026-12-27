'use client';

import { useParams } from 'next/navigation';

import Skeleton from '@/components/Skeleton';

import GuildView from './GuildView';

const PLACEHOLDER = {
    prefix: 'ABC',
    created: '2020-01-01T00:00:00Z',
    level: 100,
    xpPercent: 50,
    online: 10,
    territories: 10,
    wars: 10000,
    raids: 10000,
    members: {
        total: 30,
        owner: { Placeholder: { contributed: 1e12, lastJoin: '2020-01-01T00:00:00Z' } },
        recruit: Object.fromEntries(Array.from({ length: 29 }, (_, i) => [`Placeholder${i}`, { contributed: 1e9 }])),
    },
    seasonRanks: Object.fromEntries([1, 2, 3, 4, 5].map((season) => [season, { rating: 100000, finalTerritories: 10 }])),
};

export default function Loading() {
    // The real name is in the address, so its line breaks are already right.
    const { name } = useParams<{ name: string }>();

    return (
        <Skeleton>
            <GuildView data={{ ...PLACEHOLDER, name: decodeURIComponent(name) }} />
        </Skeleton>
    );
}
