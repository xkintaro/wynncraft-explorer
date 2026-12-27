import { formatNumber } from './format';

export type LeaderboardGroup = 'Players' | 'Professions' | 'Raids' | 'Game modes' | 'Guilds' | 'Guild seasons';

const PROFESSIONS = [
    'woodcutting', 'mining', 'fishing', 'farming', 'alchemism', 'armouring',
    'cooking', 'jeweling', 'scribing', 'tailoring', 'weaponsmithing', 'woodworking',
];
const RAIDS = /^(grootslang|colossus|orphion|nameless|fruma)/;
const GAME_MODES = /^(hunted|craftsman|ironman|ultimateIronman|hardcore|huic|huich|hic|hich)(Content|LegacyLevel)$/;

/** The API uses "guild" in guild boards, except the raid ones, which end in "SrGuilds". */
export function isGuildLeaderboard(type: string): boolean {
    return type.startsWith('guild') || type.endsWith('Guilds');
}

function getGroup(type: string): LeaderboardGroup {
    if (type.startsWith('guildSeason')) return 'Guild seasons';
    if (RAIDS.test(type)) return 'Raids';
    if (type.startsWith('guild')) return 'Guilds';
    if (GAME_MODES.test(type)) return 'Game modes';
    if (type.startsWith('professions') || PROFESSIONS.some((name) => type === `${name}Level`)) return 'Professions';
    return 'Players';
}

/** "guildLevel" becomes "Guild Level", "colossusSrGPlayers" becomes "Colossus SR G Players". */
export function getLeaderboardName(type: string): string {
    return type
        .replace(/([A-Z])/g, ' $1')
        .replace(/(\D)(\d)/g, '$1 $2')
        .replace(/^./, (letter) => letter.toUpperCase())
        .replace(/\bSr\b/, 'SR')
        .replace(/^(Huic|Huich|Hic|Hich)\b/, (name) => name.toUpperCase())
        .trim();
}

const GROUP_ORDER: LeaderboardGroup[] = ['Players', 'Guilds', 'Professions', 'Raids', 'Game modes', 'Guild seasons'];

/** Splits the flat list of types into sections, newest guild season first. */
export function groupLeaderboards(types: string[]): { group: LeaderboardGroup; types: string[] }[] {
    return GROUP_ORDER.map((group) => {
        const members = types.filter((type) => getGroup(type) === group);
        if (group === 'Guild seasons') {
            const season = (type: string) => Number(type.replace(/\D/g, ''));
            members.sort((a, b) => season(b) - season(a));
        }
        return { group, types: members };
    }).filter(({ types }) => types.length > 0);
}

export interface LeaderboardEntry {
    position: number;
    name: string;
    uuid?: string;
    prefix?: string;
    score?: number;
    level?: number;
    xp?: number;
    territories?: number;
    wars?: number;
    restricted?: boolean;
    metadata?: { xp?: number; playtime?: number; completions?: number; gambits?: number; totalLevel?: number };
}

/** The API answers with an object keyed by position. */
export function toEntries(data: Record<string, Omit<LeaderboardEntry, 'position'>>): LeaderboardEntry[] {
    return Object.entries(data)
        .filter(([key]) => /^\d+$/.test(key))
        .map(([key, entry]) => ({ ...entry, position: Number(key) }))
        .sort((a, b) => a.position - b.position);
}

export interface Stat {
    label: string;
    value: string;
}

/** The number a board is sorted by, followed by the other numbers the API sends with it. */
export function getStats(type: string, entry: LeaderboardEntry): Stat[] {
    const { metadata = {} } = entry;
    const all: [string, number | undefined][] = [];

    if (type === 'guildTerritories') {
        all.push(['Territories', entry.territories], ['Level', entry.level]);
    } else if (type === 'guildWars') {
        all.push(['Wars', entry.wars], ['Level', entry.level]);
    } else if (type === 'guildLevel') {
        all.push(['Level', entry.level], ['Wars', entry.wars]);
    } else {
        const label = type.endsWith('Level') ? 'Level'
            : /(Content|Completion)$/.test(type) ? 'Completed'
                : type.startsWith('guildSeason') ? 'Rating' : 'Score';
        all.push([label, entry.score]);
    }

    all.push(
        ['XP', metadata.xp ?? entry.xp],
        ['Completions', metadata.completions],
        ['Hours', metadata.playtime === undefined ? undefined : Math.floor(metadata.playtime)],
    );
    return all
        .filter(([, value]) => typeof value === 'number')
        .map(([label, value]) => ({ label, value: formatNumber(value) }));
}

/** Players who hide their profile come back as "redacted" and have no page to link to. */
export function getEntryHref(type: string, entry: LeaderboardEntry): string | null {
    if (entry.restricted || entry.name === 'redacted') return null;
    return isGuildLeaderboard(type)
        ? `/guilds/${encodeURIComponent(entry.name)}`
        : `/player/${entry.uuid || entry.name}`;
}

export function getEntryName(entry: LeaderboardEntry): string {
    return entry.name === 'redacted' ? 'Hidden player' : entry.name;
}

/** Ten made-up entries with the same fields the API sends for this board, for its loading skeleton. */
export function getPlaceholderEntries(type: string): LeaderboardEntry[] {
    const fields: Partial<LeaderboardEntry> = /^guild(Level|Territories|Wars)$/.test(type)
        ? { level: 100, xp: 1e12, territories: 10, wars: 100000 }
        : type.startsWith('guildSeason') ? { score: 1e7 }
            : /Sr|guildTotalRaids/.test(type) ? { score: 1e7, metadata: { completions: 10000 } }
                : type.endsWith('Completion') ? { score: 10000, metadata: { playtime: 5000 } }
                    : { score: 1000, metadata: { xp: 1e10, playtime: 5000 } };

    return Array.from({ length: 10 }, (_, i) => ({
        position: i + 1,
        name: 'Placeholder',
        prefix: isGuildLeaderboard(type) ? 'ABC' : undefined,
        ...fields,
    }));
}
