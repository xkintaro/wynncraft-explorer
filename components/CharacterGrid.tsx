import Link from 'next/link';

import { ArrowUpRight, ChevronRight, Crosshair, Gem, Shield, Skull, type LucideIcon } from 'lucide-react';

import { formatNumber } from '@/lib/format';

import { getClassConfig } from '@/lib/utils';

export interface CharacterSummary {
    type: string;
    reskin?: string | null;
    nickname?: string | null;
    level: number;
    xp?: number;
    xpPercent?: number;
    totalLevel?: number;
    gamemode?: string[];
    wars?: number;
    mobsKilled?: number;
}

const GAMEMODES: Record<string, { label: string; icon: LucideIcon; bg: string; text: string }> = {
    hardcore: { label: 'Hardcore', icon: Skull, bg: 'bg-red-100', text: 'text-red-600' },
    ironman: { label: 'Ironman', icon: Shield, bg: 'bg-amber-100', text: 'text-amber-700' },
    craftsman: { label: 'Craftsman', icon: Gem, bg: 'bg-blue-100', text: 'text-blue-600' },
    hunted: { label: 'Hunted', icon: Crosshair, bg: 'bg-purple-100', text: 'text-purple-600' },
};

interface CharacterGridProps {
    playerId: string;
    characters: Record<string, CharacterSummary>;
    activeCharacter?: string | null;
}

export default function CharacterGrid({ playerId, characters, activeCharacter }: CharacterGridProps) {
    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {Object.entries(characters).map(([id, character]) => (
                <CharacterCard
                    key={id}
                    href={`/player/${playerId}/characters/${id}`}
                    character={character}
                    isActive={id === activeCharacter}
                />
            ))}
        </div>
    );
}

function CharacterCard({ href, character, isActive }: { href: string; character: CharacterSummary; isActive: boolean }) {
    const config = getClassConfig(character.type);

    const Icon = config.icon;

    const xpPercent = character.xpPercent || 0;

    return (
        <div className="relative group flex flex-col frame bg-white">

            <div className={`h-2 bg-linear-to-r ${config.gradient} border-b-3 border-black box-content`} />

            <div className="flex flex-1 flex-col p-4 sm:p-6">

                <div className="flex items-start justify-between gap-3 mb-5">

                    <div className="flex items-center gap-4 min-w-0">

                        <div className={`relative size-14 shrink-0 border-2 border-black bg-linear-to-br ${config.gradient} flex items-center justify-center transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3`}>

                            <Icon className="size-7 text-white" />

                            {isActive && (
                                <div className="absolute -top-1.5 -right-1.5 size-5 bg-green-500 border-2 border-black" />
                            )}

                        </div>

                        <div className="min-w-0">

                            <div className="flex flex-wrap items-center gap-2 mb-0.5">

                                <h4 className="text-2xl font-jersey text-black uppercase tracking-wide leading-none break-words min-w-0">
                                    {character.nickname || character.type}
                                </h4>

                                {isActive && (
                                    <span className="bg-black text-white px-2 py-0.5 text-xs font-black uppercase tracking-widest">
                                        Active
                                    </span>
                                )}

                            </div>

                            <span className="text-xs font-bold text-black/50 uppercase tracking-wider">
                                {character.reskin || character.type}
                            </span>

                        </div>

                    </div>

                    <div className="flex flex-wrap justify-end gap-1.5">

                        {character.gamemode?.map((mode) => {

                            const info = GAMEMODES[mode];

                            if (!info) return null;

                            const ModeIcon = info.icon;

                            return (
                                <div key={mode} className={`size-8 border-2 border-black ${info.bg} flex items-center justify-center`} title={info.label}>
                                    <ModeIcon className={`size-4 ${info.text}`} aria-label={info.label} />
                                </div>
                            );

                        })}

                    </div>

                </div>

                <div className="mb-5">

                    <div className="flex items-end justify-between mb-2">

                        <span className="text-4xl sm:text-5xl font-jersey text-black leading-none">
                            Lv.{character.level}
                        </span>

                        <span className={`text-sm font-black ${config.textColor}`}>{xpPercent}%</span>

                    </div>

                    <div className="w-full h-3 border-2 border-black bg-black/5 overflow-hidden">
                        <div className={`h-full bg-linear-to-r ${config.gradient}`} style={{ width: `${xpPercent}%` }} />
                    </div>

                    {character.xp !== undefined && (
                        <p className="text-xs text-black/50 mt-1.5 uppercase font-black tracking-widest">
                            {formatNumber(character.xp)} XP
                        </p>
                    )}

                </div>

                <div className="flex items-stretch gap-3 mb-4">

                    <CardStat label="Total Lv." value={character.totalLevel} />

                    <CardStat label="Wars" value={character.wars} />

                    <CardStat label="Kills" value={character.mobsKilled} />

                </div>

                <Link
                    href={href}
                    prefetch={false}
                    className="group/link mt-auto flex items-center justify-between w-full p-4 border-2 border-black transition-all bg-black text-white hover:bg-white hover:text-black"
                >

                    <span className="flex items-center gap-3 text-sm font-bold uppercase tracking-wider">
                        <ArrowUpRight className="size-5" />
                        View Details
                    </span>

                    <ChevronRight className="size-5 transition-transform group-hover/link:translate-x-1" />

                </Link>

            </div>

        </div>
    );
}

function CardStat({ label, value }: { label: string; value: number | undefined }) {
    if (value === undefined) return null;

    return (
        <div className="flex-1 min-w-0 border-2 border-black p-3 text-center">

            <p className="text-xs font-black text-black/50 uppercase tracking-widest mb-0.5">
                {label}
            </p>

            <p className="text-xl font-jersey text-black leading-none">
                {formatNumber(value)}
            </p>

        </div>
    );
}
