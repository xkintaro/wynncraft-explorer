import Link from 'next/link';

import { ArrowRight } from 'lucide-react';

import PlayerImage from '@/components/PlayerImage';
import { getEntryHref, getEntryName, getStats, type LeaderboardEntry } from '@/lib/leaderboards';

/** Short ranking card that links to the players and to the full board. */
export default function TopPlayers({ type, title, entries }: { type: string; title: string; entries: LeaderboardEntry[] }) {
    return (
        <section className="panel flex flex-col">
            <h3 className="panel-title mb-4">{title}</h3>

            <ol className="mb-6">
                {entries.map((entry) => {
                    const href = getEntryHref(type, entry);
                    const row = (
                        <>
                            <span className="w-6 shrink-0 font-jersey text-xl text-black/50">{entry.position}</span>
                            <PlayerImage uuid={href ? entry.uuid : null} name={getEntryName(entry)} variant="bust" size={64} className="size-9 shrink-0 border-2 border-black bg-white" />
                            <span className="min-w-0 flex-1 truncate font-jersey text-2xl uppercase leading-none group-hover:underline">{getEntryName(entry)}</span>
                            <span className="font-jersey text-xl text-black/60">{getStats(type, entry)[0]?.value}</span>
                        </>
                    );

                    return (
                        <li key={entry.position} className="border-b-2 border-black/10 last:border-b-0">
                            {href
                                ? <Link href={href} prefetch={false} className="group flex items-center gap-3 py-2.5">{row}</Link>
                                : <span className="flex items-center gap-3 py-2.5">{row}</span>}
                        </li>
                    );
                })}
            </ol>

            <Link href={`/leaderboards/${type}`} prefetch={false} className="text-link mt-auto">
                Full leaderboard
                <ArrowRight />
            </Link>
        </section>
    );
}
