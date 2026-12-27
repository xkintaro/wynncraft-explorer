'use client';

import { useState, useMemo } from 'react';

import Link from 'next/link';

import { ArrowLeft, Shield, Search, ChevronRight } from 'lucide-react';

import ListError from '@/components/ListError';
import Pagination from '@/components/Pagination';
import Skeleton from '@/components/Skeleton';

import { formatNumber } from '@/lib/format';
import { useApi } from '@/lib/useApi';

import type { GuildTuple } from '@/app/api/guilds/route';

const PLACEHOLDER: GuildTuple[] = Array.from({ length: 40 }, (_, i) => [`Guild name ${i}`, 'ABC']);

export default function GuildListClient() {

    const { data: guilds, failed, retry } = useApi<GuildTuple[]>('/api/guilds');

    const [search, setSearch] = useState('');

    const [currentPage, setCurrentPage] = useState(1);

    const pageSize = 20;


    const filteredGuilds = useMemo(() => {

        if (!guilds) return PLACEHOLDER;

        if (!search) return guilds;

        const s = search.toLowerCase();

        return guilds.filter(([name, prefix]) =>
            name.toLowerCase().includes(s) ||
            prefix.toLowerCase().includes(s)
        );

    }, [guilds, search]);

    const paginatedGuilds = useMemo(() => {

        const start = (currentPage - 1) * pageSize;

        return filteredGuilds.slice(start, start + pageSize);

    }, [filteredGuilds, currentPage]);

    const totalPages = Math.ceil(filteredGuilds.length / pageSize);

    return (

        <div className="global-container">

            <header className="global-header">

                <Link href="/" className="global-back-btn" aria-label="Go back">

                    <ArrowLeft />

                </Link>

                <h1 className="global-title">

                    <Shield />

                    Guilds

                </h1>

            </header>

            <div className="flex flex-col gap-6 sm:gap-8">

                <div className="guild-search-bar">

                    <Search />

                    <input
                        type="text"
                        aria-label="Search guild name or prefix"
                        placeholder="SEARCH GUILD NAME OR PREFIX..."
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
                        {guilds ? formatNumber(filteredGuilds.length) : '...'}
                    </span>

                </div>

                {failed ? (
                    <ListError onRetry={retry} />
                ) : filteredGuilds.length === 0 ? (

                    <div className="guild-empty">
                        No guilds found matching your criteria
                    </div>

                ) : (

                    <Skeleton active={!guilds}>

                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">

                            {paginatedGuilds.map(([name, prefix]) => (

                                <Link
                                    key={name}
                                    href={`/guilds/${encodeURIComponent(name)}`}
                                    prefetch={false}
                                    className="guild-card"
                                >

                                    <div className="content">

                                        <div className="icon">

                                            <Shield />

                                        </div>

                                        <div>

                                            <h3 className="title">
                                                {name}
                                            </h3>

                                            <span className="prefix">
                                                {prefix}
                                            </span>

                                        </div>

                                    </div>

                                    <ChevronRight />

                                </Link>

                            ))}

                        </div>

                        <Pagination page={currentPage} totalPages={totalPages} onChange={setCurrentPage} />

                    </Skeleton>

                )}

            </div>

        </div>

    );

}
