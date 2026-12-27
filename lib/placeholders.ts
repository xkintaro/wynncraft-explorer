import type { CharacterSummary } from '@/components/CharacterGrid';

const CLASSES = ['ARCHER', 'WARRIOR', 'ASSASSIN', 'MAGE', 'SHAMAN'];

/** Made-up characters for the loading skeletons. */
export function getPlaceholderCharacters(count: number): Record<string, CharacterSummary> {
    return Object.fromEntries(Array.from({ length: count }, (_, i) => [`placeholder-${i}`, {
        type: CLASSES[i % CLASSES.length],
        level: 100,
        xp: 1000000,
        xpPercent: 50,
        totalLevel: 1000,
    }]));
}

/** Made-up named counters, such as dungeon completions. */
export function getPlaceholderCounts(count: number) {
    return {
        total: 1000,
        list: Object.fromEntries(Array.from({ length: count }, (_, i) => [`Placeholder name ${i}`, 100])),
    };
}
