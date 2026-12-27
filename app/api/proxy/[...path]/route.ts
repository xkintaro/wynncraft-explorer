import { NextRequest, NextResponse } from 'next/server';

import { DAY, HOUR, isMissing, wynnFetch } from '@/api/wynnClient';

/** Endpoints the browser needs, with how long Vercel's CDN may keep each response. */
const ALLOWED_ENDPOINTS: { pattern: RegExp; maxAge: number }[] = [
    { pattern: /^latest-news$/, maxAge: HOUR },
    { pattern: /^classes(\/[a-z]+)?$/i, maxAge: DAY },
    { pattern: /^ability\/(tree|map)\/[a-z]+$/i, maxAge: DAY },
    { pattern: /^aspects\/[a-z]+$/i, maxAge: DAY },
];

export async function GET(
    _request: NextRequest,
    context: { params: Promise<{ path: string[] }> }
) {
    const { path } = await context.params;
    const endpoint = path.join('/');

    const allowed = ALLOWED_ENDPOINTS.find(({ pattern }) => pattern.test(endpoint));
    if (!allowed) {
        return NextResponse.json({ error: 'Unknown endpoint' }, { status: 404 });
    }

    try {
        const data = await wynnFetch(endpoint);
        return NextResponse.json(data, {
            headers: {
                'Cache-Control': `public, max-age=300, s-maxage=${allowed.maxAge}, stale-while-revalidate=${DAY}`,
            },
        });
    } catch (error) {
        if (isMissing(error)) {
            return NextResponse.json({ error: 'Not found' }, { status: 404 });
        }

        console.error(`[Proxy] ${endpoint}:`, error);
        return NextResponse.json({ error: 'Failed to fetch from Wynncraft API' }, { status: 502 });
    }
}
