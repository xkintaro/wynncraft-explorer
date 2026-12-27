import Link from 'next/link';

import { ArrowLeft, ChevronRight, Shield, Trophy } from 'lucide-react';

import PlayerImage from '@/components/PlayerImage';
import {
    getEntryHref,
    getEntryName,
    getLeaderboardName,
    getStats,
    isGuildLeaderboard,
    type LeaderboardEntry,
} from '@/lib/leaderboards';

/** Second place stands on the left and third on the right once they fit side by side. */
const PODIUM = [
    { color: 'bg-amber-100', position: 'xl:order-2' },
    { color: 'bg-slate-200', position: 'xl:order-1 xl:mt-10' },
    { color: 'bg-orange-100', position: 'xl:order-3 xl:mt-10' },
];

export default function LeaderboardView({ type, entries }: { type: string; entries: LeaderboardEntry[] }) {
    const displayName = getLeaderboardName(type);
    const others = entries.slice(3);
    const columns = others[0] ? getStats(type, others[0]).map(({ label }) => label) : [];

    return (
        <div className="global-container">
            <header className="global-header">
                <Link href="/leaderboards" className="global-back-btn" aria-label="Go back">
                    <ArrowLeft />
                </Link>

                <h1 className="global-title" title={displayName}>
                    <Trophy className="leaderboard-icon" />
                    {displayName}
                </h1>
            </header>

            {entries.length === 0 && <div className="guild-empty">This leaderboard is empty</div>}

            {/* Room on the right for the rank badge, which hangs over the card's edge */}
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-8 mb-12 pt-4 sm:pt-6 max-xl:pr-6">
                {entries.slice(0, 3).map((entry, index) => (
                    <PodiumCard key={entry.position} entry={entry} type={type} {...PODIUM[index]} />
                ))}
            </div>

            {others.length > 0 && (
                <div className="global-table-wrapper">
                    <table>
                        <thead>
                            <tr>
                                <th className="lg:w-32">Rank</th>
                                <th>Name</th>
                                {columns.map((label) => <th key={label} className="text-right lg:w-[22%]">{label}</th>)}
                            </tr>
                        </thead>
                        <tbody>
                            {others.map((entry) => {
                                const stats = getStats(type, entry);

                                return (
                                    <tr key={entry.position}>
                                        <td>#{entry.position}</td>
                                        <td><EntryName entry={entry} type={type} /></td>
                                        {columns.map((label, index) => (
                                            <td key={label} className={`text-right ${index === 0 ? 'table-main-value' : ''}`}>
                                                {stats.find((stat) => stat.label === label)?.value ?? '—'}
                                            </td>
                                        ))}
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}

function EntryName({ entry, type }: { entry: LeaderboardEntry; type: string }) {
    const href = getEntryHref(type, entry);
    const content = (
        <>
            {!isGuildLeaderboard(type) && (
                <PlayerImage uuid={href ? entry.uuid : null} name={getEntryName(entry)} variant="bust" size={64} className="table-avatar" />
            )}
            <span className="table-username">{getEntryName(entry)}</span>
            {entry.prefix && <span className="table-prefix">[{entry.prefix}]</span>}
        </>
    );

    if (!href) return <span className="flex items-center gap-3">{content}</span>;
    return <Link href={href} prefetch={false} className="flex items-center gap-3 hover:underline">{content}</Link>;
}

function PodiumCard({ entry, type, color, position }: { entry: LeaderboardEntry; type: string; color: string; position: string }) {
    const isGuild = isGuildLeaderboard(type);
    const href = getEntryHref(type, entry);
    const name = getEntryName(entry);

    return (
        <div className={`podium-card ${color} ${position}`}>
            <div className="rank-badge">#{entry.position}</div>

            <div className="flex h-full flex-col items-center text-center">
                {isGuild ? (
                    <div className="avatar-badge">
                        <div className="line" />
                        <Shield />
                    </div>
                ) : (
                    <PlayerImage uuid={href ? entry.uuid : null} name={name} variant="full" size={160} className="avatar-user" />
                )}

                <h2 className="title">{name}</h2>
                {entry.prefix && <p className="prefix">[{entry.prefix}]</p>}

                <div className="content">
                    {getStats(type, entry).map(({ label, value }, index) => (
                        <div key={label} className="item">
                            <span>{label}</span>
                            <span className={index === 0 ? 'main' : 'other'}>{value}</span>
                        </div>
                    ))}
                </div>

                {href && (
                    <Link href={href} prefetch={false} className="btn">
                        View {isGuild ? 'guild' : 'player'}
                        <ChevronRight />
                    </Link>
                )}
            </div>
        </div>
    );
}
