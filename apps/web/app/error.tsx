"use client";

import { useEffect } from "react";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Keep the error available to the framework's error reporting pipeline.
    console.error(error);
  }, [error]);

  return (
    <main className="state-page" role="alert">
      <div className="state-panel">
        <span className="state-kicker">SOMETHING WENT WRONG</span>
        <h1>This page hit an unexpected error.</h1>
        <p>Your work may still be available. Try loading the page again.</p>
        <button className="button button-primary" onClick={reset}>
          Try again
        </button>
      </div>
    </main>
  );
}
