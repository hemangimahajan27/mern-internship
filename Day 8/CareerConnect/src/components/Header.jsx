export default function Header({ savedCount }) {
  return (
    <header className="site-header">
      <div className="container header-inner">
        <div>
          <h1 className="brand">CareerConnect</h1>
          <p className="tagline">Find a role. Apply in minutes.</p>
        </div>
        <a href="#saved-jobs" className="saved-badge" aria-label={`${savedCount} saved jobs`}>
          Saved jobs: <strong>{savedCount}</strong>
        </a>
      </div>
    </header>
  );
}
