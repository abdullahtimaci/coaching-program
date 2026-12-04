import Link from "next/link";

export default function Home() {
  return (
    <main style={{ padding: "40px 44px" }}>
      <p style={{ fontFamily: "var(--font-display)", fontWeight: 800, color: "var(--orange)", letterSpacing: "0.26em", textTransform: "uppercase", fontSize: 11.5 }}>
        Love, structured.
      </p>
      <h1 style={{ fontSize: 44, fontWeight: 900, marginTop: 8 }}>timaci.pro portal</h1>
      <p style={{ color: "var(--muted)", maxWidth: 560 }}>Phase 0 foundation. The Method coach area is next.</p>
      <Link href="/method/today" style={{ display: "inline-block", marginTop: 16, background: "var(--black)", color: "#fff", padding: "10px 22px", borderRadius: "var(--radius-pill)", textDecoration: "none", fontWeight: 600 }}>
        Open the Method (placeholder)
      </Link>
    </main>
  );
}
