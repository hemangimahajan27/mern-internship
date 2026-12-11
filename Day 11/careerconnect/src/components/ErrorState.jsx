export default function ErrorState({ message, onRetry }) {
  return (
    <div className="state-box error" role="alert">
      <p><strong>Something went wrong</strong></p>
      <p>{message}</p>
      {onRetry && (
        <button type="button" className="btn" onClick={onRetry}>Try again</button>
      )}
    </div>
  );
}
