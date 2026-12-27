import Skeleton from '@/components/Skeleton';
import { getPlaceholderCharacters } from '@/lib/placeholders';

import CharactersView from './CharactersView';

export default function Loading() {
    return (
        <Skeleton>
            <CharactersView uuid="" player={{ username: 'Placeholder' }} characters={getPlaceholderCharacters(6)} />
        </Skeleton>
    );
}
