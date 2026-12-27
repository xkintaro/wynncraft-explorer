import type { Metadata } from 'next';

import { PlayerService } from '@/api/playerService';
import { orNotFound } from '@/lib/orNotFound';

import CharacterView from './CharacterView';

type Props = { params: Promise<{ uuid: string; characterUuid: string }> };

export async function generateMetadata({ params }: { params: Promise<{ uuid: string; characterUuid: string }> }): Promise<Metadata> {
    const { uuid, characterUuid } = await params;
    const [character, player] = await Promise.all([
        PlayerService.getCharacter(uuid, characterUuid).catch(() => null),
        PlayerService.getPlayer(uuid).catch(() => null),
    ]);
    if (!character || !player) return { title: 'Character' };

    return { title: `${character.nickname || character.type} Lv.${character.level} (${player.username})` };
}

export default async function CharacterDetailPage({ params }: Props) {
    const { uuid, characterUuid } = await params;

    const [character, player] = await Promise.all([
        orNotFound(PlayerService.getCharacter(uuid, characterUuid)),
        PlayerService.getPlayer(uuid).catch(() => null),
    ]);

    return <CharacterView uuid={uuid} character={character} player={player} />;
}
