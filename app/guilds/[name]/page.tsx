import type { Metadata } from 'next';

import { GuildService } from '@/api/guildService';
import { orNotFound } from '@/lib/orNotFound';

import GuildView from './GuildView';

type Props = { params: Promise<{ name: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const name = decodeURIComponent((await params).name);
    return { title: name, description: `Members, level, wars and territories of the ${name} guild.` };
}

export default async function GuildDetailPage({ params }: Props) {
    const name = decodeURIComponent((await params).name);
    return <GuildView data={await orNotFound(GuildService.getGuild(name))} />;
}
