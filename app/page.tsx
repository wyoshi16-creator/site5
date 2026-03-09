"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import { CASES, PORTFOLIO, NOTES, PROFILE, TYPE_COLORS, CaseItem } from "@/lib/data";

const ShaderHero = dynamic(() => import("@/components/shader-hero"), { ssr: false });

// ============================================================
// AUDIO ENGINE
// ============================================================
function useAudioEngine(enabled: boolean) {
  const ctxRef = useRef<AudioContext | null>(null);
  const ambiRef = useRef<{ stop: () => void } | null>(null);

  const getCtx = useCallback(() => {
    if (!ctxRef.current) {
      ctxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    return ctxRef.current;
  }, []);

  useEffect(() => {
    if (!enabled) {
      ambiRef.current?.stop();
      ambiRef.current = null;
      return;
    }
    const ctx = getCtx();
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.04, ctx.currentTime + 3);
    gain.connect(ctx.destination);

    const osc1 = ctx.createOscillator(); osc1.type = "sine"; osc1.frequency.value = 55;
    const osc2 = ctx.createOscillator(); osc2.type = "sine"; osc2.frequency.value = 82.5;
    const osc3 = ctx.createOscillator(); osc3.type = "sine"; osc3.frequency.value = 110;
    [osc1, osc2, osc3].forEach(o => { o.connect(gain); o.start(); });
    ambiRef.current = { stop: () => [osc1, osc2, osc3].forEach(o => { try { o.stop(); } catch (e) {} }) };

    return () => {
      gain.gain.linearRampToValueAtTime(0, ctx.currentTime + 1);
      setTimeout(() => { try { [osc1, osc2, osc3].forEach(o => o.stop()); } catch (e) {} }, 1100);
    };
  }, [enabled, getCtx]);

  const playGlitch = useCallback(() => {
    if (!enabled) return;
    const ctx = getCtx();
    const bufSize = ctx.sampleRate * 0.15;
    const buf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufSize; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / bufSize);
    const src = ctx.createBufferSource(); src.buffer = buf;
    const gain = ctx.createGain(); gain.gain.value = 0.12;
    const filter = ctx.createBiquadFilter(); filter.type = "highpass"; filter.frequency.value = 2000;
    src.connect(filter); filter.connect(gain); gain.connect(ctx.destination);
    src.start();
  }, [enabled, getCtx]);

  const playHover = useCallback(() => {
    if (!enabled) return;
    const ctx = getCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(800, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(400, ctx.currentTime + 0.03);
    gain.gain.setValueAtTime(0.06, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.03);
    osc.connect(gain); gain.connect(ctx.destination);
    osc.start(); osc.stop(ctx.currentTime + 0.03);
  }, [enabled, getCtx]);

  const playTransition = useCallback(() => {
    if (!enabled) return;
    const ctx = getCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(120, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(60, ctx.currentTime + 0.4);
    gain.gain.setValueAtTime(0.0, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.1, ctx.currentTime + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4);
    osc.connect(gain); gain.connect(ctx.destination);
    osc.start(); osc.stop(ctx.currentTime + 0.4);
  }, [enabled, getCtx]);

  return { playGlitch, playHover, playTransition };
}

// ============================================================
// DATA
// ============================================================
const TERMS = [
  { text: "アブダクション", en: "Abduction", type: "logic" },
  { text: "現象学的還元", en: "Epoché", type: "philo" },
  { text: "第一原理思考", en: "First Principles", type: "logic" },
  { text: "空", en: "Śūnyatā", type: "zen" },
  { text: "縁起", en: "Pratītyasamutpāda", type: "zen" },
  { text: "無我", en: "Anātman", type: "zen" },
  { text: "リゾーム的思考", en: "Rhizomatic", type: "logic" },
  { text: "第二的思考", en: "Second-Order", type: "logic" },
  { text: "如来蔵", en: "Tathāgatagarbha", type: "zen" },
  { text: "ベイズ的思考", en: "Bayesian", type: "logic" },
  { text: "正見", en: "Sammā-diṭṭhi", type: "zen" },
  { text: "水平的思考", en: "Lateral Thinking", type: "logic" },
  { text: "無常", en: "Anicca", type: "zen" },
  { text: "帰納", en: "Induction", type: "logic" },
  { text: "演繹", en: "Deduction", type: "logic" },
  { text: "中道", en: "Majjhimā Paṭipadā", type: "zen" },
  { text: "依他起性", en: "Paratantra", type: "zen" },
  { text: "不確実性", en: "Uncertainty", type: "logic" },
];


const CASE_TYPES = ["すべて", "断絶・分断", "停滞・ループ", "過剰・肥大化", "方向喪失", "構造崩壊"];
type Term = { text: string; en: string; type: string };

// ============================================================
// GLITCH HOOK
// ============================================================
function useGlitch(seed: number) {
  const [glitching, setGlitching] = useState(false);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  useEffect(() => {
    const base = 3000 + (seed * 1777) % 7000;
    let timeout: ReturnType<typeof setTimeout>;
    const schedule = () => {
      timeout = setTimeout(() => {
        let count = 0;
        const max = 3 + Math.floor(Math.random() * 4);
        const flicker = () => {
          if (count >= max) { setGlitching(false); setOffset({ x: 0, y: 0 }); schedule(); return; }
          setGlitching(true);
          setOffset({ x: (Math.random() - 0.5) * 14, y: (Math.random() - 0.5) * 6 });
          count++;
          setTimeout(flicker, 40 + Math.random() * 60);
        };
        flicker();
      }, base + Math.random() * 4000);
    };
    schedule();
    return () => clearTimeout(timeout);
  }, [seed]);
  return { glitching, offset };
}

// ============================================================
// FLOATING TERM
// ============================================================
function FloatingTerm({ term, index, total, onGlitch }: { term: Term; index: number; total: number; onGlitch: () => void }) {
  const angle = (index / total) * 2 * Math.PI;
  const radius = 26 + (index % 5) * 7;
  const cx = 50 + radius * Math.cos(angle);
  const cy = 50 + radius * Math.sin(angle);
  const dur = 20 + (index % 6) * 5;
  const delay = -(index * 2.7);
  const opacity = term.type === "zen" ? 0.55 + (index % 3) * 0.15 : 0.4 + (index % 3) * 0.12;
  const { glitching, offset } = useGlitch(index);
  const isZen = term.type === "zen";

  useEffect(() => { if (glitching) onGlitch(); }, [glitching, onGlitch]);

  return (
    <div style={{ position: "absolute", left: `${cx}%`, top: `${cy}%`, transform: "translate(-50%,-50%)", animation: `ft${index % 4} ${dur}s ${delay}s infinite ease-in-out`, opacity, pointerEvents: "none", userSelect: "none" }}>
      <div style={{ position: "relative", fontFamily: "'Hiragino Mincho ProN','Yu Mincho',serif", fontSize: isZen ? "28px" : "24px", letterSpacing: "0.12em", color: glitching ? "rgba(0,220,255,0.95)" : isZen ? "rgba(140,235,255,0.95)" : "rgba(210,240,255,0.9)", whiteSpace: "nowrap", textShadow: glitching ? `${offset.x * 0.5}px 0 #ff3cac,${-offset.x * 0.5}px 0 #00ffff,0 0 20px rgba(100,220,255,0.8)` : isZen ? "0 0 16px rgba(100,220,255,0.35)" : "none", transform: glitching ? `translate(${offset.x}px,${offset.y}px) skewX(${offset.x * 0.3}deg)` : "none" }}>
        {glitching && (
          <>
            <span style={{ position: "absolute", top: 0, left: 0, color: "#ff3cac", transform: `translate(${-offset.x * 0.8}px,${offset.y * 0.5}px)`, opacity: 0.7, clipPath: "inset(30% 0 40% 0)" }}>{term.text}</span>
            <span style={{ position: "absolute", top: 0, left: 0, color: "#00ffff", transform: `translate(${offset.x * 0.6}px,${-offset.y * 0.3}px)`, opacity: 0.5, clipPath: "inset(60% 0 10% 0)" }}>{term.text}</span>
          </>
        )}
        {term.text}
      </div>
      <div style={{ fontSize: "11px", letterSpacing: "0.12em", color: glitching ? "rgba(255,60,172,0.7)" : "rgba(100,190,220,0.45)", fontFamily: "monospace", marginTop: "3px" }}>{term.en}</div>
    </div>
  );
}

// ============================================================
// NAV
// ============================================================
const NAV_ITEMS = [
  { label: "Portfolio", anchor: "portfolio" },
  { label: "Use Cases", anchor: "usecases" },
  { label: "Consultation", anchor: "consultation" },
  { label: "Note", anchor: "note" },
  { label: "Profile", anchor: "profile" },
];

function Nav({ scrolled, onHover, soundEnabled, onToggleSound }: { scrolled: boolean; onHover: () => void; soundEnabled: boolean; onToggleSound: () => void }) {
  const [hovered, setHovered] = useState<string | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth <= 768);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  // メニューが開いているときはbodyのスクロールを止める
  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [menuOpen]);

  const closeMenu = () => setMenuOpen(false);

  const SoundButton = ({ style }: { style?: React.CSSProperties }) => (
    <button onClick={() => { onToggleSound(); closeMenu(); }} title={soundEnabled ? "Sound OFF" : "Sound ON"}
      style={{ background: "none", border: "1px solid rgba(255,255,255,0.12)", borderRadius: "1px", padding: "3px 8px", cursor: "pointer", color: soundEnabled ? "rgba(100,200,255,0.7)" : "rgba(255,255,255,0.2)", fontSize: "9px", fontFamily: "monospace", letterSpacing: "0.15em", transition: "all 0.2s", ...style }}>
      {soundEnabled ? "◉ ON" : "○ OFF"}
    </button>
  );

  return (
    <>
      <nav style={{ position: "fixed", top: 0, left: 0, right: 0, zIndex: 100, padding: "0 28px", height: "52px", display: "flex", alignItems: "center", justifyContent: "space-between", background: scrolled ? "rgba(4,6,10,0.75)" : "transparent", backdropFilter: scrolled ? "blur(12px)" : "none", borderBottom: scrolled ? "1px solid rgba(255,255,255,0.05)" : "1px solid transparent", transition: "all 0.4s ease" }}>
        <div style={{ fontFamily: "'Hiragino Mincho ProN','Yu Mincho',serif", fontSize: "18px", fontWeight: 300, letterSpacing: "0.15em", color: "rgba(255,255,255,0.75)", cursor: "pointer" }}>号</div>

        {/* PC: ナビゲーション */}
        {!isMobile && (
          <div style={{ display: "flex", gap: "28px", alignItems: "center" }}>
            {NAV_ITEMS.map(item => (
              <a key={item.anchor} href={`#${item.anchor}`}
                onMouseEnter={() => { setHovered(item.anchor); onHover(); }}
                onMouseLeave={() => setHovered(null)}
                style={{ fontSize: "10px", letterSpacing: "0.2em", color: hovered === item.anchor ? "rgba(255,255,255,0.85)" : "rgba(255,255,255,0.35)", fontFamily: "monospace", textDecoration: "none", textTransform: "uppercase", transition: "color 0.2s", position: "relative", paddingBottom: "2px" }}>
                {item.label}
                <span style={{ position: "absolute", bottom: 0, left: 0, width: hovered === item.anchor ? "100%" : "0%", height: "1px", background: "rgba(100,200,255,0.5)", transition: "width 0.2s ease", display: "block" }} />
              </a>
            ))}
          </div>
        )}

        {/* PC: SNS + Sound */}
        {!isMobile && (
          <div style={{ display: "flex", gap: "16px", alignItems: "center" }}>
            {PROFILE.links.filter(l => l.type === "sns").map(l => (
              <a key={l.label} href={l.url} target="_blank" rel="noopener noreferrer" onMouseEnter={onHover}
                style={{ fontSize: "10px", letterSpacing: "0.1em", color: "rgba(255,255,255,0.3)", fontFamily: "monospace", textDecoration: "none", transition: "color 0.2s" }}
                onMouseOver={e => (e.currentTarget.style.color = "rgba(255,255,255,0.7)")}
                onMouseOut={e => (e.currentTarget.style.color = "rgba(255,255,255,0.3)")}>
                {l.icon}
              </a>
            ))}
            <div style={{ width: "1px", height: "14px", background: "rgba(255,255,255,0.1)" }} />
            <SoundButton />
          </div>
        )}

        {/* SP: Sound + ハンバーガー */}
        {isMobile && (
          <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
            <SoundButton />
            <button onClick={() => setMenuOpen(v => !v)}
              style={{ background: "none", border: "none", cursor: "pointer", color: "rgba(255,255,255,0.6)", fontSize: "22px", lineHeight: "1", padding: "4px 2px", display: "flex", alignItems: "center" }}
              aria-label="メニューを開く">
              {menuOpen ? "✕" : "☰"}
            </button>
          </div>
        )}
      </nav>

      {/* SP: 全画面オーバーレイメニュー */}
      {isMobile && (
        <div style={{ position: "fixed", inset: 0, zIndex: 99, background: "rgba(4,6,10,0.97)", backdropFilter: "blur(16px)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "0", opacity: menuOpen ? 1 : 0, pointerEvents: menuOpen ? "auto" : "none", transition: "opacity 0.25s ease" }}>
          {/* Nav Items */}
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "4px", marginBottom: "40px" }}>
            {NAV_ITEMS.map(item => (
              <a key={item.anchor} href={`#${item.anchor}`} onClick={closeMenu}
                style={{ fontSize: "13px", letterSpacing: "0.3em", color: "rgba(255,255,255,0.55)", fontFamily: "monospace", textDecoration: "none", textTransform: "uppercase", padding: "14px 24px", transition: "color 0.2s" }}
                onMouseOver={e => (e.currentTarget.style.color = "rgba(255,255,255,0.9)")}
                onMouseOut={e => (e.currentTarget.style.color = "rgba(255,255,255,0.55)")}>
                {item.label}
              </a>
            ))}
          </div>
          {/* 区切り */}
          <div style={{ width: "40px", height: "1px", background: "rgba(100,180,220,0.2)", marginBottom: "32px" }} />
          {/* SNS Links */}
          <div style={{ display: "flex", gap: "24px", marginBottom: "32px" }}>
            {PROFILE.links.filter(l => l.type === "sns").map(l => (
              <a key={l.label} href={l.url} target="_blank" rel="noopener noreferrer" onClick={closeMenu}
                style={{ fontSize: "11px", letterSpacing: "0.12em", color: "rgba(255,255,255,0.35)", fontFamily: "monospace", textDecoration: "none", transition: "color 0.2s" }}
                onMouseOver={e => (e.currentTarget.style.color = "rgba(255,255,255,0.7)")}
                onMouseOut={e => (e.currentTarget.style.color = "rgba(255,255,255,0.35)")}>
                {l.icon}
              </a>
            ))}
          </div>
          {/* Sound Button */}
          <SoundButton style={{ fontSize: "10px", padding: "6px 16px" }} />
        </div>
      )}
    </>
  );
}

// ============================================================
// CASE CARD
// ============================================================
function CaseCard({ c, onPin, onHover }: { c: CaseItem; onPin: (id: number) => void; onHover: () => void }) {
  const router = useRouter();
  const color = TYPE_COLORS[c.type] || "#aaa";
  const [hovered, setHovered] = useState(false);
  return (
    <div onMouseEnter={() => { setHovered(true); onHover(); }} onMouseLeave={() => setHovered(false)}
      style={{ background: hovered ? "rgba(255,255,255,0.05)" : c.pinned ? "rgba(255,255,255,0.04)" : "rgba(255,255,255,0.02)", border: `1px solid ${hovered ? "rgba(255,255,255,0.15)" : c.pinned ? "rgba(255,255,255,0.12)" : "rgba(255,255,255,0.06)"}`, borderRadius: "2px", padding: "20px 22px", position: "relative", transition: "all 0.2s ease", cursor: "pointer" }}
      onClick={() => router.push(`/cases/${c.slug}`)}>
      {c.pinned && <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: "1px", background: "linear-gradient(90deg,transparent,rgba(100,200,255,0.4),transparent)" }} />}
      <button onClick={e => { e.stopPropagation(); onPin(c.id); }} style={{ position: "absolute", top: "12px", right: "12px", background: "none", border: "none", cursor: "pointer", opacity: c.pinned ? 1 : 0.25, fontSize: "13px", color: "#4FC3F7", padding: "2px" }}>◈</button>
      <div style={{ display: "flex", gap: "5px", marginBottom: "10px", flexWrap: "wrap" }}>
        <span style={{ fontSize: "9px", letterSpacing: "0.1em", padding: "2px 7px", border: `1px solid ${color}`, color, borderRadius: "1px", fontFamily: "monospace" }}>{c.type}</span>
        <span style={{ fontSize: "9px", padding: "2px 7px", border: "1px solid rgba(255,255,255,0.14)", color: "rgba(255,255,255,0.38)", borderRadius: "1px", fontFamily: "monospace" }}>{c.target}</span>
        <span style={{ fontSize: "9px", padding: "2px 7px", border: "1px solid rgba(100,200,255,0.2)", color: "rgba(100,200,255,0.5)", borderRadius: "1px", fontFamily: "monospace" }}>{c.method}</span>
      </div>
      <h3 style={{ fontSize: "13px", fontWeight: 400, color: "rgba(255,255,255,0.85)", letterSpacing: "0.04em", lineHeight: "1.55", marginBottom: "8px", fontFamily: "'Hiragino Mincho ProN','Yu Mincho',serif", paddingRight: "18px" }}>{c.title}</h3>
      <p style={{ fontSize: "11px", color: "rgba(255,255,255,0.36)", lineHeight: "1.75", letterSpacing: "0.03em" }}>{c.summary}</p>
      <div style={{ marginTop: "12px", fontSize: "9px", color: "rgba(100,180,220,0.35)", fontFamily: "monospace", letterSpacing: "0.1em" }}>詳細を読む →</div>
    </div>
  );
}

// ============================================================
// SECTION WRAPPER
// ============================================================
function Section({ id, label, children }: { id: string; label: string; children: React.ReactNode }) {
  return (
    <section id={id} style={{ maxWidth: "1080px", margin: "0 auto", padding: "100px 24px" }}>
      <div style={{ marginBottom: "48px" }}>
        <div style={{ fontSize: "9px", letterSpacing: "0.4em", color: "rgba(100,180,220,0.5)", fontFamily: "monospace", marginBottom: "10px", textTransform: "uppercase" }}>{label}</div>
        <div style={{ width: "24px", height: "1px", background: "rgba(100,180,220,0.3)" }} />
      </div>
      {children}
    </section>
  );
}

// ============================================================
// PORTFOLIO SECTION
// ============================================================
function PortfolioSection({ onHover }: { onHover: () => void }) {
  const router = useRouter();
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(280px,1fr))", gap: "12px" }}>
      {PORTFOLIO.map(item => (
        <div key={item.id} onClick={() => router.push(`/portfolio/${item.slug}`)} onMouseEnter={onHover}
          style={{ border: "1px solid rgba(255,255,255,0.07)", borderRadius: "2px", padding: "24px", cursor: "pointer", transition: "all 0.2s" }}
          onMouseOver={e => { e.currentTarget.style.borderColor = "rgba(255,255,255,0.15)"; e.currentTarget.style.background = "rgba(255,255,255,0.02)"; }}
          onMouseOut={e => { e.currentTarget.style.borderColor = "rgba(255,255,255,0.07)"; e.currentTarget.style.background = "transparent"; }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "10px" }}>
            <h3 style={{ fontSize: "15px", fontWeight: 300, color: "rgba(255,255,255,0.8)", fontFamily: "'Hiragino Mincho ProN','Yu Mincho',serif", letterSpacing: "0.08em" }}>{item.title}</h3>
            <span style={{ fontSize: "10px", color: "rgba(255,255,255,0.2)", fontFamily: "monospace" }}>{item.year}</span>
          </div>
          <div style={{ fontSize: "9px", letterSpacing: "0.1em", color: "rgba(100,180,220,0.5)", fontFamily: "monospace", marginBottom: "10px" }}>{item.role}</div>
          <p style={{ fontSize: "11px", color: "rgba(255,255,255,0.35)", lineHeight: "1.7", marginBottom: "12px" }}>{item.desc}</p>
          <div style={{ fontSize: "9px", color: "rgba(100,180,220,0.35)", fontFamily: "monospace", letterSpacing: "0.1em" }}>詳細を読む →</div>
        </div>
      ))}
    </div>
  );
}

// ============================================================
// NOTE SECTION
// ============================================================
function NoteSection({ onHover }: { onHover: () => void }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1px" }}>
      {NOTES.map(n => (
        <div key={n.id} onMouseEnter={onHover}
          style={{ display: "flex", alignItems: "center", gap: "24px", padding: "18px 0", borderBottom: "1px solid rgba(255,255,255,0.05)", cursor: "pointer", transition: "all 0.15s" }}
          onMouseOver={e => (e.currentTarget.style.paddingLeft = "8px")}
          onMouseOut={e => (e.currentTarget.style.paddingLeft = "0px")}>
          <span style={{ fontSize: "10px", color: "rgba(255,255,255,0.2)", fontFamily: "monospace", minWidth: "60px" }}>{n.date}</span>
          <span style={{ fontSize: "9px", letterSpacing: "0.1em", padding: "2px 8px", border: "1px solid rgba(100,180,220,0.2)", color: "rgba(100,180,220,0.45)", fontFamily: "monospace", borderRadius: "1px", whiteSpace: "nowrap" }}>{n.tag}</span>
          <span style={{ fontSize: "13px", color: "rgba(255,255,255,0.6)", fontFamily: "'Hiragino Mincho ProN','Yu Mincho',serif", letterSpacing: "0.05em" }}>{n.title}</span>
          {n.type === "external" && <span style={{ marginLeft: "auto", fontSize: "9px", color: "rgba(255,255,255,0.2)", fontFamily: "monospace" }}>↗</span>}
        </div>
      ))}
    </div>
  );
}

// ============================================================
// CONSULTATION SECTION
// ============================================================
function ConsultationSection() {
  const [value, setValue] = useState("");
  return (
    <div style={{ maxWidth: "560px" }}>
      <p style={{ fontSize: "13px", color: "rgba(255,255,255,0.35)", lineHeight: "2.2", letterSpacing: "0.08em", fontFamily: "'Hiragino Mincho ProN','Yu Mincho',serif", marginBottom: "36px" }}>
        課題の構造が見えない。<br />言語化できない。<br />そこから始められます。
      </p>
      <textarea value={value} onChange={e => setValue(e.target.value)} placeholder="状況や課題を自由に書いてください..."
        style={{ width: "100%", minHeight: "120px", background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "2px", padding: "16px", color: "rgba(255,255,255,0.7)", fontSize: "12px", lineHeight: "1.8", fontFamily: "'Hiragino Mincho ProN','Yu Mincho',serif", resize: "vertical", outline: "none", boxSizing: "border-box" }}
        onFocus={e => (e.target.style.borderColor = "rgba(100,180,220,0.4)")}
        onBlur={e => (e.target.style.borderColor = "rgba(255,255,255,0.1)")} />
      <button style={{ marginTop: "12px", fontSize: "10px", letterSpacing: "0.3em", padding: "11px 32px", background: "none", border: "1px solid rgba(100,180,220,0.35)", color: "rgba(100,180,220,0.65)", cursor: "pointer", fontFamily: "monospace", borderRadius: "1px" }}>送信する</button>
    </div>
  );
}

// ============================================================
// PROFILE SECTION
// ============================================================
function ProfileSection({ onHover }: { onHover: () => void }) {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "48px", maxWidth: "720px" }}>
      <div>
        <div style={{ fontSize: "9px", letterSpacing: "0.3em", color: "rgba(100,180,220,0.4)", fontFamily: "monospace", marginBottom: "16px" }}>IDENTITY</div>
        <p style={{ fontSize: "13px", color: "rgba(255,255,255,0.5)", lineHeight: "2", letterSpacing: "0.06em", fontFamily: "'Hiragino Mincho ProN','Yu Mincho',serif" }}>{PROFILE.identity}</p>
      </div>
      <div>
        <div style={{ fontSize: "9px", letterSpacing: "0.3em", color: "rgba(100,180,220,0.4)", fontFamily: "monospace", marginBottom: "16px" }}>LINKS</div>
        <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          {PROFILE.links.map(l => (
            <a key={l.label} href={l.url} target="_blank" rel="noopener noreferrer" onMouseEnter={onHover}
              style={{ fontSize: "11px", color: l.type === "shop" ? "rgba(255,180,100,0.4)" : "rgba(255,255,255,0.3)", fontFamily: "monospace", letterSpacing: "0.1em", textDecoration: "none", transition: "color 0.2s" }}
              onMouseOver={e => (e.currentTarget.style.color = l.type === "shop" ? "rgba(255,180,100,0.7)" : "rgba(100,180,220,0.7)")}
              onMouseOut={e => (e.currentTarget.style.color = l.type === "shop" ? "rgba(255,180,100,0.4)" : "rgba(255,255,255,0.3)")}>
              → {l.label}{l.type === "shop" && " ↗"}
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}

// ============================================================
// MAIN
// ============================================================
export default function App() {
  const [mounted, setMounted] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [activeType, setActiveType] = useState("すべて");
  const [activeTarget, setActiveTarget] = useState("すべて");
  const [cases, setCases] = useState<CaseItem[]>(CASES);
  const { playGlitch, playHover, playTransition } = useAudioEngine(soundEnabled);

  useEffect(() => { setMounted(true); }, []);

  useEffect(() => {
    const onScroll = () => {
      const newScrolled = window.scrollY > 40;
      if (newScrolled !== scrolled) playTransition();
      setScrolled(newScrolled);
    };
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, [scrolled, playTransition]);

  const handlePin = (id: number) => setCases(prev => prev.map(c => c.id === id ? { ...c, pinned: !c.pinned } : c));
  const filtered = cases
    .filter(c => activeType === "すべて" || c.type === activeType)
    .filter(c => activeTarget === "すべて" || c.target === activeTarget)
    .sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0));

  return (
    <div style={{ minHeight: "100vh", background: "#04060a", color: "white", fontFamily: "system-ui,sans-serif", overflowX: "hidden" }}>
      <style>{`
        @keyframes ft0{0%,100%{transform:translate(-50%,-50%) translate(0,0)}33%{transform:translate(-50%,-50%) translate(8px,-14px)}66%{transform:translate(-50%,-50%) translate(-5px,7px)}}
        @keyframes ft1{0%,100%{transform:translate(-50%,-50%) translate(0,0)}25%{transform:translate(-50%,-50%) translate(-12px,9px)}75%{transform:translate(-50%,-50%) translate(10px,-11px)}}
        @keyframes ft2{0%,100%{transform:translate(-50%,-50%) translate(0,0)}40%{transform:translate(-50%,-50%) translate(-7px,-9px)}70%{transform:translate(-50%,-50%) translate(6px,12px)}}
        @keyframes ft3{0%,100%{transform:translate(-50%,-50%) translate(0,0)}50%{transform:translate(-50%,-50%) translate(14px,8px)}}
        *{scrollbar-width:thin;scrollbar-color:rgba(100,180,220,0.2) transparent;}
        ::placeholder{color:rgba(255,255,255,0.2);}
      `}</style>

      <Nav scrolled={scrolled} onHover={playHover} soundEnabled={soundEnabled} onToggleSound={() => setSoundEnabled(v => !v)} />

      {/* HERO */}
      <section style={{ position: "relative", height: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", overflow: "hidden" }}>
        <ShaderHero />
        <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse 70% 70% at 50% 50%, rgba(0,0,0,0.5) 0%, transparent 70%)", zIndex: 1, pointerEvents: "none" }} />
        <div style={{ position: "absolute", inset: 0, zIndex: 2 }}>
          {mounted && TERMS.map((term, i) => (
            <FloatingTerm key={i} term={term} index={i} total={TERMS.length} onGlitch={playGlitch} />
          ))}
        </div>
        <div style={{ position: "relative", zIndex: 10, textAlign: "center" }}>
          <div style={{ fontSize: "9px", letterSpacing: "0.45em", color: "rgba(140,220,255,0.55)", fontFamily: "monospace", marginBottom: "28px", textTransform: "uppercase" }}>Business Architecture</div>
          <h1 style={{ fontSize: "clamp(52px,9vw,96px)", fontWeight: 300, letterSpacing: "0.1em", lineHeight: "1", fontFamily: "'Hiragino Mincho ProN','Yu Mincho',serif", marginBottom: "12px", color: "rgba(255,255,255,0.93)", textShadow: "0 0 40px rgba(100,200,255,0.2)" }}>号</h1>
          <div style={{ fontSize: "clamp(11px,1.6vw,15px)", fontWeight: 300, letterSpacing: "0.35em", color: "rgba(255,255,255,0.38)", fontFamily: "'Hiragino Mincho ProN','Yu Mincho',serif", marginBottom: "44px" }}>認知の檻を外し、構造を渡す</div>
          <div style={{ width: "1px", height: "52px", background: "linear-gradient(to bottom,rgba(120,200,255,0.5),transparent)", margin: "0 auto" }} />
        </div>
        <div style={{ position: "absolute", bottom: "28px", left: "50%", transform: "translateX(-50%)", fontSize: "8px", letterSpacing: "0.35em", color: "rgba(255,255,255,0.18)", fontFamily: "monospace", zIndex: 10 }}>SCROLL</div>
      </section>

      <div style={{ height: "1px", background: "linear-gradient(90deg,transparent,rgba(100,180,220,0.1),transparent)", margin: "0 24px" }} />
      <Section id="portfolio" label="Portfolio"><PortfolioSection onHover={playHover} /></Section>
      <div style={{ height: "1px", background: "linear-gradient(90deg,transparent,rgba(255,255,255,0.05),transparent)", margin: "0 24px" }} />

      {/* USE CASES */}
      <section id="usecases" style={{ maxWidth: "1080px", margin: "0 auto", padding: "100px 24px" }}>
        <div style={{ marginBottom: "48px" }}>
          <div style={{ fontSize: "9px", letterSpacing: "0.4em", color: "rgba(100,180,220,0.5)", fontFamily: "monospace", marginBottom: "10px", textTransform: "uppercase" }}>Use Cases</div>
          <div style={{ width: "24px", height: "1px", background: "rgba(100,180,220,0.3)" }} />
        </div>
        <div style={{ display: "flex", gap: "20px", marginBottom: "28px", flexWrap: "wrap", alignItems: "center" }}>
          <div style={{ display: "flex", gap: "5px", flexWrap: "wrap" }}>
            {CASE_TYPES.map(t => <button key={t} onClick={() => { setActiveType(t); playHover(); }} style={{ fontSize: "10px", letterSpacing: "0.08em", padding: "4px 11px", background: "none", border: `1px solid ${activeType === t ? "rgba(100,180,220,0.6)" : "rgba(255,255,255,0.09)"}`, color: activeType === t ? "rgba(100,180,220,0.9)" : "rgba(255,255,255,0.3)", borderRadius: "1px", cursor: "pointer", fontFamily: "monospace" }}>{t}</button>)}
          </div>
          <div style={{ width: "1px", height: "18px", background: "rgba(255,255,255,0.08)" }} />
          <div style={{ display: "flex", gap: "5px" }}>
            {["すべて", "法人", "個人"].map(t => <button key={t} onClick={() => { setActiveTarget(t); playHover(); }} style={{ fontSize: "10px", letterSpacing: "0.08em", padding: "4px 11px", background: "none", border: `1px solid ${activeTarget === t ? "rgba(255,255,255,0.38)" : "rgba(255,255,255,0.08)"}`, color: activeTarget === t ? "rgba(255,255,255,0.65)" : "rgba(255,255,255,0.22)", borderRadius: "1px", cursor: "pointer", fontFamily: "monospace" }}>{t}</button>)}
          </div>
          <div style={{ marginLeft: "auto", fontSize: "10px", color: "rgba(255,255,255,0.18)", fontFamily: "monospace" }}>{filtered.length} cases</div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(300px,1fr))", gap: "10px" }}>
          {filtered.map(c => <CaseCard key={c.id} c={c} onPin={handlePin} onHover={playHover} />)}
        </div>
      </section>

      <div style={{ height: "1px", background: "linear-gradient(90deg,transparent,rgba(255,255,255,0.05),transparent)", margin: "0 24px" }} />
      <Section id="consultation" label="Consultation"><ConsultationSection /></Section>
      <div style={{ height: "1px", background: "linear-gradient(90deg,transparent,rgba(255,255,255,0.05),transparent)", margin: "0 24px" }} />
      <Section id="note" label="Note"><NoteSection onHover={playHover} /></Section>
      <div style={{ height: "1px", background: "linear-gradient(90deg,transparent,rgba(255,255,255,0.05),transparent)", margin: "0 24px" }} />
      <Section id="profile" label="Profile"><ProfileSection onHover={playHover} /></Section>

      {/* FOOTER */}
      <div style={{ borderTop: "1px solid rgba(255,255,255,0.04)", padding: "28px 32px", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "16px" }}>
        <div style={{ fontFamily: "'Hiragino Mincho ProN','Yu Mincho',serif", fontSize: "14px", color: "rgba(255,255,255,0.2)", letterSpacing: "0.1em" }}>号</div>
        <div style={{ display: "flex", gap: "20px", alignItems: "center" }}>
          {PROFILE.links.map(l => (
            <a key={l.label} href={l.url} target="_blank" rel="noopener noreferrer"
              style={{ fontSize: "10px", color: "rgba(255,255,255,0.2)", fontFamily: "monospace", textDecoration: "none", letterSpacing: "0.1em", transition: "color 0.2s" }}
              onMouseOver={e => (e.currentTarget.style.color = "rgba(255,255,255,0.5)")}
              onMouseOut={e => (e.currentTarget.style.color = "rgba(255,255,255,0.2)")}>
              {l.label}
            </a>
          ))}
        </div>
        <div style={{ fontSize: "9px", color: "rgba(255,255,255,0.12)", fontFamily: "monospace", letterSpacing: "0.2em" }}>© 2026</div>
      </div>
    </div>
  );
}
