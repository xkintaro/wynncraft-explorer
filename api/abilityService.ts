import { DAY, wynnFetch } from './wynnClient';

export interface ArchetypeText {
    name: string;
    description: string;
}

export const AbilityService = {
    /**
     * The API only sends these with the whole 235 KB tree. Storing that costs ISR writes,
     * and it changes with game updates only, so it is refreshed once a week.
     */
    getArchetypes: async (className: string) => {
        const tree = await wynnFetch<{ archetypes: Record<string, ArchetypeText> }>(
            `/ability/tree/${encodeURIComponent(className)}`,
            { revalidate: 7 * DAY },
        );
        return tree.archetypes;
    },
};
