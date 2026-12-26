"use client";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          background: "#0b0c0e",
          color: "#eceeea",
          fontFamily: "Arial, sans-serif",
        }}
      >
        <main
          role="alert"
          style={{
            minHeight: "100vh",
            display: "grid",
            placeItems: "center",
            padding: 24,
          }}
        >
          <section
            style={{
              width: "min(100%, 480px)",
              padding: 28,
              border: "1px solid #252a30",
              borderRadius: 9,
              background: "#111316",
            }}
          >
            <p style={{ color: "#aeb8b0", fontSize: 11, letterSpacing: "0.1em" }}>
              APPLICATION ERROR
            </p>
            <h1 style={{ fontSize: 30, lineHeight: 1.15, fontWeight: 500 }}>
              InferenceLab couldn’t start this page.
            </h1>
            <p style={{ color: "#939a9d", lineHeight: 1.7 }}>
              Something went wrong while loading the application. Try again.
            </p>
            <button
              onClick={reset}
              style={{
                minHeight: 40,
                padding: "0 14px",
                border: 0,
                borderRadius: 6,
                background: "#d2ddd4",
                color: "#101412",
                cursor: "pointer",
              }}
            >
              Try again
            </button>
          </section>
        </main>
      </body>
    </html>
  );
}
