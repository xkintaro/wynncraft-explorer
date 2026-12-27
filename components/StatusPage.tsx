import type { ReactNode } from 'react';

import Link from 'next/link';

import { ArrowLeft } from 'lucide-react';

interface StatusPageProps {
    code: string;
    title: string;
    message: string;
    backHref?: string;
    children?: ReactNode;
}

/** Full-page message for missing items and errors. */
export default function StatusPage({ code, title, message, backHref = '/', children }: StatusPageProps) {
    return (
        <div className="global-container">
            <header className="global-header">
                <Link href={backHref} className="global-back-btn" aria-label="Go back">
                    <ArrowLeft />
                </Link>
                <h1 className="global-title">{title}</h1>
            </header>
            <div className="status-card">
                <span className="code">{code}</span>
                <p className="message">{message}</p>
            </div>
            {children}
        </div>
    );
}
