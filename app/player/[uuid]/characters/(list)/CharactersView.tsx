import Link from 'next/link';

import { ArrowLeft, Users } from 'lucide-react';

import CharacterGrid, { type CharacterSummary } from '@/components/CharacterGrid';

interface CharactersViewProps {
    uuid: string;
    player: { username: string; activeCharacter?: string | null };
    characters: Record<string, CharacterSummary>;
}

export default function CharactersView({ uuid, player, characters }: CharactersViewProps) {
    const count = Object.keys(characters).length;

    return (
        <div className="global-container">
            <header className="global-header">
                <Link href={`/player/${uuid}`} prefetch={false} className="global-back-btn" aria-label="Back to player">
                    <ArrowLeft />
                </Link>

                <h1 className="global-title">
                    <Users />
                    Characters
                </h1>
            </header>

            <p className="mb-6 text-sm font-bold uppercase tracking-widest text-black/50">
                {player.username} · {count} {count === 1 ? 'character' : 'characters'}
            </p>

            {count === 0 ? (
                <div className="guild-empty">This player has no visible characters</div>
            ) : (
                <CharacterGrid playerId={uuid} characters={characters} activeCharacter={player.activeCharacter} />
            )}
        </div>
    );
}
