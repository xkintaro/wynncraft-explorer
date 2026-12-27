'use client';

import { useRef } from 'react';

import { ChevronLeft, ChevronRight } from 'lucide-react';

interface PaginationProps {
    page: number;
    totalPages: number;
    onChange: (page: number) => void;
}

/** Page switcher. It must directly follow the list, which it scrolls back to on every change. */
export default function Pagination({ page, totalPages, onChange }: PaginationProps) {
    const ref = useRef<HTMLElement>(null);

    if (totalPages <= 1) return null;

    const goTo = (next: number) => {
        onChange(next);
        ref.current?.previousElementSibling?.scrollIntoView({ block: 'start', behavior: 'smooth' });
    };

    return (
        <nav ref={ref} aria-label="Pages" className="flex items-center justify-center gap-2">
            <button disabled={page === 1} onClick={() => goTo(page - 1)} aria-label="Previous page" className="guild-pagination-btn">
                <ChevronLeft />
            </button>
            <div className="guild-pagination-info">
                Page {page} <span>/</span> {totalPages}
            </div>
            <button disabled={page === totalPages} onClick={() => goTo(page + 1)} aria-label="Next page" className="guild-pagination-btn">
                <ChevronRight />
            </button>
        </nav>
    );
}
