"use client"; // Replaces the root layout when it fails, so it brings its own <html>, <body> and styles.

import { useEffect } from "react";

const ink = "#24101F", muted = "#7A6875", orange = "#FF6B12";

export default function GlobalError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => { console.error(error); }, [error]);
  const digest = error instanceof Error && "digest" in error ? String((error as Error & { digest?: string }).digest ?? "") : "";
  return (
    <html lang="en">
      <body style={{ margin: 0, background: "#fff", color: ink, fontFamily: "system-ui, sans-serif" }}>
        <title>Something went wrong · timaci.pro Portal</title>
        <main style={{ minHeight: "100vh", display: "grid", placeItems: "center", padding: 16 }}>
          <div style={{ maxWidth: 480 }}>
            <p style={{ color: "#B84300", fontSize: 12, fontWeight: 700, letterSpacing: ".18em", textTransform: "uppercase" }}>Something went wrong</p>
            <h1 style={{ fontSize: 32, lineHeight: 1.1, margin: "10px 0 12px" }}>The portal didn’t load.</h1>
            <p style={{ color: muted, lineHeight: 1.5 }}>Your saved work is safe. Try again, and if it keeps happening, send us the reference below.</p>
            {digest && <p style={{ color: muted, fontSize: 13 }}>Reference: <code>{digest}</code></p>}
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 20 }}>
              <button type="button" onClick={() => retry()} style={{ background: orange, color: "#fff", border: 0, borderRadius: 99, padding: "12px 20px", fontWeight: 700, fontSize: 14, cursor: "pointer" }}>Try again</button>
              {/* A plain <a> on purpose: a full page load recovers from a broken root layout. */}
              {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
              <a href="/" style={{ color: ink, border: `1.5px solid ${ink}`, borderRadius: 99, padding: "10.5px 20px", fontWeight: 700, fontSize: 14, textDecoration: "none" }}>Go to the portal home</a>
            </div>
          </div>
        </main>
      </body>
    </html>
  );
}
