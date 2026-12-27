import Link from 'next/link';

import StatusPage from '@/components/StatusPage';

export default function GuildNotFound() {
    return (
        <StatusPage
            code="404"
            title="Guild not found"
            message="No guild has this name or prefix. It may have been renamed or disbanded."
            backHref="/guilds"
        >
            <Link href="/guilds" className="status-btn">
                Search guilds
            </Link>
        </StatusPage>
    );
}
