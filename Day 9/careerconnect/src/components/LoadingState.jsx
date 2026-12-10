export default function LoadingState() {
  return (
    <div className="state-box" role="status">
      <span className="spinner" aria-hidden="true" />
      <p>Loading candidates...</p>
    </div>
  );
}
