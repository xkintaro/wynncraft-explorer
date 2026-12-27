import type { Metadata } from 'next';

import { PlayerService } from '@/api/playerService';
import { orNotFound } from '@/lib/orNotFound';

import CharactersView from './CharactersView';

type Props = { params: Promise<{ uuid: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { uuid } = await params;
    const player = await PlayerService.getPlayer(uuid).catch(() => null);

    return { title: player ? `${player.username}'s characters` : 'Characters' };
}

export default async function CharactersListPage({ params }: Props) {
    const { uuid } = await params;

    const [player, characters] = await Promise.all([
        orNotFound(PlayerService.getPlayer(uuid)),
        orNotFound(PlayerService.getCharacters(uuid)),
    ]);

    return <CharactersView uuid={uuid} player={player} characters={characters} />;
}
