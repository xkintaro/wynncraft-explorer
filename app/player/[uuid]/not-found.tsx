import SearchPlayer from '@/components/SearchPlayer';
import StatusPage from '@/components/StatusPage';

export default function PlayerNotFound() {
    return (
        <StatusPage
            code="404"
            title="Player not found"
            message="No Wynncraft player or character matches this address. Check the spelling, or search by UUID if the player changed their name."
            backHref="/player"
        >
            <SearchPlayer />
        </StatusPage>
    );
}
