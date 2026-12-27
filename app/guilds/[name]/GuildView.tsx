
import Link from 'next/link';

import type { ReactNode } from 'react';

import PlayerImage from '@/components/PlayerImage';

import { formatDate, formatNumber } from '@/lib/format';

import { ArrowLeft, ArrowRight, Calendar, Crown, MapPin, Shield, Skull, Star, Sword, Trophy, Users } from 'lucide-react';

import GuildMemberListClient from './GuildMemberListClient';

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- the API's guild object is not typed
export default function GuildView({ data }: { data: any }) {

    const members = data.members || {};

    const extractMembers = (rankObj: any, rankName: string) => {

        if (!rankObj) return [];

        return Object.entries(rankObj).map(([memberName, memberData]: [string, any]) => ({
            ...memberData,
            name: memberName,
            rank: rankName
        }));

    };

    const owner = extractMembers(members.owner, 'OWNER')[0];

    const allMembers = [
        ...extractMembers(members.owner, 'OWNER'),
        ...extractMembers(members.chief, 'CHIEF'),
        ...extractMembers(members.strategist, 'STRATEGIST'),
        ...extractMembers(members.captain, 'CAPTAIN'),
        ...extractMembers(members.recruiter, 'RECRUITER'),
        ...extractMembers(members.recruit, 'RECRUIT'),
    ].sort((a, b) => (b.contributed || 0) - (a.contributed || 0))
        // Only send the browser the fields the roster shows, not the full records.
        .map(({ name, rank, uuid, contributed }) => ({ name, rank, uuid, contributed }));

    const ownerStatus = owner?.online
        ? `Online${owner.server ? ` on ${owner.server}` : ''}`
        : owner?.lastJoin ? `Last seen ${formatDate(owner.lastJoin)}` : 'Offline';

    const seasons = (Object.entries(data.seasonRanks || {}) as [string, { rating: number; finalTerritories: number }][])
        .sort(([a], [b]) => Number(b) - Number(a))
        .slice(0, 5);

    return (

        <div className="global-container">

            <header className="global-header">

                <Link href="/guilds" className="global-back-btn" aria-label="Go back">
                    <ArrowLeft />
                </Link>

                <h1 className="global-title" title={data.name}>

                    <Shield />

                    <span>{data.name} [{data.prefix}]</span>

                </h1>

            </header>

            <p className="guild-founded">

                <Calendar />

                <span>Founded: {formatDate(data.created)}</span>

            </p>

            <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
                <GuildStat label="Level" icon={<Star />} value={formatNumber(data.level)} note={`${data.xpPercent ?? 0}% to next level`} />
                <GuildStat label="Members" icon={<Users />} value={formatNumber(data.members?.total)} note={`${formatNumber(data.online)} online now`} />
                <GuildStat label="Territories" icon={<MapPin />} value={formatNumber(data.territories)} note="Currently held" />
                <GuildStat label="Wars" icon={<Sword />} value={formatNumber(data.wars)} note="All time" />
                <GuildStat label="Raids" icon={<Skull />} value={formatNumber(data.raids)} note="All time" />
                <GuildStat label="Seasons" icon={<Trophy />} value={formatNumber(Object.keys(data.seasonRanks || {}).length)} note="Played" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-12">
                {owner && (
                    <section className="panel flex flex-col">
                        <h2 className="panel-title mb-6">
                            <Crown />
                            Owner
                        </h2>

                        <div className="flex flex-1 items-center gap-6">
                            <PlayerImage uuid={owner.uuid} name={owner.name} variant="full" size={160} className="h-36 shrink-0" />

                            <dl className="min-w-0 flex-1">
                                <h3 className="mb-3 text-4xl font-jersey uppercase tracking-wide leading-none wrap-anywhere">{owner.name}</h3>
                                <InfoRow label="Status" value={ownerStatus} />
                                <InfoRow label="Joined" value={formatDate(owner.joined)} />
                                <InfoRow label="Contributed" value={`${formatNumber(owner.contributed)} XP`} />
                            </dl>
                        </div>

                        <Link href={`/player/${owner.uuid || owner.name}`} prefetch={false} className="text-link mt-6">
                            View player
                            <ArrowRight />
                        </Link>
                    </section>
                )}

                {seasons.length > 0 && (
                    <section className="panel">
                        <h2 className="panel-title mb-4">
                            <Trophy />
                            Latest seasons
                        </h2>

                        <table className="w-full table-fixed text-left">
                            <thead>
                                <tr className="border-b-2 border-black text-xs font-black uppercase tracking-widest text-black/50">
                                    <th className="py-2">Season</th>
                                    <th className="py-2 text-right">Rating</th>
                                    <th className="py-2 text-right">Territories</th>
                                </tr>
                            </thead>
                            <tbody className="font-jersey text-2xl leading-none">
                                {seasons.map(([season, result]) => (
                                    <tr key={season} className="not-last:border-b-2 border-black/10">
                                        <td className="py-2.5 text-black/50">{season}</td>
                                        <td className="py-2.5 text-right">{formatNumber(result.rating)}</td>
                                        <td className="py-2.5 text-right text-black/60">{formatNumber(result.finalTerritories)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </section>
                )}
            </div>

            <GuildMemberListClient members={allMembers} totalCount={data.members?.total || 0} />

        </div>

    );

}

function GuildStat({ label, icon, value, note }: { label: string; icon: ReactNode; value: string; note: string }) {
    return (
        <div className="guild-stat-card">
            <div className="header">
                <span className="label">{label}</span>
                {icon}
            </div>
            <div className="value">{value}</div>
            <p className="note">{note}</p>
        </div>
    );
}

function InfoRow({ label, value }: { label: string; value: string }) {
    return (
        <div className="flex flex-wrap items-center justify-between gap-x-4 border-t-2 border-black/10 py-2">
            <dt className="text-xs font-black uppercase tracking-widest text-black/50">{label}</dt>
            <dd className="text-sm font-bold">{value}</dd>
        </div>
    );
}
