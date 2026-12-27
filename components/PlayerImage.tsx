'use client';

import { useCallback, useState } from 'react';

import { UserRound } from 'lucide-react';

interface PlayerImageProps {
    uuid: string | null | undefined;
    name: string;
    /** `bust` is a square head and shoulders, `full` the whole body. */
    variant: 'bust' | 'full';
    size: number;
    className?: string;
}

function getSources({ uuid, variant, size }: PlayerImageProps): string[] {
    if (!uuid) return [];
    return [
        `https://visage.surgeplay.com/${variant}/${size}/${uuid}`,
        `https://mc-heads.net/${variant === 'bust' ? 'avatar' : 'body'}/${uuid}/${size}`,
    ];
}

/** Player render that falls back to a second skin service, then to a plain icon. */
export default function PlayerImage(props: PlayerImageProps) {
    const { name, variant } = props;
    // Reserves the width too, so nothing moves when the image arrives. Alt text stays hidden meanwhile.
    const className = `${variant === 'full' ? 'aspect-[8/13]' : 'aspect-square'} text-transparent ${props.className ?? ''}`;

    const [failures, setFailures] = useState(0);

    const src = getSources(props)[failures];

    // Naming the source that failed, instead of counting, keeps one failure that is
    // reported twice (on mount and by onError) from skipping the next source.
    const next = failures + 1;

    // An image can fail before React attaches onError, so also check it on mount.
    const checkOnMount = useCallback((img: HTMLImageElement | null) => {
        if (img?.complete && img.naturalWidth === 0) setFailures(next);
    }, [next]);

    if (!src) {
        return (
            <span role="img" aria-label={name} className={`inline-flex items-center justify-center ${className}`}>
                <UserRound className="size-3/4 max-h-24 text-black/20" />
            </span>
        );
    }

    return (
        // eslint-disable-next-line @next/next/no-img-element -- next/image would use up Vercel's image quota
        <img
            key={src}
            ref={checkOnMount}
            src={src}
            alt={name}
            className={`object-contain ${className}`}
            onError={() => setFailures(next)}
        />
    );
}
