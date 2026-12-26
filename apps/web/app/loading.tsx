export default function Loading() {
  return (
    <main className="loading-page" aria-busy="true" aria-live="polite">
      <div className="loading-heading">
        <span className="loading-kicker">INFERENCELAB / WORKSPACE</span>
        <div className="loading-title-line" />
        <div className="loading-copy-line" />
      </div>
      <div className="loading-grid">
        <div className="loading-card">
          <i />
          <i />
          <i />
        </div>
        <div className="loading-card">
          <i />
          <i />
          <i />
        </div>
        <div className="loading-card">
          <i />
          <i />
          <i />
        </div>
      </div>
      <span className="sr-only">Loading workspace content</span>
    </main>
  );
}
