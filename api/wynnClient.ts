const BASE_API_URL = 'https://api.wynncraft.com/v3';
const PROXY_URL = '/api/proxy';

const SERVER_HEADERS: Record<string, string> = {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    'Accept': 'application/json',
    'Accept-Encoding': 'gzip, deflate',
};

export const HOUR = 60 * 60;
export const DAY = 24 * HOUR;

interface WynnFetchOptions {
    /**
     * Seconds to keep the response in Vercel's Data Cache. Every write is billed as
     * ISR Write Units (8 KB each), so only set it for small responses shared by all
     * visitors. Without it, the response is kept in the function's memory instead.
     */
    revalidate?: number;
}

const MEMORY_TTL_MS = 120 * 1000;
const MEMORY_MAX_ENTRIES = 100;
const memoryCache = new Map<string, { expires: number; data: Promise<unknown> }>();

export class WynnApiError extends Error {
    constructor(public readonly status: number) {
        super(`Wynncraft API error: ${status}`);
        this.name = 'WynnApiError';
    }
}

/** The API answers 404 for unknown items and 400 for malformed names, types and prefixes. */
export function isMissing(error: unknown): boolean {
    return error instanceof WynnApiError && (error.status === 404 || error.status === 400);
}

async function request<T>(url: string, init: RequestInit): Promise<T> {
    const response = await fetch(url, init);

    if (!response.ok) throw new WynnApiError(response.status);

    return response.json();
}

function requestWithMemoryCache<T>(url: string): Promise<T> {
    const now = Date.now();
    const cached = memoryCache.get(url);
    if (cached && cached.expires > now) return cached.data as Promise<T>;

    const data = request<T>(url, { cache: 'no-store', headers: SERVER_HEADERS });

    // Re-inserting keeps the Map ordered by age, so the first key is always the oldest.
    memoryCache.delete(url);
    memoryCache.set(url, { expires: now + MEMORY_TTL_MS, data });
    if (memoryCache.size > MEMORY_MAX_ENTRIES) {
        memoryCache.delete(memoryCache.keys().next().value!);
    }

    data.catch(() => {
        if (memoryCache.get(url)?.data === data) memoryCache.delete(url);
    });

    return data;
}

export async function wynnFetch<T>(endpoint: string, { revalidate }: WynnFetchOptions = {}): Promise<T> {
    const path = endpoint.replace(/^\//, '');

    if (typeof window !== 'undefined') {
        return request<T>(`${PROXY_URL}/${path}`, {});
    }

    const url = `${BASE_API_URL}/${path}`;

    if (revalidate === undefined) return requestWithMemoryCache<T>(url);

    return request<T>(url, { next: { revalidate }, headers: SERVER_HEADERS });
}
