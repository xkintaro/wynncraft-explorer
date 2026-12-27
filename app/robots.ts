import type { MetadataRoute } from 'next';

/**
 * Player and guild pages link to each other endlessly, and each one is rendered on
 * demand. Keep crawlers on the main pages so they don't use up the hosting quota.
 */
export default function robots(): MetadataRoute.Robots {
    return {
        rules: {
            userAgent: '*',
            allow: ['/', '/guilds/territories'],
            disallow: ['/api/', '/player/', '/guilds/'],
        },
    };
}
