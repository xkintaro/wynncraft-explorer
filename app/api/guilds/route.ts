import { NextResponse } from 'next/server';

import { GuildService } from '@/api/guildService';
import { DAY, HOUR } from '@/api/wynnClient';

export const dynamic = 'force-dynamic';

/** [name, prefix] pairs: the full list is 1.6 MB upstream, too large for ISR. */
export type GuildTuple = [name: string, prefix: string];

export async function GET() {
    try {
        const guilds = await GuildService.getGuildList();
        const list: GuildTuple[] = Object.entries(guilds).map(([name, { prefix }]) => [name, prefix]);

        return NextResponse.json(list, {
            headers: {
                'Cache-Control': `public, max-age=300, s-maxage=${6 * HOUR}, stale-while-revalidate=${DAY}`,
            },
        });
    } catch (error) {
        console.error('[Guilds]', error);
        return NextResponse.json({ error: 'Failed to fetch guilds' }, { status: 502 });
    }
}
