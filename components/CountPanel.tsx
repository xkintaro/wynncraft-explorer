import type { ReactNode } from 'react';

import { formatNumber } from '@/lib/format';

interface CountPanelProps {
    title: string;
    icon: ReactNode;
    counts: { total?: number; list?: Record<string, number> } | null | undefined;
    /** Grid columns of the list; panels standing side by side need fewer. */
    columns?: string;
}

/** Named counters with a total, such as dungeon or raid completions. Renders nothing when empty. */
export default function CountPanel({ title, icon, counts, columns = 'sm:grid-cols-2 lg:grid-cols-3' }: CountPanelProps) {
    const entries = Object.entries(counts?.list ?? {});
    if (entries.length === 0) return null;

    return (
        <section className="panel">
            <div className="mb-5 flex items-center justify-between gap-4">
                <h2 className="panel-title">
                    {icon}
                    {title}
                </h2>
                <span className="count-badge">Total: {formatNumber(counts?.total)}</span>
            </div>

            <ul className={`grid grid-cols-1 gap-3 ${columns}`}>
                {entries.map(([name, count]) => (
                    <li key={name} className="flex items-center justify-between gap-3 border-2 border-black px-4 py-3">
                        <span className="text-sm font-bold">{name}</span>
                        <span className="font-jersey text-2xl leading-none text-black/60">{formatNumber(count)}</span>
                    </li>
                ))}
            </ul>
        </section>
    );
}
