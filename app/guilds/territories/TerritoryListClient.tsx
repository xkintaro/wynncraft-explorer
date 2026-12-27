'use client';

import { useState, useMemo } from 'react';

import Link from 'next/link';

import { ArrowLeft, MapPin, Search } from 'lucide-react';

import ListError from '@/components/ListError';
import Pagination from '@/components/Pagination';
import Skeleton from '@/components/Skeleton';

import { formatDate, formatNumber } from '@/lib/format';
import { useApi } from '@/lib/useApi';

import type { Territory } from '@/app/api/territories/route';

const PLACEHOLDER: Territory[] = Array.from({ length: 42 }, (_, i) => ({
    name: `Territory ${i}`,
    guild: { name: 'Guild name', prefix: 'ABC' },
    acquired: '2026-01-01T00:00:00Z',
    start: [1000, -1000],
}));

export default function TerritoryListClient() {

    const { data: territories, failed, retry } = useApi<Territory[]>('/api/territories');

    const [search, setSearch] = useState('');

    const [currentPage, setCurrentPage] = useState(1);

    const pageSize = 21;

    const filteredTerritories = useMemo(() => {

        if (!territories) return PLACEHOLDER;

        if (!search) return territories;

        const s = search.toLowerCase();

        return territories.filter(t =>
            t.name.toLowerCase().includes(s) ||
            t.guild?.name.toLowerCase().includes(s) ||
            t.guild?.prefix.toLowerCase().includes(s)
        );

    }, [territories, search]);

    const paginatedTerritories = useMemo(() => {

        const start = (currentPage - 1) * pageSize;

        return filteredTerritories.slice(start, start + pageSize);

    }, [filteredTerritories, currentPage, pageSize]);

    const totalPages = Math.ceil(filteredTerritories.length / pageSize);

    return (

        <div className="global-container">

            <header className="global-header">

                <Link href="/" className="global-back-btn" aria-label="Go back">
                    <ArrowLeft />
                </Link>

                <h1 className="global-title">

                    <MapPin />

                    Territories

                </h1>

            </header>

            <div className="flex flex-col gap-6 sm:gap-8">

                <div className="guild-search-bar">

                    <Search />

                    <input
                        type="text"
                        aria-label="Search territory or guild"
                        placeholder="SEARCH TERRITORY OR GUILD..."
                        value={search}
                        onChange={(e) => {
                            setSearch(e.target.value);
                            setCurrentPage(1);
                        }}
                    />

                </div>

                <div className="flex flex-col">

                    <span className="guild-result-count-label">
                        Result Count
                    </span>

                    <span className="guild-result-count">
                        {territories ? formatNumber(filteredTerritories.length) : '...'}
                    </span>

                </div>

                {failed ? (
                    <ListError onRetry={retry} />
                ) : filteredTerritories.length === 0 ? (

                    <div className="guild-empty">
                        No territories found matching your criteria
                    </div>

                ) : (

                    <Skeleton active={!territories}>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

                            {paginatedTerritories.map((territory) => (

                                <div key={territory.name} className="territory-card">

                                    <header className="header">

                                        <h3 className="title">
                                            {territory.name}
                                        </h3>

                                        <div className="icon">
                                            <MapPin />
                                        </div>

                                    </header>

                                    <div className="space-y-4">

                                        <div className="item">

                                            <span className="label">
                                                Owner
                                            </span>

                                            {territory.guild ? (
                                                <Link
                                                    href={`/guilds/${encodeURIComponent(territory.guild.name)}`}
                                                    prefetch={false}
                                                    className="value"
                                                >
                                                    {territory.guild.name} [{territory.guild.prefix}]
                                                </Link>
                                            ) : (
                                                <span className="value">None</span>
                                            )}

                                        </div>

                                        <div className="item">

                                            <span className="label">
                                                Acquired
                                            </span>

                                            <span className="value">
                                                {formatDate(territory.acquired)}
                                            </span>

                                        </div>

                                        <div className="item">

                                            <span className="label">
                                                Location
                                            </span>

                                            <span className="value">
                                                {territory.start[0]}, {territory.start[1]}
                                            </span>

                                        </div>

                                    </div>

                                </div>

                            ))}

                        </div>

                        <Pagination page={currentPage} totalPages={totalPages} onChange={setCurrentPage} />

                    </Skeleton>

                )}

            </div>

        </div>

    );

}
