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
          background: "#f4f2ec",
          color: "#171916",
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
              width: "min(100%, 520px)",
              padding: 34,
              border: "1px solid #deded4",
              borderRadius: 14,
              background: "#fffefa",
              boxShadow: "0 18px 48px rgba(26,31,24,.08)",
            }}
          >
            <p
              style={{
                color: "#c94319",
                fontSize: 10,
                letterSpacing: "0.12em",
                fontWeight: 700,
              }}
            >
              INFERENCELAB / APPLICATION ERROR
            </p>
            <h1
              style={{
                fontSize: 34,
                lineHeight: 1.08,
                letterSpacing: "-0.06em",
                fontWeight: 650,
              }}
            >
              This workspace hit a problem.
            </h1>
            <p style={{ color: "#687067", lineHeight: 1.7, fontSize: 13 }}>
              Something went wrong while loading the application. Your browser data is
              left untouched. Try again.
            </p>
            <button
              onClick={reset}
              style={{
                minHeight: 43,
                padding: "0 17px",
                border: 0,
                borderRadius: 7,
                background: "#f05a28",
                color: "#fff",
                fontWeight: 650,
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
