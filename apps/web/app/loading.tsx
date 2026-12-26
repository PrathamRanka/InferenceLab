export default function Loading() {
  return (
    <main className="state-page" aria-busy="true" aria-live="polite">
      <div className="state-panel">
        <span className="state-kicker">INFERENCELAB</span>
        <div className="state-spinner" aria-hidden="true" />
        <h1>Loading your workspace</h1>
        <p>Preparing the learning environment.</p>
      </div>
    </main>
  );
}
