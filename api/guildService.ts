import { wynnFetch } from './wynnClient';

interface TerritoryInfo {
    guild?: { name: string; prefix: string };
    acquired: string;
    location: { start: [number, number] };
}

export const GuildService = {
    getGuild: (name: string, identifier?: string) => {
        const query = identifier ? `?identifier=${identifier}` : '';
        return wynnFetch(`/guild/${encodeURIComponent(name)}${query}`);
    },

    getGuildByPrefix: (prefix: string, identifier?: string) => {
        const query = identifier ? `?identifier=${identifier}` : '';
        return wynnFetch<{ name: string }>(`/guild/prefix/${encodeURIComponent(prefix)}${query}`);
    },

    getGuildList: () => {
        return wynnFetch<Record<string, { uuid: string; prefix: string }>>('/guild/list/guild');
    },

    getTerritoryList: () => {
        return wynnFetch<Record<string, TerritoryInfo>>('/guild/list/territory');
    },
};
