'use client';

import { useState, useMemo } from 'react';

import Link from 'next/link';

import Pagination from '@/components/Pagination';
import PlayerImage from '@/components/PlayerImage';

import { formatNumber } from '@/lib/format';

import { Search } from 'lucide-react';

interface Member {
    name: string;
    rank: string;
    uuid: string;
    contributed: number;
}

export default function GuildMemberListClient({ members, totalCount }: { members: Member[], totalCount: number }) {

    const [search, setSearch] = useState('');

    const [currentPage, setCurrentPage] = useState(1);

    const pageSize = 15;

    const filteredMembers = useMemo(() => {

        if (!search) return members;

        const s = search.toLowerCase();

        return members.filter(m =>
            m.name.toLowerCase().includes(s) ||
            m.rank.toLowerCase().includes(s)
        );

    }, [members, search]);

    const paginatedMembers = useMemo(() => {

        const start = (currentPage - 1) * pageSize;

        return filteredMembers.slice(start, start + pageSize);

    }, [filteredMembers, currentPage]);

    const totalPages = Math.ceil(filteredMembers.length / pageSize);

    return (

        <div className="flex flex-col gap-6">

            <header className="flex flex-col md:flex-row items-center justify-between gap-4">

                <h2 className="guild-roster-title">
                    Guild Roster
                </h2>

                <div className="flex items-center gap-4">

                    <span className="guild-total-members">
                        TOTAL: {totalCount}
                    </span>

                    {filteredMembers.length !== totalCount && (

                        <span className="guild-matched-members">
                            MATCHED: {filteredMembers.length}
                        </span>

                    )}

                </div>

            </header>

            <div className="guild-search-bar">

                <Search />

                <input
                    type="text"
                    aria-label="Search member name or rank"
                    placeholder="SEARCH MEMBER NAME OR RANK..."
                    value={search}
                    onChange={(e) => {
                        setSearch(e.target.value);
                        setCurrentPage(1);
                    }}
                />

            </div>

            {
                filteredMembers.length === 0 ? (

                    <div className="guild-empty">
                        No members found matching your search
                    </div>

                ) : (

                    <>

                        <div className="global-table-wrapper">

                            <table>

                                <thead>

                                    <tr>

                                        <th className="lg:w-1/4">
                                            Rank
                                        </th>

                                        <th className="lg:w-1/3">
                                            Name
                                        </th>

                                        <th>
                                            Contribution
                                        </th>

                                    </tr>

                                </thead>

                                <tbody>

                                    {paginatedMembers.map((member) => (

                                        <tr key={member.name}>

                                            <td>

                                                <span className="guild-rank-badge">
                                                    {member.rank}
                                                </span>

                                            </td>

                                            <td>

                                                <Link href={`/player/${member.uuid || member.name}`} prefetch={false} className="flex items-center gap-3">

                                                    <PlayerImage uuid={member.uuid} name={member.name} variant="bust" size={64} className="table-avatar" />

                                                    <span className="table-username">
                                                        {member.name}
                                                    </span>

                                                </Link>

                                            </td>

                                            <td>
                                                {formatNumber(member.contributed)}
                                            </td>

                                        </tr>

                                    ))}

                                </tbody>

                            </table>

                        </div>

                        <Pagination page={currentPage} totalPages={totalPages} onChange={setCurrentPage} />

                    </>
                )
            }

        </div>

    );

}
