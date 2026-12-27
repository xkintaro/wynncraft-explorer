import { notFound } from 'next/navigation';

import { isMissing } from '@/api/wynnClient';

/** Shows the not-found page when the API says the item doesn't exist; other errors go to error.tsx. */
export async function orNotFound<T>(request: Promise<T>): Promise<T> {
    try {
        return await request;
    } catch (error) {
        if (isMissing(error)) notFound();
        throw error;
    }
}
