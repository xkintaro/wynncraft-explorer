
import Link from 'next/link';

import CharacterGrid, { type CharacterSummary } from '@/components/CharacterGrid';

import CountPanel from '@/components/CountPanel';

import { getLeaderboardName } from '@/lib/leaderboards';

import PlayerImage from '@/components/PlayerImage';

import { formatDate, formatNumber } from '@/lib/format';

import {
    ArrowLeft,
    Shield,
    Clock,
    Calendar,
    Globe,
    Sword,
    Trophy,
    Box,
    Compass,
    Flame,
    Zap,
    ScrollText,
    Map as MapIcon,
    Users,
    Sparkles,
    TrendingUp,
    Crown,
    Target,
    ChevronRight,
    Swords,
    MapPin,
} from 'lucide-react';

import React from 'react';

import { RANK_CONFIG } from '@/lib/constants';

import { getClassConfig } from '@/lib/utils';

/* eslint-disable @typescript-eslint/no-explicit-any -- the API's player and guild objects are not typed */
interface PlayerViewProps {
    uuid: string;
    player: any;
    characters: Record<string, CharacterSummary> | null;
    guild: any;
}
/* eslint-enable @typescript-eslint/no-explicit-any */

export default function PlayerView({ uuid, player: playerData, characters: charactersData, guild: guildData }: PlayerViewProps) {

    const characterEntries = charactersData ? Object.entries(charactersData) : [];

    const totalCharacters = characterEntries.length;

    const lastJoin = playerData.lastJoin ? new Date(playerData.lastJoin) : null;

    const now = new Date();

    const diffMs = lastJoin ? now.getTime() - lastJoin.getTime() : 0;

    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));

    const diffDays = Math.floor(diffHours / 24);

    const lastSeenText = playerData.online
        ? 'Online'
        : diffDays > 0
            ? `${diffDays} ${diffDays === 1 ? 'day' : 'days'} ago`
            : diffHours > 0
                ? `${diffHours} ${diffHours === 1 ? 'hour' : 'hours'} ago`
                : lastJoin
                    ? 'Recently'
                    : 'Last seen hidden';

    const firstJoin = playerData.firstJoin ? new Date(playerData.firstJoin) : null;

    const yearsPlayed = firstJoin ? Math.floor((now.getTime() - firstJoin.getTime()) / (1000 * 60 * 60 * 24 * 365)) : 0;

    const isVeteran = yearsPlayed >= 2;

    const classStats: Record<string, { count: number; totalLevel: number; maxLevel: number; totalXp: number }> = {};

    characterEntries.forEach(([, char]: any) => {

        const type = char.type || 'UNKNOWN';

        if (!classStats[type]) {
            classStats[type] = { count: 0, totalLevel: 0, maxLevel: 0, totalXp: 0 };
        }

        classStats[type].count++;

        classStats[type].totalLevel += char.level || 0;

        classStats[type].maxLevel = Math.max(classStats[type].maxLevel, char.level || 0);

        classStats[type].totalXp += char.xp || 0;

    });

    const highestChar = characterEntries.reduce((best: [string, any] | null, entry: [string, any]) => {

        const [, char] = entry;

        if (!best || char.level > best[1].level) return entry;

        return best;

    }, null as [string, any] | null);

    const totalLevelsInRadar = characterEntries.reduce((sum, [, char]: any) => sum + (char.level || 0), 0);

    const memberCount = guildData?.members ? Object.values(guildData.members).reduce((sum: number, rank: any) => {

        if (typeof rank === 'object' && rank !== null) {

            return sum + Object.keys(rank).length;

        }

        return sum;

    }, 0) : '??';

    const playerRank = playerData.guild?.rank || 'RECRUIT';

    const rankConfig = RANK_CONFIG[playerRank] || RANK_CONFIG.RECRUIT;

    const rankings = (Object.entries(playerData.ranking || {}) as [string, number][]).sort(([, a], [, b]) => a - b);

    const pvp = playerData.globalData?.pvp;

    return (

        <div className="global-container">

            <header className="mb-10 relative">

                <Link href="/player" className="global-back-btn mb-6" aria-label="Go back">
                    <ArrowLeft />
                </Link>

                <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">

                    <div className="flex items-center gap-4 sm:gap-6 min-w-0 max-w-full">

                        <div className="relative group shrink-0">

                            <div className="relative size-20 sm:size-28 bg-white flex items-center justify-center p-2 frame overflow-hidden">

                                <PlayerImage uuid={playerData.uuid} name={playerData.username} variant="bust" size={256} className="size-full" />

                            </div>

                            <div className={`absolute -bottom-2 -right-2 w-9 h-9 flex items-center justify-center border-2 border-black ${playerData.online ? 'bg-green-500' : 'bg-slate-300'}`}>

                                <div className={`w-2.5 h-2.5 bg-white ${playerData.online ? 'animate-pulse' : ''}`} />

                            </div>

                        </div>

                        <div className="min-w-0">

                            <div className="flex items-center gap-3 mb-1.5 flex-wrap">

                                <div className="flex flex-col">

                                    <h1 className="text-4xl sm:text-6xl break-words font-jersey text-black tracking-wide uppercase leading-none">
                                        {playerData.username}
                                    </h1>

                                    {playerData.nickname && (
                                        <p className="text-sm font-bold text-black/50 mt-1 uppercase tracking-widest italic">
                                            &quot;{playerData.nickname}&quot;
                                        </p>
                                    )}

                                </div>

                                <div className="flex flex-wrap gap-2">

                                    <span className="bg-amber-100 text-amber-700 px-3 py-1 text-xs font-black uppercase tracking-widest border-2 border-black">
                                        {playerData.rank}
                                    </span>

                                    {isVeteran && (

                                        <span className="bg-purple-100 text-purple-700 px-3 py-1 text-xs font-black uppercase tracking-widest border-2 border-black flex items-center gap-1.5">

                                            <Crown className="w-3 h-3" />

                                            <span>{yearsPlayed} Years</span>

                                        </span>

                                    )}

                                    {playerData.supportRank && (

                                        <span className="bg-emerald-100 text-emerald-700 px-3 py-1 text-xs font-black uppercase tracking-widest border-2 border-black">

                                            {playerData.supportRank}

                                        </span>

                                    )}

                                </div>

                            </div>

                            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-black/50 text-sm font-medium">

                                <span className="flex items-center gap-2">

                                    <Globe className={`w-4 h-4 ${playerData.online ? 'text-green-400' : 'text-black/50'}`} />

                                    <span>{playerData.online ? `${playerData.server} Server` : lastSeenText}</span>

                                </span>

                                <span className="flex items-center gap-2">

                                    <Calendar className="w-4 h-4 text-black/50" />

                                    <span>First Join: {formatDate(firstJoin)}</span>

                                </span>

                                <span className="flex items-center gap-2">

                                    <Users className="w-4 h-4 text-black/50" />

                                    <span>{totalCharacters} Characters</span>

                                </span>

                            </div>

                        </div>

                    </div>

                </div>

            </header>

            {guildData && (

                <div className="mb-10 relative frame bg-white p-4 sm:p-6">

                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-6 sm:mb-8">

                        <div className="flex items-center gap-4 sm:gap-6 min-w-0">

                            <div className="size-14 sm:size-20 shrink-0 border-2 border-black bg-amber-400 flex items-center justify-center">

                                <Shield className="size-7 sm:size-10 text-black" />

                            </div>

                            <div>

                                <p className="text-xs font-black text-black/50 uppercase tracking-[0.2em] mb-1">
                                    Guild Profile
                                </p>

                                <h3 className="text-3xl sm:text-4xl break-words font-jersey text-black uppercase tracking-wider leading-none">
                                    {guildData.name}
                                </h3>

                                {guildData.prefix && (

                                    <span className="text-lg font-jersey text-black/50 mt-1 inline-block">
                                        [{guildData.prefix}]
                                    </span>

                                )}

                            </div>

                        </div>

                        <div className={`px-6 py-3 border-2 border-black ${rankConfig.bg}`}>

                            <p className="text-xs font-black text-black/60 uppercase tracking-widest">
                                Rank
                            </p>

                            <div className="flex items-center gap-2">

                                <p className="text-lg font-jersey text-black uppercase tracking-wider">
                                    {rankConfig.label}
                                </p>

                                {playerData.guild?.rankStars && (

                                    <span className="text-black text-xs tracking-tighter">
                                        {playerData.guild.rankStars}
                                    </span>

                                )}

                            </div>

                        </div>

                    </div>

                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6 sm:mb-8">

                        <div className="border-2 border-black p-4 sm:p-5 bg-white">

                            <Users className="w-6 h-6 text-blue-500 mb-3" />

                            <p className="text-xs font-black text-black/50 uppercase tracking-widest mb-1">
                                Members
                            </p>

                            <p className="text-3xl font-jersey text-black leading-none">
                                {memberCount}
                            </p>

                        </div>

                        <div className="border-2 border-black p-4 sm:p-5 bg-white">

                            <TrendingUp className="w-6 h-6 text-emerald-500 mb-3" />

                            <p className="text-xs font-black text-black/50 uppercase tracking-widest mb-1">
                                Level
                            </p>

                            <p className="text-3xl font-jersey text-black leading-none">
                                {guildData.level || '??'}
                            </p>

                        </div>

                        <div className="border-2 border-black p-4 sm:p-5 bg-white">

                            <Swords className="w-6 h-6 text-red-500 mb-3" />

                            <p className="text-xs font-black text-black/50 uppercase tracking-widest mb-1">
                                Wars
                            </p>

                            <p className="text-3xl font-jersey text-black leading-none">
                                {formatNumber(guildData.wars)}
                            </p>

                        </div>

                        <div className="border-2 border-black p-4 sm:p-5 bg-white">

                            <MapPin className="w-6 h-6 text-amber-500 mb-3" />

                            <p className="text-xs font-black text-black/50 uppercase tracking-widest mb-1">
                                Territories
                            </p>

                            <p className="text-3xl font-jersey text-black leading-none">
                                {formatNumber(guildData.territories)}
                            </p>

                        </div>

                    </div>

                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t-2 border-black/10 pt-6">

                        <div className="flex items-center gap-3 text-black/50 text-sm font-black uppercase tracking-widest">

                            <Calendar className="w-4 h-4" />

                            <span>Founded: {formatDate(guildData.created)}</span>

                        </div>

                        <Link
                            href={`/guilds/${encodeURIComponent(guildData.name)}`}
                            prefetch={false}
                            className="flex items-center justify-center gap-3 bg-black text-white px-6 py-3 border-2 border-black hover:bg-white hover:text-black transition-all font-black uppercase tracking-widest text-xs shadow-retro-sm hover:shadow-none"
                        >

                            Guild Details

                            <ChevronRight className="w-4 h-4" />

                        </Link>

                    </div>

                </div>

            )}

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">

                <div className="lg:col-span-4 min-w-0">

                    <div className="panel h-full flex items-center justify-center">

                        <div className="flex w-full flex-col items-center">

                            <PlayerImage uuid={playerData.uuid} name={playerData.username} variant="full" size={400} className="h-60 sm:h-80 max-w-full pointer-events-none select-none" />

                            <div className="mt-6 flex flex-col gap-4 w-full">

                                <div className="border-2 border-black p-6 flex items-center justify-between">

                                    <div className="text-left">

                                        <p className="text-xs font-black text-black/50 uppercase tracking-widest mb-1">
                                            Total Level
                                        </p>

                                        <p className="text-3xl font-jersey text-black leading-none">
                                            {formatNumber(playerData.globalData?.totalLevel, '??')}
                                        </p>

                                    </div>

                                    <Trophy className="w-8 h-8 text-amber-500 opacity-20" />

                                </div>

                                <div className="border-2 border-black p-6 flex items-center justify-between">

                                    <div className="text-left">

                                        <p className="text-xs font-black text-black/50 uppercase tracking-widest mb-1">
                                            Playtime
                                        </p>

                                        <p className="text-3xl font-jersey text-black leading-none">
                                            {playerData.playtime ? `${formatNumber(Math.floor(playerData.playtime))} HOURS` : 'Hidden'}
                                        </p>

                                    </div>

                                    <Clock className="w-8 h-8 text-blue-500 opacity-20" />

                                </div>

                                <div className="border-2 border-black p-6 flex items-center justify-between">

                                    <div className="text-left">

                                        <p className="text-xs font-black text-black/50 uppercase tracking-widest mb-1">
                                            Level / Hour
                                        </p>

                                        <p className="text-3xl font-jersey text-black leading-none">
                                            {playerData.playtime && playerData.globalData?.totalLevel
                                                ? (playerData.globalData.totalLevel / playerData.playtime).toFixed(1)
                                                : '??'}
                                        </p>

                                    </div>

                                    <TrendingUp className="w-8 h-8 text-indigo-500 opacity-20" />

                                </div>

                            </div>

                        </div>

                    </div>

                </div>

                <div className="lg:col-span-8 min-w-0 space-y-6 lg:space-y-8">

                    <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4">

                        <StatCard
                            icon={<Sword className="text-red-500" />}
                            label="Mobs Killed"
                            value={playerData.globalData?.mobsKilled}
                        />

                        <StatCard
                            icon={<ScrollText className="text-blue-500" />}
                            label="Completed Quests"
                            value={playerData.globalData?.completedQuests}
                        />

                        <StatCard
                            icon={<Box className="text-amber-500" />}
                            label="Chests Found"
                            value={playerData.globalData?.chestsFound}
                        />

                        <StatCard
                            icon={<Compass className="text-emerald-500" />}
                            label="Content Completion"
                            value={playerData.globalData?.contentCompletion}
                        />

                        <StatCard
                            icon={<MapIcon className="text-indigo-500" />}
                            label="Caves Discovered"
                            value={playerData.globalData?.caves}
                        />

                        <StatCard
                            icon={<Zap className="text-orange-500" />}
                            label="World Events"
                            value={playerData.globalData?.worldEvents}
                        />

                        <StatCard
                            icon={<Shield className="text-rose-500" />}
                            label="Wars"
                            value={playerData.globalData?.wars}
                        />

                        <StatCard
                            icon={<Trophy className="text-purple-500" />}
                            label="Lootruns"
                            value={playerData.globalData?.lootruns}
                        />

                    </div>

                    <div className="panel">

                        <h3 className="text-3xl font-jersey flex items-center gap-3 uppercase tracking-wide">

                            <Target className="w-6 h-6 text-indigo-500" />

                            Class Distribution

                        </h3>

                        <p className="text-sm text-black/50 font-medium mt-1">

                            {totalCharacters} characters • {formatNumber(totalLevelsInRadar)} levels in total

                        </p>

                        <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">

                        {highestChar && (

                            <div className="bg-amber-50 p-4 border-2 border-black flex items-center gap-4">

                                <div className="size-12 shrink-0 border-2 border-black bg-amber-400 flex items-center justify-center">

                                    <Trophy className="size-6 text-black" />

                                </div>

                                <div>

                                    <p className="text-xs font-black text-amber-600 uppercase tracking-widest">
                                        Strongest Character
                                    </p>

                                    <p className="text-2xl font-jersey text-black leading-none uppercase">

                                        {highestChar[1].nickname || highestChar[1].type} — Lv.{highestChar[1].level}

                                    </p>

                                    <p className="text-xs text-black/50 font-medium mt-0.5">
                                        {formatNumber(highestChar[1].xp)} XP
                                    </p>

                                </div>

                            </div>

                        )}

                        

                            {Object.entries(classStats).map(([type, stats]) => {

                                const config = getClassConfig(type);

                                const Icon = config.icon;

                                const color = config.color;

                                const maxPossibleLevel = 121;

                                const percent = (stats.maxLevel / maxPossibleLevel) * 100;

                                return (

                                    <div
                                        key={type}
                                        className="border-2 border-black p-4"
                                    >

                                        <div className="flex items-center justify-between mb-3">

                                            <div className="flex items-center gap-3">

                                                <div
                                                    className="w-10 h-10 flex items-center justify-center"
                                                    style={{ backgroundColor: `${color}15` }}
                                                >

                                                    <Icon className="w-5 h-5" style={{ color }} />

                                                </div>

                                                <div>

                                                    <p className="font-bold text-black text-sm uppercase tracking-wider">
                                                        {type}
                                                    </p>

                                                    <p className="text-xs text-black/50">
                                                        {stats.count} characters
                                                    </p>

                                                </div>

                                            </div>

                                            <div className="text-right">

                                                <p className="text-2xl font-jersey text-black leading-none">
                                                    Lv.{stats.maxLevel}
                                                </p>

                                                <p className="text-xs font-bold text-black/50 uppercase">
                                                    highest
                                                </p>

                                            </div>

                                        </div>

                                        <div className="w-full h-2 bg-black/10 overflow-hidden">

                                            <div
                                                className="h-full transition-all duration-1000"
                                                style={{
                                                    width: `${percent}%`,
                                                    background: `linear-gradient(90deg, ${color}, ${color}99)`
                                                }}
                                            />

                                        </div>

                                    </div>

                                );

                            })}

                        </div>

                    </div>

                </div>

            </div>

            <div className="mt-6 lg:mt-8 space-y-6 lg:space-y-8">

                {rankings.length > 0 && (
                    <section className="panel">
                        <h2 className="panel-title mb-4">
                            <Trophy className="text-amber-500" />
                            Rankings
                        </h2>

                        <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-10">
                            {rankings.map(([type, position]) => (
                                <div key={type} className="flex items-center justify-between gap-4 border-b-2 border-black/10 py-2.5">
                                    <dt className="text-sm">{getLeaderboardName(type)}</dt>
                                    <dd className="font-jersey text-2xl leading-none text-amber-600">#{formatNumber(position)}</dd>
                                </div>
                            ))}
                        </dl>
                    </section>
                )}

                {characterEntries.length > 0 && (
                    <section>
                        <div className="flex items-center justify-between gap-4 mb-5">
                            <h2 className="panel-title">
                                <Sparkles className="text-purple-500" />
                                Characters
                            </h2>
                            <span className="count-badge">Total: {totalCharacters}</span>
                        </div>
                        <CharacterGrid playerId={uuid} characters={charactersData ?? {}} activeCharacter={playerData.activeCharacter} />
                    </section>
                )}

                <CountPanel title="Dungeons" icon={<Flame className="text-red-500" />} counts={playerData.globalData?.dungeons} />

                <div className="grid grid-cols-1 lg:auto-cols-fr lg:grid-flow-col lg:grid-cols-none gap-6 lg:gap-8">
                    <CountPanel title="Raids" icon={<Shield className="text-purple-500" />} counts={playerData.globalData?.raids} columns="" />
                    <CountPanel title="Guild raids" icon={<Users className="text-emerald-500" />} counts={playerData.globalData?.guildRaids} columns="" />
                </div>

                {pvp && (
                    <section className="panel">
                        <h2 className="panel-title mb-5">
                            <Sword className="text-rose-500" />
                            PvP
                        </h2>

                        <dl className="grid grid-cols-3 gap-3">
                            {[
                                ['Kills', formatNumber(pvp.kills)],
                                ['Deaths', formatNumber(pvp.deaths)],
                                ['K/D ratio', pvp.deaths > 0 ? (pvp.kills / pvp.deaths).toFixed(2) : formatNumber(pvp.kills)],
                            ].map(([label, value]) => (
                                <div key={label} className="border-2 border-black p-3 sm:p-5 text-center">
                                    <dt className="mb-1 text-xs font-black uppercase tracking-widest text-black/50">{label}</dt>
                                    <dd className="font-jersey text-3xl leading-none">{value}</dd>
                                </div>
                            ))}
                        </dl>
                    </section>
                )}

            </div>

        </div>

    );
}

function StatCard({ icon, label, value }: { icon: React.ReactNode, label: string, value: number | undefined }) {

    return (

        <div className="p-4 sm:p-5 frame bg-white">

            <div className="mb-4">
                {icon}
            </div>

            <p className="text-xs font-black text-black/50 uppercase tracking-widest mb-1">
                {label}
            </p>

            <p className="text-3xl font-jersey text-black leading-none">
                {formatNumber(value, '??')}
            </p>

        </div>

    );

}
