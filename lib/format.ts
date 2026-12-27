const numberFormat = new Intl.NumberFormat('en-US');

// A fixed locale and time zone keep the server and every browser rendering the same text.
const dateFormat = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeZone: 'UTC' });

export function formatNumber(value: number | null | undefined, fallback = '0'): string {
    return typeof value === 'number' ? numberFormat.format(value) : fallback;
}

export function formatDate(value: string | Date | null | undefined): string {
    if (!value) return 'Unknown';
    // News dates ("Thu, 24 Dec 2026") have no time zone and would shift by a day in some browsers.
    const date = new Date(typeof value === 'string' && /^[A-Za-z]/.test(value) && !value.includes(':') ? `${value} UTC` : value);
    return isNaN(date.getTime()) ? 'Unknown' : dateFormat.format(date);
}
