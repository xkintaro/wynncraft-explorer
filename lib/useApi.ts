'use client';

import { useCallback, useEffect, useState } from 'react';

interface ApiState<T> {
    data: T | null;
    failed: boolean;
}

/** Loads JSON from one of our own API routes. `data` is null while loading; a null `url` loads nothing yet. */
export function useApi<T>(url: string | null) {
    const [state, setState] = useState<ApiState<T>>({ data: null, failed: false });
    const [attempt, setAttempt] = useState(0);

    useEffect(() => {
        if (!url) return;

        const controller = new AbortController();

        fetch(url, { signal: controller.signal })
            .then((response) => {
                if (!response.ok) throw new Error(`Request failed: ${response.status}`);
                return response.json() as Promise<T>;
            })
            .then((data) => setState({ data, failed: false }))
            .catch(() => {
                if (!controller.signal.aborted) setState({ data: null, failed: true });
            });

        return () => controller.abort();
    }, [url, attempt]);

    const retry = useCallback(() => {
        setState({ data: null, failed: false });
        setAttempt((n) => n + 1);
    }, []);

    return { ...state, retry };
}
