import type { Metadata } from 'next';

import { PlayerService } from '@/api/playerService';
import { orNotFound } from '@/lib/orNotFound';

import PlayerView from './PlayerView';

type Props = { params: Promise<{ uuid: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { uuid } = await params;
    const player = await PlayerService.getPlayer(uuid).catch(() => null);
    if (!player) return { title: 'Player' };

    return {
        title: player.username,
        description: `Wynncraft stats, characters and rankings of ${player.username}.`,
    };
}

export default async function PlayerPage({ params }: Props) {
    const { uuid } = await params;
    return <PlayerView uuid={uuid} {...await orNotFound(PlayerService.getFullProfile(uuid))} />;
}
