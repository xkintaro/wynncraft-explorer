
import Link from 'next/link';

import CountPanel from '@/components/CountPanel';

import PlayerImage from '@/components/PlayerImage';

import { formatNumber } from '@/lib/format';

import { ArrowLeft, Shield, Sword, Target, Flame, ScrollText, Skull, Gem, ChevronRight, Activity, Hammer } from 'lucide-react';

import { SKILL_CONFIG } from '@/lib/constants';

import { getClassConfig } from '@/lib/utils';

interface CharacterViewProps {
    uuid: string;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any -- the API's character object is not typed
    character: any;
    player: { uuid: string; username: string } | null;
}

export default function CharacterView({ uuid, character: charData, player: playerData }: CharacterViewProps) {

    const config = getClassConfig(charData.type);

    const Icon = config.icon;

    const playerUsername = playerData?.username || uuid;

    const playerUuid = playerData?.uuid || uuid;

    const gamemodes = charData.gamemode || [];

    const isHardcore = gamemodes.includes('hardcore');

    const isIronman = gamemodes.includes('ironman');

    const isCraftsman = gamemodes.includes('craftsman');

    const isHunted = gamemodes.includes('hunted');

    const skillPoints = charData.skillPoints || {};

    const totalSkillPoints = Object.values(skillPoints).reduce(

        (sum: number, val: any) => sum + (typeof val === 'number' ? val : 0), 0

    );

    const completedQuests = charData.quests || [];

    const questCount = completedQuests.length;

    const professions = charData.professions || {};

    const dungeons = charData.dungeons || {};

    const raids = charData.raids || {};

    return (
        <div className="global-container">

            <nav className="mb-6 sm:mb-8 min-h-10 max-xl:pr-14 flex flex-wrap items-center gap-2 text-sm font-medium text-black/50">

                <Link href="/">
                    Home
                </Link>

                <ChevronRight className="w-4 h-4" />

                <Link href={`/player/${uuid}`} prefetch={false}>
                    {playerUsername}
                </Link>

                <ChevronRight className="w-4 h-4" />

                <Link href={`/player/${uuid}/characters`} prefetch={false}>
                    Characters
                </Link>

                <ChevronRight className="w-4 h-4" />

                <span className={config.textColor}>
                    {charData.nickname || charData.type}
                </span>

            </nav>

            <div className="relative overflow-hidden mb-6 sm:mb-10 frame">

                <div className={`absolute inset-0 bg-linear-to-br ${config.gradient} opacity-90`} />

                <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PHBhdHRlcm4gaWQ9ImdyaWQiIHdpZHRoPSI0MCIgaGVpZ2h0PSI0MCIgcGF0dGVyblVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+PHBhdGggZD0iTSAwIDEwIEwgNDAgMTAgTSAxMCAwIEwgMTAgNDAiIGZpbGw9Im5vbmUiIHN0cm9rZT0icmdiYSgyNTUsMjU1LDI1NSwwLjA4KSIgc3Ryb2tlLXdpZHRoPSIxIi8+PC9wYXR0ZXJuPjwvZGVmcz48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSJ1cmwoI2dyaWQpIi8+PC9zdmc+')] opacity-50" />

                <div className="relative z-10 p-6 sm:p-10 flex flex-col md:flex-row items-center gap-8">

                    <div className="relative shrink-0">

                        <PlayerImage uuid={playerUuid} name={playerUsername} variant="full" size={350} className="h-52 sm:h-72" />

                        <div className="absolute -bottom-4 -right-4 w-16 h-16 bg-white border-2 border-black flex items-center justify-center">

                            <Icon className="w-9 h-9" style={{ color: config.color }} />

                        </div>

                    </div>

                    <div className="flex-1 w-full min-w-0 text-white text-center md:text-left">

                        <div className="flex min-h-6 items-center gap-3 mb-2 justify-center md:justify-start flex-wrap">

                            <span className="text-xs font-black text-white/80 uppercase tracking-[0.3em]">
                                {charData.type}
                            </span>

                            {charData.reskin && (

                                <span className="bg-white/20 text-white px-3 py-1 text-xs font-black uppercase tracking-widest">
                                    {charData.reskin}
                                </span>

                            )}

                            {isHardcore && (

                                <span className="bg-red-600/30 text-white px-3 py-1 text-xs font-black uppercase tracking-widest flex items-center gap-1.5">

                                    <Skull className="w-3 h-3" />

                                    Hardcore

                                </span>

                            )}

                            {isIronman && (

                                <span className="bg-amber-600/30 text-white px-3 py-1 text-xs font-black uppercase tracking-widest flex items-center gap-1.5">

                                    <Shield className="w-3 h-3" />

                                    Ironman

                                </span>

                            )}

                            {isCraftsman && (

                                <span className="bg-emerald-600/30 text-white px-3 py-1 text-xs font-black uppercase tracking-widest flex items-center gap-1.5">

                                    <Hammer className="w-3 h-3" />

                                    Craftsman

                                </span>

                            )}

                            {isHunted && (

                                <span className="bg-orange-600/30 text-white px-3 py-1 text-xs font-black uppercase tracking-widest flex items-center gap-1.5">

                                    <Target className="w-3 h-3" />

                                    Hunted

                                </span>

                            )}

                        </div>

                        <h1 className="text-4xl sm:text-6xl lg:text-7xl break-words font-jersey uppercase tracking-wider leading-none mb-3">
                            {charData.nickname || charData.type}
                        </h1>

                        <p className="text-white/90 text-sm font-bold uppercase tracking-wider mb-6">
                            {playerUsername}&apos;s Character
                        </p>

                        <div className="max-w-md mx-auto md:mx-0">

                            <div className="flex items-end justify-between mb-2">

                                <span className="text-5xl font-jersey leading-none">
                                    Lv.{charData.level}
                                </span>

                                <span className="text-lg font-bold text-white/80">
                                    {charData.xpPercent || 0}%
                                </span>

                            </div>

                            <div className="w-full h-3 bg-black/25 overflow-hidden">

                                <div
                                    className="h-full bg-white transition-all duration-1000 relative"
                                    style={{ width: `${charData.xpPercent || 0}%` }}
                                >

                                </div>

                            </div>

                            <p className="text-white/80 text-sm font-medium mt-1.5">
                                {formatNumber(charData.xp)} XP • Total Level: {formatNumber(charData.totalLevel)}
                            </p>

                        </div>

                    </div>

                    <Link
                        href={`/player/${uuid}`}
                        prefetch={false}
                        className="max-md:hidden absolute top-6 right-6 bg-white/10 px-6 py-3 border-2 border-white/40 text-white font-bold text-xs uppercase tracking-widest hover:bg-white/20 transition-all flex items-center gap-2"
                    >

                        <ArrowLeft className="w-4 h-4" />

                        Back

                    </Link>

                </div>

            </div>

            <div className="space-y-6 sm:space-y-8">

                {/* The API sends null when the player hides their build */}
                {charData.skillPoints && (

                    <div className="panel">

                        <div className="flex items-center justify-between mb-5">

                            <h3 className="text-3xl font-jersey flex items-center gap-3 uppercase tracking-wide">

                                <Activity className="w-6 h-6" style={{ color: config.color }} />

                                Skill Points

                            </h3>

                            <span className="bg-black text-white px-3 sm:px-4 py-2 text-xs whitespace-nowrap font-black uppercase tracking-widest">
                                TOTAL: {totalSkillPoints}
                            </span>

                        </div>

                        <div className="space-y-4">

                            {Object.entries(SKILL_CONFIG).map(([key, info]) => {

                                const value = skillPoints[key] || 0;

                                const maxPoints = 150;

                                const percent = (value / maxPoints) * 100;

                                const SkillIcon = info.icon;

                                return (

                                    <div key={key}>

                                        <div className="flex items-center justify-between mb-1">

                                            <div className="flex items-center gap-2">

                                                <SkillIcon className="w-4 h-4" style={{ color: info.color }} />

                                                <span className="text-sm font-bold text-black/50 uppercase tracking-wider">
                                                    {info.label}
                                                </span>

                                            </div>

                                            <span className="font-jersey text-xl text-black">{value}</span>

                                        </div>

                                        <div className="w-full h-2 bg-black/10 overflow-hidden">

                                            <div
                                                className="h-full transition-all duration-1000"
                                                style={{
                                                    width: `${Math.min(100, percent)}%`,
                                                    background: info.color
                                                }}
                                            />

                                        </div>

                                    </div>

                                );

                            })}

                        </div>

                    </div>

                )}

                <div className="panel">

                    <h3 className="text-3xl font-jersey flex items-center gap-3 uppercase tracking-wide mb-5">

                        <Sword className="w-6 h-6 text-rose-500" />

                        General Stats

                    </h3>

                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">

                        <MiniStat
                            label="Mobs Killed"
                            value={charData.mobsKilled}
                        />

                        <MiniStat
                            label="Deaths"
                            value={charData.deaths}
                        />

                        <MiniStat
                            label="PvP Kills"
                            value={charData.pvp?.kills}
                        />

                        <MiniStat
                            label="PvP Deaths"
                            value={charData.pvp?.deaths}
                        />

                        <MiniStat
                            label="Wars"
                            value={charData.wars}
                        />

                        <MiniStat
                            label="Chests Found"
                            value={charData.chestsFound}
                        />

                        <MiniStat
                            label="Playtime"
                            value={charData.playtime ? `${formatNumber(Math.round(charData.playtime))}h` : null}
                        />

                        <MiniStat
                            label="Blocks Walked"
                            // The API's counter overflows into negative numbers for very active players
                            value={charData.blocksWalked >= 0 ? charData.blocksWalked : null}
                        />

                        <MiniStat
                            label="Logins"
                            value={charData.logins}
                        />

                        <MiniStat
                            label="Discoveries"
                            value={charData.discoveries}
                        />

                        <MiniStat
                            label="World Events"
                            value={charData.worldEvents}
                        />

                        <MiniStat
                            label="Caves"
                            value={charData.caves}
                        />

                        <MiniStat
                            label="Lootruns"
                            value={charData.lootruns}
                        />

                        <MiniStat
                            label="Content Completion"
                            value={charData.contentCompletion}
                        />

                        <MiniStat
                            label="Items Identified"
                            value={charData.itemsIdentified}
                        />

                        <MiniStat
                            label="Pre-Economy"
                            value={charData.preEconomy}
                        />

                    </div>

                    {(charData.pvp?.kills > 0 || charData.pvp?.deaths > 0) && (

                        <div className="mt-3 sm:mt-4 p-4 border-2 border-black text-center">

                            <p className="text-xs font-black text-black/50 uppercase tracking-widest">
                                PvP K/D
                            </p>

                            <p className="text-3xl font-jersey text-black leading-none">

                                {charData.pvp.deaths > 0
                                    ? (charData.pvp.kills / charData.pvp.deaths).toFixed(2)
                                    : charData.pvp.kills || '0'}

                            </p>

                        </div>

                    )}

                </div>

                {Object.keys(professions).length > 0 && (

                    <div className="panel">

                        <h3 className="text-3xl font-jersey flex items-center gap-3 uppercase tracking-wide mb-5">

                            <Gem className="w-6 h-6 text-emerald-500" />

                            Professions

                        </h3>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">

                            {Object.entries(professions).map(([name, data]: [string, any]) => {

                                const level = data?.level || 0;

                                const xpPercent = data?.xpPercent || 0;

                                return (

                                    <div key={name} className="p-4 border-2 border-black">

                                        <div className="flex items-center justify-between mb-3">

                                            <span className="text-sm font-black text-black uppercase tracking-wider">
                                                {name}
                                            </span>

                                            <span className="text-2xl font-jersey text-black">
                                                Lv.{level}
                                            </span>

                                        </div>

                                        <div className="w-full h-2 bg-black/10 overflow-hidden">

                                            <div
                                                className={`h-full bg-linear-to-r ${config.gradient}`}
                                                style={{ width: `${xpPercent}%` }}
                                            />

                                        </div>

                                        <p className="text-xs text-black/50 mt-3">
                                            {xpPercent}% XP
                                        </p>

                                    </div>

                                );

                            })}

                        </div>

                    </div>

                )}

                <CountPanel title="Dungeons" icon={<Flame className="text-red-500" />} counts={dungeons} />

                <CountPanel title="Raids" icon={<Shield className="text-purple-500" />} counts={raids} />

                {questCount > 0 && (

                    <div className="panel">

                        <div className="flex items-center justify-between mb-5">

                            <h3 className="text-3xl font-jersey flex items-center gap-3 uppercase tracking-wide">

                                <ScrollText className="w-6 h-6 text-blue-500" />

                                Quests

                            </h3>

                            <span className="bg-black text-white px-3 sm:px-4 py-2 text-xs whitespace-nowrap font-black uppercase tracking-widest">
                                TOTAL: {questCount}
                            </span>

                        </div>

                        <div className="flex flex-wrap gap-2">

                            {completedQuests.map((quest: string, i: number) => (

                                <span
                                    key={i}
                                    className="border-2 border-black px-4 py-2 text-xs font-semibold"
                                >

                                    {quest}

                                </span>

                            ))}

                        </div>

                    </div>

                )}

            </div>

        </div>
    );

}

function MiniStat({ label, value }: { label: string; value: number | string | null | undefined }) {

    return (

        <div className="p-4 border-2 border-black text-center">

            <p className="text-xs font-black text-black/50 uppercase">
                {label}
            </p>

            <p className="text-2xl font-jersey text-black leading-none">
                {typeof value === 'number' ? formatNumber(value) : value ?? '—'}
            </p>

        </div>

    );
}