/** Shown in place of a client-loaded list that failed. */
export default function ListError({ onRetry }: { onRetry: () => void }) {
    return (
        <div className="guild-empty" role="alert">
            <p>Could not load the list</p>
            <button onClick={onRetry} className="status-btn mt-6 text-black">
                Try again
            </button>
        </div>
    );
}
