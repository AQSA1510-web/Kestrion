"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Shield, Mail, Lock, FileWarning, Bug,
  Inbox, Search, Activity, Swords, Send,
  Radio, ChevronRight, Zap, Users, Clock, CheckCircle,
  Layers, Link as LinkIcon, Cpu, Code2
} from "lucide-react";

const WORKFLOW_STEPS = [
  { id: "01", icon: Inbox, agent: "INTAKE AGENT", title: "Threat Detected", desc: "Submit a suspicious email, file, or message. The Intake Agent instantly classifies the threat type and severity.", color: "#3b82f6" },
  { id: "02", icon: Search, agent: "THREAT + EVIDENCE AGENTS", title: "Deep Analysis", desc: "Threat Intelligence Agent scans domains and indicators. Evidence Agent cross-references login history and builds a timeline.", color: "#a855f7" },
  { id: "03", icon: Swords, agent: "RISK + RED TEAM AGENTS", title: "Agents Debate", desc: "Risk Agent calculates severity. Red Team Agent challenges the weakest evidence. Risk Agent defends or revises — live debate visible.", color: "#ef4444" },
  { id: "04", icon: Send, agent: "RESPONSE AGENT", title: "Action Plan", desc: "A prioritized containment plan and executive summary is generated — ready for human review and approval.", color: "#22c55e" },
  { id: "05", icon: CheckCircle, agent: "HUMAN REVIEWER", title: "You Decide", desc: "Critical actions require your approval. Every decision is logged in a full audit trail for compliance and traceability.", color: "#00d4ff" },
];

const THREAT_TYPES = [
  { icon: Mail, label: "Phishing Email", color: "#ef4444" },
  { icon: Lock, label: "Suspicious Login", color: "#f97316" },
  { icon: FileWarning, label: "File Exfiltration", color: "#a855f7" },
  { icon: Bug, label: "Malware Alert", color: "#fbbf24" },
];

const TECH_STACK = [
  { name: "Band SDK", role: "AGENT ORCHESTRATION", desc: "Coordinates all six agents and manages the shared investigation room where findings are posted in real time.", color: "#3b82f6", Icon: Layers },
  { name: "Band REST API", role: "ROOM + APPROVALS", desc: "Creates incident rooms, routes agent messages, and handles human approval and audit-trail logging.", color: "#a855f7", Icon: LinkIcon },
  { name: "AI / ML API", role: "REASONING ENGINE", desc: "Powers the language reasoning behind every agent — classification, debate, risk scoring, and response planning.", color: "#00d4ff", Icon: Cpu },
  { name: "Next.js", role: "FRONTEND", desc: "The React command-center interface, live agent feed, and this landing experience.", color: "#22c55e", Icon: Code2 },
];

function ParticleCanvas() {
  const canvasRef = useRef(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const resize = () => { canvas.width = window.innerWidth; canvas.height = window.innerHeight; };
    resize();
    const count = window.innerWidth < 640 ? 32 : 60;
    const particles = Array.from({ length: count }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      vx: (Math.random() - 0.5) * 0.4,
      vy: (Math.random() - 0.5) * 0.4,
      r: Math.random() * 1.5 + 0.5,
      opacity: Math.random() * 0.4 + 0.1,
      red: Math.random() < 0.2,
    }));
    let raf;
    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach(p => {
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0) p.x = canvas.width;
        if (p.x > canvas.width) p.x = 0;
        if (p.y < 0) p.y = canvas.height;
        if (p.y > canvas.height) p.y = 0;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.red ? `rgba(239,68,68,${p.opacity})` : `rgba(0,212,255,${p.opacity})`;
        ctx.fill();
      });
      particles.forEach((p, i) => {
        particles.slice(i + 1).forEach(q => {
          const d = Math.hypot(p.x - q.x, p.y - q.y);
          if (d < 100) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.strokeStyle = (p.red || q.red) ? `rgba(239,68,68,${0.05 * (1 - d / 100)})` : `rgba(0,212,255,${0.06 * (1 - d / 100)})`;
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        });
      });
      raf = requestAnimationFrame(draw);
    };
    draw();
    window.addEventListener("resize", resize);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", resize); };
  }, []);
  return <canvas ref={canvasRef} style={{ position: "fixed", inset: 0, zIndex: 0, pointerEvents: "none" }} />;
}

function GlowText({ children, color = "#00d4ff" }) {
  return <span style={{ color, textShadow: `0 0 20px ${color}99, 0 0 40px ${color}55` }}>{children}</span>;
}

function GlassCard({ children, style = {}, glowColor = "#00d4ff" }) {
  const [hovered, setHovered] = useState(false);
  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        background: "rgba(5,5,7,0.75)",
        backdropFilter: "blur(16px)", WebkitBackdropFilter: "blur(16px)",
        border: `1px solid ${hovered ? glowColor + "66" : glowColor + "22"}`,
        borderRadius: 12,
        boxShadow: hovered ? `0 0 24px ${glowColor}33, inset 0 0 24px ${glowColor}0a` : "0 0 0px transparent",
        transition: "all 0.3s ease",
        ...style,
      }}
    >
      {children}
    </div>
  );
}

function WorkflowStep({ step, index, active, onClick }) {
  const Icon = step.icon;
  return (
    <div
      onClick={() => onClick(index)}
      style={{
        cursor: "pointer", padding: "18px 20px", borderRadius: 12,
        border: `1px solid ${active ? step.color + "88" : step.color + "22"}`,
        background: active ? `linear-gradient(135deg, ${step.color}1a, rgba(4,4,6,0.9))` : "rgba(4,4,6,0.65)",
        backdropFilter: "blur(16px)", WebkitBackdropFilter: "blur(16px)",
        transition: "all 0.3s ease", position: "relative", overflow: "hidden",
        boxShadow: active ? `0 0 22px ${step.color}33, inset 0 0 20px ${step.color}0c` : "none",
      }}
    >
      {active && (
        <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 1, background: `linear-gradient(90deg, transparent, ${step.color}, transparent)`, animation: "shimmer 2s ease infinite" }} />
      )}
      <div style={{ display: "flex", alignItems: "flex-start", gap: 16 }}>
        <div style={{
          width: 44, height: 44, borderRadius: 10, flexShrink: 0,
          background: `${step.color}1a`, border: `1px solid ${step.color}${active ? "88" : "44"}`,
          display: "flex", alignItems: "center", justifyContent: "center",
          boxShadow: active ? `0 0 16px ${step.color}55` : "none", transition: "all 0.3s",
        }}>
          <Icon size={20} color={step.color} />
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4, flexWrap: "wrap" }}>
            <span style={{ fontSize: 10, color: step.color, fontFamily: "monospace", fontWeight: "bold", letterSpacing: 2 }}>{step.id}</span>
            <span style={{ fontSize: 9, color: step.color + "99", fontFamily: "monospace", letterSpacing: 1 }}>{step.agent}</span>
          </div>
          <div style={{ fontSize: 14, fontWeight: "bold", color: "#f9fafb", marginBottom: 4 }}>{step.title}</div>
          <div style={{ fontSize: 12, color: "#6b7280", lineHeight: 1.6 }}>{step.desc}</div>
        </div>
      </div>
    </div>
  );
}

function TechCard({ tech }) {
  const [hovered, setHovered] = useState(false);
  const Icon = tech.Icon;
  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        position: "relative", padding: "24px 22px", borderRadius: 14,
        background: "rgba(5,5,7,0.78)",
        border: `1px solid ${hovered ? tech.color + "77" : tech.color + "22"}`,
        backdropFilter: "blur(16px)", WebkitBackdropFilter: "blur(16px)",
        boxShadow: hovered ? `0 0 28px ${tech.color}33, inset 0 0 20px ${tech.color}0c` : "none",
        transition: "all 0.3s ease", overflow: "hidden",
      }}
    >
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 2, background: `linear-gradient(90deg, transparent, ${tech.color}, transparent)`, opacity: hovered ? 1 : 0.3, transition: "opacity 0.3s" }} />
      <div style={{
        width: 48, height: 48, borderRadius: 12, marginBottom: 18,
        background: `${tech.color}1a`, border: `1px solid ${tech.color}44`,
        display: "flex", alignItems: "center", justifyContent: "center", boxShadow: `0 0 16px ${tech.color}22`,
      }}>
        <Icon size={22} color={tech.color} style={{ filter: `drop-shadow(0 0 6px ${tech.color}99)` }} />
      </div>
      <div style={{ fontSize: 10, color: tech.color + "aa", fontFamily: "monospace", letterSpacing: 2, marginBottom: 6 }}>{tech.role}</div>
      <div style={{ fontSize: 18, fontWeight: 800, color: "#f9fafb", marginBottom: 10, fontFamily: "'JetBrains Mono', monospace" }}>{tech.name}</div>
      <div style={{ fontSize: 12, color: "#6b7280", lineHeight: 1.6 }}>{tech.desc}</div>
    </div>
  );
}

export default function HomePage() {
  const router = useRouter();
  const [activeStep, setActiveStep] = useState(0);
  const [typed, setTyped] = useState("");
  const fullText = "MULTI-AGENT CYBER INVESTIGATION SYSTEM";

  useEffect(() => {
    let i = 0;
    const timer = setInterval(() => {
      if (i <= fullText.length) { setTyped(fullText.slice(0, i)); i++; }
      else clearInterval(timer);
    }, 60);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const timer = setInterval(() => setActiveStep(prev => (prev + 1) % WORKFLOW_STEPS.length), 2500);
    return () => clearInterval(timer);
  }, []);

  return (
    <div style={{
      background: "#000000",
      backgroundImage: "radial-gradient(ellipse 60% 40% at 50% -5%, rgba(0,212,255,0.09), transparent), radial-gradient(ellipse 45% 45% at 100% 25%, rgba(239,68,68,0.06), transparent), radial-gradient(ellipse 55% 45% at 0% 85%, rgba(0,212,255,0.04), transparent)",
      minHeight: "100vh", fontFamily: "'Inter', sans-serif", color: "#f9fafb", overflowX: "hidden",
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;700&family=Inter:wght@300;400;500;600;700;800;900&display=swap');
        * { box-sizing: border-box; }
        @keyframes spin { from{transform:rotate(0deg)}to{transform:rotate(360deg)} }
        @keyframes pulseGlow { 0%,100%{opacity:0.5}50%{opacity:1} }
        @keyframes fadeUp { from{opacity:0;transform:translateY(24px)}to{opacity:1;transform:translateY(0)} }
        @keyframes blink { 0%,100%{opacity:1}50%{opacity:0} }
        @keyframes float { 0%,100%{transform:translateY(0)}50%{transform:translateY(-10px)} }
        @keyframes shimmer { 0%{opacity:0.3}50%{opacity:1}100%{opacity:0.3} }
        @keyframes borderGlow {
          0%,100% { box-shadow: 0 0 8px #00d4ff44, inset 0 0 8px #00d4ff0a; border-color: #00d4ff44; }
          50% { box-shadow: 0 0 24px #00d4ff77, inset 0 0 16px #00d4ff16; border-color: #00d4ff88; }
        }
        @keyframes redSweep { 0%{transform:translateX(-100%);opacity:0} 15%{opacity:1} 85%{opacity:1} 100%{transform:translateX(100%);opacity:0} }
        @keyframes blueSweep { 0%{transform:translateX(100%);opacity:0} 15%{opacity:1} 85%{opacity:1} 100%{transform:translateX(-100%);opacity:0} }
        @property --bdr { syntax: "<angle>"; initial-value: 0deg; inherits: false; }
        @keyframes spinBorder { to { --bdr: 360deg; } }
        .neon-frame::before {
          content: ""; position: absolute; inset: -1px; border-radius: 14px; padding: 1px;
          background: conic-gradient(from var(--bdr,0deg), transparent 0deg, #00d4ff 70deg, transparent 140deg, transparent 200deg, #ef4444 270deg, transparent 340deg);
          -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
          -webkit-mask-composite: xor; mask-composite: exclude;
          animation: spinBorder 4s linear infinite; pointer-events: none;
        }
        ::-webkit-scrollbar { width: 8px; }
        ::-webkit-scrollbar-track { background: #000; }
        ::-webkit-scrollbar-thumb { background: #00d4ff33; border-radius: 4px; }
        ::-webkit-scrollbar-thumb:hover { background: #00d4ff66; }

        .hero-h1 { font-size: clamp(34px, 11vw, 72px); }
        .nav-pad { padding: 14px 48px; }
        .section-pad { padding: 80px 48px; }
        .cta-row { flex-direction: row; }
        .floating-gear { display: block; }

        @media (max-width: 640px) {
          .nav-pad { padding: 12px 18px !important; }
          .nav-brand { font-size: 16px !important; letter-spacing: 3px !important; }
          .nav-status span { font-size: 9px !important; }
          .section-pad { padding: 56px 18px !important; }
          .hero-section { padding: 90px 18px 40px !important; min-height: auto !important; }
          .hero-h1 { font-size: clamp(30px, 12vw, 44px) !important; }
          .hero-badge { font-size: 8.5px !important; letter-spacing: 1px !important; padding: 6px 12px !important; }
          .typed-line { font-size: 10px !important; letter-spacing: 1.5px !important; }
          .floating-gear { display: none !important; }
          .cta-row { flex-direction: column !important; width: 100%; }
          .cta-row .neon-frame, .cta-row button { width: 100% !important; }
          .cta-row button { justify-content: center; }
          .workflow-grid { grid-template-columns: 1fr !important; }
          .workflow-grid > div { grid-column: auto !important; max-width: none !important; }
          .stats-grid { grid-template-columns: 1fr 1fr !important; gap: 14px !important; }
        }
      `}</style>

      <ParticleCanvas />

      {/* NAVBAR */}
      <nav className="nav-pad" style={{
        position: "fixed", top: 0, left: 0, right: 0, zIndex: 50,
        background: "rgba(0,0,0,0.92)", backdropFilter: "blur(24px)", WebkitBackdropFilter: "blur(24px)",
        borderBottom: "1px solid #00d4ff22", display: "flex", alignItems: "center", justifyContent: "space-between",
        boxShadow: "0 4px 30px rgba(0,212,255,0.08)",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <Shield size={22} color="#00d4ff" style={{ filter: "drop-shadow(0 0 8px #00d4ffcc)" }} />
          <span className="nav-brand" style={{ fontSize: 20, fontWeight: 900, letterSpacing: 4, fontFamily: "'JetBrains Mono', monospace", color: "#00d4ff", textShadow: "0 0 20px #00d4ff99" }}>KESTRION</span>
        </div>
        <div className="nav-status" style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <Radio size={10} color="#00ff88" style={{ animation: "pulseGlow 1.5s infinite" }} />
          <span style={{ fontSize: 11, color: "#00ff88", fontFamily: "monospace", letterSpacing: 2 }}>SYSTEM ONLINE</span>
        </div>
      </nav>

      {/* HERO */}
      <section className="hero-section section-pad" style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", position: "relative", zIndex: 1, paddingTop: 96 }}>
        <div style={{ textAlign: "center", maxWidth: 900, width: "100%" }}>
          <div className="hero-badge" style={{
            display: "inline-flex", alignItems: "center", gap: 8, padding: "6px 16px", borderRadius: 100,
            border: "1px solid #00d4ff44", background: "rgba(0,212,255,0.05)", backdropFilter: "blur(10px)",
            marginBottom: 32, animation: "fadeUp 0.6s ease, borderGlow 3s ease infinite", maxWidth: "100%",
          }}>
            <div style={{ width: 6, height: 6, borderRadius: "50%", background: "#ef4444", boxShadow: "0 0 8px #ef4444", animation: "pulseGlow 1s infinite", flexShrink: 0 }} />
            <span style={{ fontSize: 11, color: "#00d4ff", fontFamily: "monospace", letterSpacing: 2 }}>BAND HACKATHON 2026 — TRACK 3: REGULATED WORKFLOWS</span>
          </div>

          <h1 className="hero-h1" style={{ fontWeight: 900, lineHeight: 1.1, marginBottom: 8, animation: "fadeUp 0.6s ease 0.1s both" }}>AI Agents That</h1>
          <h1 className="hero-h1" style={{ fontWeight: 900, lineHeight: 1.1, marginBottom: 8, animation: "fadeUp 0.6s ease 0.2s both" }}>
            <GlowText color="#00d4ff">Investigate</GlowText> <GlowText color="#ef4444">Cyber Threats</GlowText>
          </h1>
          <h1 className="hero-h1" style={{ fontWeight: 900, lineHeight: 1.1, marginBottom: 32, animation: "fadeUp 0.6s ease 0.3s both" }}>Together</h1>

          <div className="typed-line" style={{ fontSize: 13, fontFamily: "'JetBrains Mono', monospace", color: "#00d4ff99", letterSpacing: 3, marginBottom: 48, minHeight: 20, animation: "fadeUp 0.6s ease 0.4s both" }}>
            {typed}<span style={{ animation: "blink 1s infinite" }}>|</span>
          </div>

          <div className="cta-row" style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 16, animation: "fadeUp 0.6s ease 0.5s both" }}>
            <div className="neon-frame" style={{ position: "relative", borderRadius: 14, display: "inline-flex" }}>
              <button
                onClick={() => router.push("/dashboard")}
                style={{
                  padding: "14px 36px", background: "rgba(0,0,0,0.85)", backdropFilter: "blur(10px)",
                  border: "1px solid #00d4ff44", borderRadius: 13, color: "#00d4ff",
                  fontSize: 14, fontFamily: "monospace", fontWeight: "bold", cursor: "pointer", letterSpacing: 2,
                  transition: "all 0.2s ease", display: "flex", alignItems: "center", justifyContent: "center", gap: 8, width: "100%",
                }}
                onMouseEnter={e => { e.currentTarget.style.color = "#fff"; e.currentTarget.style.background = "rgba(0,212,255,0.12)"; }}
                onMouseLeave={e => { e.currentTarget.style.color = "#00d4ff"; e.currentTarget.style.background = "rgba(0,0,0,0.85)"; }}
              >
                <ChevronRight size={16} /> ENTER COMMAND CENTER
              </button>
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 12, marginTop: 48, flexWrap: "wrap", animation: "fadeUp 0.6s ease 0.6s both" }}>
            {THREAT_TYPES.map(t => {
              const Icon = t.icon;
              return (
                <div key={t.label} style={{
                  padding: "7px 16px", borderRadius: 100, border: `1px solid ${t.color}44`,
                  background: "rgba(5,5,7,0.75)", backdropFilter: "blur(10px)", fontSize: 12, color: t.color,
                  display: "flex", alignItems: "center", gap: 7,
                }}>
                  <Icon size={13} color={t.color} />
                  <span style={{ fontFamily: "monospace", letterSpacing: 1 }}>{t.label}</span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="floating-gear" style={{ position: "absolute", right: "5%", top: "50%", transform: "translateY(-50%)", opacity: 0.12, pointerEvents: "none", animation: "float 4s ease-in-out infinite" }}>
          <svg width="300" height="300" viewBox="0 0 300 300" style={{ animation: "spin 20s linear infinite" }}>
            {Array.from({ length: 16 }).map((_, i) => {
              const angle = (i * 360) / 16;
              const rad = (angle * Math.PI) / 180;
              const cx = 150 + 128 * Math.cos(rad);
              const cy = 150 + 128 * Math.sin(rad);
              return <rect key={i} x={cx - 9} y={cy - 9} width="18" height="18" rx="3" fill="#00d4ff" transform={`rotate(${angle}, ${cx}, ${cy})`} />;
            })}
            <circle cx="150" cy="150" r="112" fill="none" stroke="#00d4ff" strokeWidth="3" />
            <circle cx="150" cy="150" r="80" fill="none" stroke="#00d4ff" strokeWidth="1.5" strokeDasharray="10 8" />
          </svg>
        </div>
      </section>

      {/* BLUE DIVIDER */}
      <div style={{ position: "relative", zIndex: 1, height: 1, maxWidth: 900, margin: "0 auto", background: "#00d4ff22", overflow: "hidden" }}>
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(90deg, transparent, #00d4ff, #66e6ff, #00d4ff, transparent)", boxShadow: "0 0 12px #00d4ff", animation: "blueSweep 4s ease-in-out infinite" }} />
      </div>

      {/* WORKFLOW */}
      <section className="section-pad" style={{ position: "relative", zIndex: 1, maxWidth: 1200, margin: "0 auto" }}>
        <div style={{ textAlign: "center", marginBottom: 56 }}>
          <div style={{ fontSize: 11, color: "#00d4ff", fontFamily: "monospace", letterSpacing: 4, marginBottom: 12 }}>HOW IT WORKS</div>
          <h2 style={{ fontSize: "clamp(26px, 5vw, 48px)", fontWeight: 800, marginBottom: 12 }}>From Alert to <GlowText color="#00d4ff">Resolution</GlowText></h2>
          <p style={{ color: "#6b7280", fontSize: 15, maxWidth: 520, margin: "0 auto" }}>Six specialized AI agents collaborate in real time through Band — each posting findings to a shared investigation room.</p>
        </div>
        <div className="workflow-grid" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, maxWidth: 900, margin: "0 auto" }}>
          {WORKFLOW_STEPS.map((step, i) => (
            <div key={step.id} style={{ gridColumn: i === 4 ? "1 / -1" : "auto", maxWidth: i === 4 ? 440 : "none", margin: i === 4 ? "0 auto" : 0, width: "100%" }}>
              <WorkflowStep step={step} index={i} active={activeStep === i} onClick={setActiveStep} />
            </div>
          ))}
        </div>
      </section>

      {/* RED DIVIDER */}
      <div style={{ position: "relative", zIndex: 1, height: 1, maxWidth: 900, margin: "0 auto", background: "#ef444422", overflow: "hidden" }}>
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(90deg, transparent, #ef4444, #ff8888, #ef4444, transparent)", boxShadow: "0 0 12px #ef4444", animation: "redSweep 4s ease-in-out infinite" }} />
      </div>

      {/* TECH STACK */}
      <section className="section-pad" style={{ position: "relative", zIndex: 1, maxWidth: 1100, margin: "0 auto" }}>
        <div style={{ textAlign: "center", marginBottom: 56 }}>
          <div style={{ fontSize: 11, color: "#00d4ff", fontFamily: "monospace", letterSpacing: 4, marginBottom: 12 }}>BUILT WITH</div>
          <h2 style={{ fontSize: "clamp(26px, 5vw, 48px)", fontWeight: 800, marginBottom: 12 }}>The <GlowText color="#00d4ff">Tech Stack</GlowText></h2>
          <p style={{ color: "#6b7280", fontSize: 15, maxWidth: 540, margin: "0 auto" }}>Kestrion runs on Band for multi-agent coordination, an AI/ML reasoning layer, and a Next.js command center.</p>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))", gap: 18 }}>
          {TECH_STACK.map(tech => <TechCard key={tech.name} tech={tech} />)}
        </div>
      </section>

      {/* STATS */}
      <section className="section-pad" style={{ position: "relative", zIndex: 1, borderTop: "1px solid #0d0d0d", borderBottom: "1px solid #0d0d0d", paddingTop: 60, paddingBottom: 60 }}>
        <div className="stats-grid" style={{ maxWidth: 900, margin: "0 auto", display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 24 }}>
          {[
            { value: "6", label: "AI Agents", color: "#00d4ff", Icon: Users },
            { value: "99%", label: "Threat Confidence", color: "#22c55e", Icon: Activity },
            { value: "<5min", label: "Investigation Time", color: "#a855f7", Icon: Clock },
            { value: "100%", label: "Human Approval", color: "#f97316", Icon: CheckCircle },
          ].map(stat => (
            <GlassCard key={stat.label} glowColor={stat.color} style={{ padding: "24px 16px", textAlign: "center" }}>
              <stat.Icon size={20} color={stat.color} style={{ margin: "0 auto 12px", display: "block", filter: `drop-shadow(0 0 6px ${stat.color}99)` }} />
              <div style={{ fontSize: "clamp(24px,3vw,40px)", fontWeight: 900, fontFamily: "monospace", color: stat.color, textShadow: `0 0 20px ${stat.color}77`, marginBottom: 6 }}>{stat.value}</div>
              <div style={{ fontSize: 11, color: "#6b7280", letterSpacing: 1 }}>{stat.label}</div>
            </GlassCard>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="section-pad" style={{ position: "relative", zIndex: 1, textAlign: "center", paddingTop: 100, paddingBottom: 100 }}>
        <div style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%,-50%)", width: 500, height: 500, maxWidth: "100%", borderRadius: "50%", background: "radial-gradient(circle, #00d4ff0a 0%, transparent 70%)", pointerEvents: "none" }} />
        <Zap size={32} color="#00d4ff" style={{ margin: "0 auto 16px", display: "block", filter: "drop-shadow(0 0 12px #00d4ffcc)", animation: "pulseGlow 2s infinite" }} />
        <div style={{ fontSize: 11, color: "#00d4ff", fontFamily: "monospace", letterSpacing: 4, marginBottom: 16 }}>READY TO INVESTIGATE?</div>
        <h2 style={{ fontSize: "clamp(24px,5vw,44px)", fontWeight: 800, marginBottom: 16 }}>Enter the <GlowText color="#00d4ff">Command Center</GlowText></h2>
        <p style={{ color: "#6b7280", fontSize: 14, marginBottom: 40, padding: "0 16px" }}>Submit any suspicious email, login alert, or security incident and watch agents investigate in real time.</p>
        <button
          onClick={() => router.push("/dashboard")}
          style={{
            padding: "16px 48px", background: "linear-gradient(135deg, #00d4ff, #3b82f6)", border: "none", borderRadius: 8,
            color: "#000", fontSize: 14, fontFamily: "monospace", fontWeight: "bold", cursor: "pointer", letterSpacing: 2,
            boxShadow: "0 0 40px #00d4ff66", transition: "all 0.2s ease", display: "inline-flex", alignItems: "center", gap: 8,
          }}
          onMouseEnter={e => { e.currentTarget.style.boxShadow = "0 0 60px #00d4ff88"; e.currentTarget.style.transform = "translateY(-2px)"; }}
          onMouseLeave={e => { e.currentTarget.style.boxShadow = "0 0 40px #00d4ff66"; e.currentTarget.style.transform = "translateY(0)"; }}
        >
          <Shield size={16} /> LAUNCH KESTRION
        </button>
        <div style={{ marginTop: 48, fontSize: 11, color: "#374151", fontFamily: "monospace", letterSpacing: 2, padding: "0 16px" }}>BAND SDK · BAND REST API · AI/ML API · NEXT.JS</div>
        <div style={{ marginTop: 16, fontSize: 10, color: "#1f2937", fontFamily: "monospace", letterSpacing: 1, padding: "0 16px" }}>BUILT BY TEAM SHAHEEN FOR BAND HACKATHON 2026</div>
      </section>
    </div>
  );
}