import Skeleton from '@/components/Skeleton';
import { getPlaceholderCounts } from '@/lib/placeholders';

import CharacterView from './CharacterView';

const PROFESSIONS = [
    'fishing', 'woodcutting', 'mining', 'farming', 'scribing', 'jeweling',
    'alchemism', 'cooking', 'weaponsmithing', 'tailoring', 'woodworking', 'armouring',
];

/** Without skill points: most players hide them. */
const PLACEHOLDER = {
    type: 'ARCHER',
    level: 100,
    xp: 1000000,
    xpPercent: 0,
    totalLevel: 1000,
    professions: Object.fromEntries(PROFESSIONS.map((name) => [name, { level: 100, xpPercent: 0 }])),
    dungeons: getPlaceholderCounts(9),
    raids: getPlaceholderCounts(4),
};

export default function Loading() {
    return (
        <Skeleton>
            <CharacterView uuid="" character={PLACEHOLDER} player={{ uuid: '', username: 'Placeholder' }} />
        </Skeleton>
    );
}
