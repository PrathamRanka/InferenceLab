import Link from "next/link";

export default function NotFound() {
  return (
    <main className="state-page">
      <div className="state-panel">
        <span className="state-kicker">404 / NOT FOUND</span>
        <h1>We couldn’t find that page.</h1>
        <p>The link may be outdated, or the page may have moved.</p>
        <Link className="button button-primary" href="/">
          Back to InferenceLab
        </Link>
      </div>
    </main>
  );
}
