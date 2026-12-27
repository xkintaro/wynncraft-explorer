import Link from 'next/link';

import StatusPage from '@/components/StatusPage';

export default function NotFound() {
    return (
        <StatusPage code="404" title="Not found" message="This page does not exist or has moved.">
            <Link href="/" className="status-btn">
                Go home
            </Link>
        </StatusPage>
    );
}
