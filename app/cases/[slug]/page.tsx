import Link from "next/link";
import { notFound } from "next/navigation";
import { CASES, TYPE_COLORS, PROFILE } from "@/lib/data";
import { BackButton } from "@/components/back-button";

export function generateStaticParams() {
  return CASES.map((c) => ({ slug: c.slug }));
}

export default function CasePage({ params }: { params: { slug: string } }) {
  const { slug } = params;
  const c = CASES.find((c) => c.slug === slug);
  if (!c) notFound();

  const color = TYPE_COLORS[c.type] || "#aaa";
  const related = CASES.filter((r) => c.related.includes(r.slug));

  return (
    <div style={{ minHeight: "100vh", background: "#04060a", color: "white", fontFamily: "system-ui,sans-serif" }}>
      <style>{`
        ::placeholder { color: rgba(255,255,255,0.2); }
        * { scrollbar-width: thin; scrollbar-color: rgba(100,180,220,0.2) transparent; }
        @keyframes fadeUp { from { opacity:0; transform:translateY(16px); } to { opacity:1; transform:translateY(0); } }
      `}</style>

      {/* NAV */}
      <nav style={{ position: "fixed", top: 0, left: 0, right: 0, zIndex: 100, padding: "0 28px", height: "52px", display: "flex", alignItems: "center", justifyContent: "space-between", background: "rgba(4,6,10,0.85)", backdropFilter: "blur(12px)", borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
        <Link href="/" style={{ background: "none", border: "none", cursor: "pointer", fontFamily: "'Hiragino Mincho ProN','Yu Mincho',serif", fontSize: "18px", fontWeight: 300, letterSpacing: "0.15em", color: "rgba(255,255,255,0.75)", padding: 0, textDecoration: "none" }}>号</Link>
        <BackButton />
        <div style={{ display: "flex", gap: "16px", alignItems: "center" }}>
          {PROFILE.links.filter(l => l.type === "sns").map(l => (
            <a key={l.label} href={l.url} target="_blank" rel="noopener noreferrer" style={{ fontSize: "10px", color: "rgba(255,255,255,0.3)", fontFamily: "monospace", textDecoration: "none" }}>{l.icon}</a>
          ))}
        </div>
      </nav>

      {/* HERO STRIP */}
      <div style={{ paddingTop: "52px", background: "linear-gradient(180deg, rgba(0,40,80,0.3) 0%, transparent 100%)", borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
        <div style={{ maxWidth: "800px", margin: "0 auto", padding: "60px 24px 48px", animation: "fadeUp 0.6s ease forwards" }}>

          {/* tags */}
          <div style={{ display: "flex", gap: "6px", marginBottom: "20px", flexWrap: "wrap" }}>
            <span style={{ fontSize: "9px", letterSpacing: "0.12em", padding: "3px 10px", border: `1px solid ${color}`, color, borderRadius: "1px", fontFamily: "monospace" }}>{c.type}</span>
            <span style={{ fontSize: "9px", letterSpacing: "0.12em", padding: "3px 10px", border: "1px solid rgba(255,255,255,0.14)", color: "rgba(255,255,255,0.38)", borderRadius: "1px", fontFamily: "monospace" }}>{c.target}</span>
            <span style={{ fontSize: "9px", letterSpacing: "0.1em", padding: "3px 10px", border: "1px solid rgba(100,200,255,0.2)", color: "rgba(100,200,255,0.5)", borderRadius: "1px", fontFamily: "monospace" }}>{c.method}</span>
            <span style={{ fontSize: "9px", padding: "3px 10px", color: "rgba(255,255,255,0.2)", fontFamily: "monospace", marginLeft: "auto" }}>{c.date}</span>
          </div>

          <h1 style={{ fontSize: "clamp(20px,4vw,32px)", fontWeight: 300, color: "rgba(255,255,255,0.9)", letterSpacing: "0.05em", lineHeight: 1.5, fontFamily: "'Hiragino Mincho ProN','Yu Mincho',serif", marginBottom: "20px" }}>{c.title}</h1>
          <p style={{ fontSize: "14px", color: "rgba(255,255,255,0.45)", lineHeight: 1.9, letterSpacing: "0.04em", fontFamily: "'Hiragino Mincho ProN','Yu Mincho',serif" }}>{c.summary}</p>
        </div>
      </div>

      {/* CONTENT */}
      <div style={{ maxWidth: "800px", margin: "0 auto", padding: "60px 24px 120px" }}>

        {[
          { label: "背景", content: c.background },
          { label: "構造診断", content: c.diagnosis },
          { label: "再設計のプロセス", content: c.process },
          { label: "アウトカム", content: c.outcome },
        ].filter(s => s.content).map((s, i) => (
          <div key={s.label} style={{ marginBottom: "48px", paddingBottom: "48px", borderBottom: "1px solid rgba(255,255,255,0.05)", animation: `fadeUp 0.6s ${i * 0.1}s ease both` }}>
            <div style={{ fontSize: "9px", letterSpacing: "0.4em", color: "rgba(100,180,220,0.5)", fontFamily: "monospace", marginBottom: "16px", textTransform: "uppercase" }}>{s.label}</div>
            <p style={{ fontSize: "14px", color: "rgba(255,255,255,0.6)", lineHeight: 2, letterSpacing: "0.04em", fontFamily: "'Hiragino Mincho ProN','Yu Mincho',serif" }}>{s.content}</p>
          </div>
        ))}

        {/* RELATED */}
        {related.length > 0 && (
          <div style={{ marginTop: "24px" }}>
            <div style={{ fontSize: "9px", letterSpacing: "0.4em", color: "rgba(100,180,220,0.5)", fontFamily: "monospace", marginBottom: "20px", textTransform: "uppercase" }}>Related Cases</div>
            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              {related.map(r => (
                <Link key={r.slug} href={`/cases/${r.slug}`}
                  style={{ display: "block", background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: "2px", padding: "16px 20px", cursor: "pointer", textAlign: "left", transition: "all 0.2s", textDecoration: "none" }}
                  onMouseOver={e => { (e.currentTarget as HTMLAnchorElement).style.borderColor = "rgba(255,255,255,0.15)"; (e.currentTarget as HTMLAnchorElement).style.background = "rgba(255,255,255,0.04)"; }}
                  onMouseOut={e => { (e.currentTarget as HTMLAnchorElement).style.borderColor = "rgba(255,255,255,0.07)"; (e.currentTarget as HTMLAnchorElement).style.background = "rgba(255,255,255,0.02)"; }}>
                  <div style={{ fontSize: "9px", color: TYPE_COLORS[r.type] || "#aaa", fontFamily: "monospace", letterSpacing: "0.1em", marginBottom: "6px" }}>{r.type}</div>
                  <div style={{ fontSize: "13px", color: "rgba(255,255,255,0.7)", fontFamily: "'Hiragino Mincho ProN','Yu Mincho',serif", letterSpacing: "0.04em" }}>{r.title}</div>
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* CTA */}
        <div style={{ marginTop: "80px", padding: "40px", border: "1px solid rgba(255,255,255,0.06)", borderRadius: "2px", textAlign: "center" }}>
          <p style={{ fontSize: "13px", color: "rgba(255,255,255,0.3)", lineHeight: 2, letterSpacing: "0.08em", fontFamily: "'Hiragino Mincho ProN','Yu Mincho',serif", marginBottom: "24px" }}>
            類似の構造的課題を抱えている場合は<br />相談から始められます。
          </p>
          <Link href="/#consultation" style={{ display: "inline-block", fontSize: "10px", letterSpacing: "0.3em", padding: "11px 32px", background: "none", border: "1px solid rgba(100,180,220,0.35)", color: "rgba(100,180,220,0.65)", cursor: "pointer", fontFamily: "monospace", borderRadius: "1px", textDecoration: "none" }}>
            相談を始める
          </Link>
        </div>
      </div>
    </div>
  );
}
