"use client";

import React, { useState } from 'react';

import { useRouter } from 'next/navigation';

import { Search, UserRound } from 'lucide-react';

export default function SearchPlayer() {

    const router = useRouter();

    const [searchQuery, setSearchQuery] = useState('');

    const handleSearch = (e: React.FormEvent) => {

        e.preventDefault();

        if (searchQuery.trim()) {

            router.push(`/player/${encodeURIComponent(searchQuery.trim())}`);

        }

    };

    return (

        <section className="relative">

            <div className="frame bg-white p-5 sm:p-8 space-y-6">

                <div className="sm:flex items-center gap-4">

                    <div className="max-sm:mb-2 w-12 h-12 border-2 border-black shrink-0 bg-amber-400 flex items-center justify-center">

                        <Search className="w-6 h-6 text-black" />

                    </div>

                    <h2 className="text-4xl sm:text-5xl font-jersey uppercase tracking-wide text-nowrap">
                        Find a player
                    </h2>

                </div>

                <div className="border-2 border-black bg-black/5 relative group">

                    <form onSubmit={handleSearch} className="flex flex-col sm:flex-row p-1">

                        <div className="relative flex-1 flex items-center">

                            <div className="absolute left-6 text-black/50 group-focus-within:text-amber-500 transition-colors">

                                <UserRound className="w-6 h-6" />

                            </div>

                            <input
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                required
                                aria-label="Player name or UUID"
                                placeholder="PLAYER NAME OR UUID..."
                                className="w-full bg-transparent py-6 pl-16 pr-6 outline-none font-black tracking-widest text-sm placeholder:text-black/50"
                            />

                        </div>

                        <button
                            type="submit"
                            className="bg-black text-white px-12 py-4 font-black uppercase tracking-[0.2em] text-xs hover:bg-amber-400 hover:text-black transition-all flex items-center justify-center gap-3 cursor-pointer"
                        >

                            EXPLORE

                            <Search className="w-4 h-4" />

                        </button>

                    </form>

                </div>

                <p className="text-xs font-black text-black/50 uppercase tracking-widest">
                    Works with a username or a UUID.
                </p>

            </div>

        </section>

    );

}
