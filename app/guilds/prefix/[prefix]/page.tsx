import { GuildService } from '@/api/guildService';
import { orNotFound } from '@/lib/orNotFound';

import { redirect } from 'next/navigation';

export default async function GuildByPrefixPage({

    params,

}: {

    params: Promise<{ prefix: string }>;

}) {

    const { prefix } = await params;

    const guild = await orNotFound(GuildService.getGuildByPrefix(prefix));

    redirect(`/guilds/${encodeURIComponent(guild.name)}`);

}
