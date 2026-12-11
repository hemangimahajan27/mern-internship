export default function EmptyState({ message, actionLabel, onAction }) {
  return (
    <div className="state-box">
      <p><strong>{message}</strong></p>
      {actionLabel && (
        <button type="button" className="btn" onClick={onAction}>{actionLabel}</button>
      )}
    </div>
  );
}
