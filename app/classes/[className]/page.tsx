import type { Metadata } from 'next';

import { AbilityService } from '@/api/abilityService';
import { ClassService } from '@/api/classService';

import ClassView from './ClassView';

type Props = { params: Promise<{ className: string }> };

export const dynamicParams = false;

export async function generateStaticParams() {
    return Object.keys(await ClassService.getAll()).map((className) => ({ className }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { name, lore } = await ClassService.getClass((await params).className);
    return { title: name, description: lore };
}

export default async function ClassPage({ params }: Props) {
    const { className } = await params;
    const [details, archetypes] = await Promise.all([
        ClassService.getClass(className),
        AbilityService.getArchetypes(className),
    ]);

    return <ClassView className={className} details={details} archetypes={archetypes} />;
}
