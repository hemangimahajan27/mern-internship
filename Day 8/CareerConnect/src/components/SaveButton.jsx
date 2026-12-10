export default function SaveButton({ isSaved, onSave }) {
  return (
    <button
      type="button"
      className={isSaved ? "btn saved" : "btn"}
      onClick={onSave}
      disabled={isSaved}
      aria-pressed={isSaved}
    >
      {isSaved ? "Saved" : "Save job"}
    </button>
  );
}
