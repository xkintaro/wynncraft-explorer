import { Star } from 'lucide-react';

/** Star rating out of `max`, read out as one label. */
export default function Difficulty({ value, max = 3, className = '' }: { value: number; max?: number; className?: string }) {
    return (
        <span role="img" aria-label={`Difficulty ${value} of ${max}`} className={`inline-flex gap-1 ${className}`}>
            {Array.from({ length: max }, (_, i) => (
                <Star key={i} className={`size-3 ${i < value ? 'fill-amber-400 text-amber-400' : 'text-black/20'}`} />
            ))}
        </span>
    );
}
