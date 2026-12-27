import type { ReactNode } from 'react';

/**
 * Shows real page markup filled with placeholder data as grey blocks (see `.skeleton` in
 * globals.css). Because it is the same markup, the content lands exactly where the blocks were.
 * With `active` off it only renders its children, so a list can switch over in place.
 */
export default function Skeleton({ active = true, children }: { active?: boolean; children: ReactNode }) {
    return (
        <div role={active ? 'status' : undefined} aria-label={active ? 'Loading' : undefined}>
            <div className={active ? 'skeleton' : undefined} inert={active}>
                {children}
            </div>
        </div>
    );
}
