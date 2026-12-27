import { NextResponse } from 'next/server';

import { GuildService } from '@/api/guildService';
import { HOUR } from '@/api/wynnClient';

export const dynamic = 'force-dynamic';

export interface Territory {
    name: string;
    guild: { name: string; prefix: string } | null;
    acquired: string;
    start: [number, number];
}

export async function GET() {
    try {
        const territories = await GuildService.getTerritoryList();
        const list: Territory[] = Object.entries(territories).map(([name, info]) => ({
            name,
            guild: info.guild?.name ? { name: info.guild.name, prefix: info.guild.prefix } : null,
            acquired: info.acquired,
            start: info.location.start,
        }));

        return NextResponse.json(list, {
            headers: {
                'Cache-Control': `public, max-age=60, s-maxage=600, stale-while-revalidate=${HOUR}`,
            },
        });
    } catch (error) {
        console.error('[Territories]', error);
        return NextResponse.json({ error: 'Failed to fetch territories' }, { status: 502 });
    }
}
