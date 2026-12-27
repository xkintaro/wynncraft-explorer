import Skeleton from '@/components/Skeleton';
import { getPlaceholderCharacters, getPlaceholderCounts } from '@/lib/placeholders';

import PlayerView from './PlayerView';

const PLAYER = {
    uuid: null,
    username: 'Placeholder',
    rank: 'Player',
    supportRank: 'champion',
    online: false,
    firstJoin: '2020-01-01T00:00:00Z',
    lastJoin: '2020-01-01T00:00:00Z',
    playtime: 1000,
    ranking: Object.fromEntries(Array.from({ length: 12 }, (_, i) => [`placeholder${i}Level`, 100])),
    guild: { rank: 'RECRUIT', rankStars: '★' },
    globalData: {
        totalLevel: 1000,
        dungeons: getPlaceholderCounts(9),
        raids: getPlaceholderCounts(4),
        guildRaids: getPlaceholderCounts(4),
    },
};

const GUILD = { name: 'Guild name', prefix: 'ABC', level: 100, wars: 1000, territories: 10, created: '2020-01-01T00:00:00Z', members: {} };

export default function Loading() {
    return (
        <Skeleton>
            <PlayerView uuid="" player={PLAYER} characters={getPlaceholderCharacters(6)} guild={GUILD} />
        </Skeleton>
    );
}
