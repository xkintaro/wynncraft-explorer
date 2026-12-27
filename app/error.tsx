'use client';

import { useEffect } from 'react';

import StatusPage from '@/components/StatusPage';

export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
    useEffect(() => {
        console.error(error);
    }, [error]);

    return (
        <StatusPage
            code="Oops"
            title="Something went wrong"
            message="The Wynncraft API did not answer or is limiting requests. Wait a few seconds and try again."
        >
            <button onClick={retry} className="status-btn">
                Try again
            </button>
        </StatusPage>
    );
}
