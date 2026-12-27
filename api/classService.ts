import { DAY, wynnFetch } from './wynnClient';

export interface ClassDetails {
    id: string;
    name: string;
    lore: string;
    overallDifficulty: number;
    overallMax: number;
    archetypes: Record<string, {
        name: string;
        difficulty: number;
        max: number;
        damage: number;
        defence: number;
        range: number;
        speed: number;
    }>;
}

export const ClassService = {
    getAll: () => {
        return wynnFetch<Record<string, { name: string; overallDifficulty: number }>>('/classes', { revalidate: DAY });
    },
    getClass: (className: string) => {
        return wynnFetch<ClassDetails>(`/classes/${encodeURIComponent(className)}`, { revalidate: DAY });
    },
};
