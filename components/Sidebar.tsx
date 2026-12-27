'use client';

import Link from 'next/link';

import { usePathname } from 'next/navigation';

import React, { useState, useEffect } from 'react';

import {
    Home,
    Shield,
    Flag,
    Trophy,
    Users,
    Newspaper,
    Shell,
    Menu,
    X,
    ChevronRight,
    ExternalLink
} from 'lucide-react';

export default function Sidebar() {

    const [isOpen, setIsOpen] = useState(false);

    const pathname = usePathname();

    const close = () => setIsOpen(false);

    useEffect(() => {
        if (!isOpen) return;

        const closeOnEscape = (event: KeyboardEvent) => {
            if (event.key === 'Escape') setIsOpen(false);
        };

        window.addEventListener('keydown', closeOnEscape);

        return () => window.removeEventListener('keydown', closeOnEscape);
    }, [isOpen]);

    return (
        <>

            <button
                onClick={() => setIsOpen(!isOpen)}
                aria-label={isOpen ? 'Close menu' : 'Open menu'}
                aria-expanded={isOpen}
                className="fixed top-5 max-xl:right-5 xl:left-5 z-60 size-10 sm:size-12 bg-white border-2 border-black shadow-retro-sm hover:bg-amber-400 active:translate-y-1 active:shadow-none transition-all cursor-pointer flex items-center justify-center"
            >
                {isOpen ? <X className="size-5 sm:size-6 text-black" /> : <Menu className="size-5 sm:size-6 text-black" />}

            </button>

            {isOpen && <div className="fixed inset-0 z-54 bg-black/40" onClick={close} aria-hidden />}

            <aside
                inert={!isOpen}
                className={`
                    fixed top-0 left-0 h-full z-55 w-86 max-w-[85vw] bg-white border-r-8 border-black flex flex-col px-4 sm:px-8 pb-8 pt-12 sm:pt-28 overflow-y-auto
                    transition-transform duration-500 ease-[cubic-bezier(0.23,1,0.32,1)]
                    ${isOpen ? 'translate-x-0' : '-translate-x-full'}
                `}
            >
                <nav className="flex flex-col gap-3" onClick={close}>

                    <SidebarLink
                        href="/"
                        icon={<Home />}
                        label="Home"
                        active={pathname === '/'}
                    />

                    <SidebarLink
                        href="/player"
                        icon={<Users />}
                        label="Player"
                        active={pathname?.startsWith('/player')}
                    />

                    <SidebarLink
                        href="/classes"
                        icon={<Shell />}
                        label="Classes"
                        active={pathname?.startsWith('/classes')}
                    />

                    <SidebarLink
                        href="/leaderboards"
                        icon={<Trophy />}
                        label="Leaderboards"
                        active={pathname?.startsWith('/leaderboards')}
                    />

                    <SidebarLink
                        href="/guilds"
                        icon={<Shield />}
                        label="Guilds"
                        active={pathname?.startsWith('/guilds') && pathname !== '/guilds/territories'}
                    />

                    <SidebarLink
                        href="/guilds/territories"
                        icon={<Flag />}
                        label="Territories"
                        active={pathname === '/guilds/territories'}
                    />

                    <SidebarLink
                        href="/news"
                        icon={<Newspaper />}
                        label="News"
                        active={pathname === '/news'}
                    />

                </nav>

                <div className="mt-auto pt-6" onClick={close}>

                    <div className="border-t-2 border-black/10 pt-3">

                        <SidebarLink
                            href="https://github.com/xkintaro/wynncraft-explorer"
                            icon={<GitHubIcon />}
                            label="GitHub"
                            external
                        />

                    </div>

                </div>

            </aside>

        </>

    );

}

/** Lucide no longer ships brand icons, so this is its former GitHub icon. */
function GitHubIcon({ className }: { className?: string }) {
    return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
            <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
            <path d="M9 18c-4.51 2-5-2-7-2" />
        </svg>
    );
}

function SidebarLink({
    href,
    icon,
    label,
    active = false,
    external = false
}: {
    href: string;
    icon: React.ReactElement<{ className?: string }>;
    label: string;
    active?: boolean;
    /** Opens in a new tab. */
    external?: boolean;
}) {
    return (

        // The closed sidebar sits next to the viewport, so without this every page
        // view would prefetch every section.
        <Link
            href={href}
            prefetch={false}
            target={external ? '_blank' : undefined}
            className={`
                group flex items-center gap-4 p-4 border-3 transition-all duration-300 relative
                ${active
                    ? 'border-black bg-amber-400 shadow-retro-sm -translate-y-1'
                    : 'border-transparent hover:border-black/10 hover:translate-x-2'
                }
            `}
        >
            <div className={`
                w-10 h-10 flex items-center justify-center shrink-0 border-2 border-black transition-all
                ${active ? 'bg-white rotate-6' : 'bg-white group-hover:bg-amber-400 group-hover:-rotate-6'}
            `}>

                {React.cloneElement(icon, {
                    className: `size-5 text-black ${active ? 'animate-pulse' : ''}`
                })}

            </div>

            <span className={`font-jersey text-2xl uppercase tracking-wide flex-1 ${active ? 'text-black' : 'text-black/60'}`}>
                {label}
            </span>

            {active && <ChevronRight className="size-5 text-black animate-bounce-x" />}

            {external && <ExternalLink className="size-4 text-black/40 group-hover:text-black transition-colors" />}

        </Link>

    );

}
