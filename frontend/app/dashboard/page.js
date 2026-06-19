"use client";
import { useState, useEffect, useRef } from "react";
import {
  Shield, Radio, Inbox, Search, FileSearch,
  Activity, Swords, Send, CheckCircle, XCircle,
  AlertTriangle, Link, Clock, Zap, ChevronRight, Cpu, Layers
} from "lucide-react";

const AGENTS = [
  { key: "intake", label: "Intake Agent", color: "#3b82f6", short: "IA", Icon: Inbox },
  { key: "threat", label: "Threat Intel", color: "#a855f7", short: "TI", Icon: Search },
  { key: "evidence", label: "Evidence Agent", color: "#22c55e", short: "EV", Icon: FileSearch },
  { key: "risk", label: "Risk Agent", color: "#f97316", short: "RA", Icon: Activity },
  { key: "redteam", label: "Red Team", color: "#ef4444", short: "RT", Icon: Swords },
  { key: "response", label: "Response Agent", color: "#06b6d4", short: "RS", Icon: Send },
];

const TECH_STACK = [
  { name: "Band SDK", desc: "Multi-agent orchestration & room coordination", color: "#3b82f6", Icon: Layers },
  { name: "Band REST API", desc: "Incident rooms, message routing, approvals", color: "#a855f7", Icon: Link },
  { name: "AI / ML API", desc: "LLM reasoning across all six agents", color: "#00d4ff", Icon: Cpu },
  { name: "Next.js", desc: "React command-center frontend", color: "#22c55e", Icon: Zap },
];

function GearRing({ active }) {
  const ringColor = active ? "#ef4444" : "#00d4ff";
  return (
    <div className="gear-ring" style={{ position: "relative", display: "flex", alignItems: "center", justifyContent: "center", width: 280, height: 280, maxWidth: "100%" }}>
      <div style={{
        position: "absolute", inset: 0, borderRadius: "50%",
        background: `radial-gradient(circle, ${active ? "rgba(239,68,68,0.18)" : "rgba(0,212,255,0.15)"} 0%, transparent 70%)`,
        animation: "pulseGlow 2s ease-in-out infinite"
      }} />
      <svg width="280" height="280" style={{ animation: "spin 8s linear infinite", position: "absolute", maxWidth: "100%", height: "auto" }} viewBox="0 0 280 280">
        <defs>
          <filter id="glow">
            <feGaussianBlur stdDeviation="3" result="coloredBlur" />
            <feMerge><feMergeNode in="coloredBlur" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>
        {Array.from({ length: 16 }).map((_, i) => {
          const angle = (i * 360) / 16;
          const rad = (angle * Math.PI) / 180;
          const cx = 140 + 118 * Math.cos(rad);
          const cy = 140 + 118 * Math.sin(rad);
          return <rect key={i} x={cx - 8} y={cy - 8} width="16" height="16" rx="2" fill={ringColor} opacity="0.9" filter="url(#glow)" transform={`rotate(${angle}, ${cx}, ${cy})`} style={{ transition: "fill 0.4s" }} />;
        })}
        <circle cx="140" cy="140" r="105" fill="none" stroke={ringColor} strokeWidth="3" opacity="0.8" filter="url(#glow)" style={{ transition: "stroke 0.4s" }} />
        <circle cx="140" cy="140" r="88" fill="none" stroke={ringColor} strokeWidth="1" opacity="0.3" />
      </svg>

      <svg width="200" height="200" style={{ animation: "spinReverse 5s linear infinite", position: "absolute", maxWidth: "72%", height: "auto" }} viewBox="0 0 200 200">
        <circle cx="100" cy="100" r="80" fill="none" stroke={ringColor} strokeWidth="1.5" strokeDasharray="8 6" opacity="0.6" style={{ transition: "stroke 0.4s" }} />
        {Array.from({ length: 8 }).map((_, i) => {
          const angle = (i * 360) / 8;
          const rad = (angle * Math.PI) / 180;
          const cx = 100 + 80 * Math.cos(rad);
          const cy = 100 + 80 * Math.sin(rad);
          return <circle key={i} cx={cx} cy={cy} r="4" fill={ringColor} opacity="0.8" style={{ transition: "fill 0.4s" }} />;
        })}
      </svg>

      <div style={{ position: "relative", zIndex: 10, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
        <div style={{
          width: 120, height: 120, borderRadius: "50%",
          background: "radial-gradient(circle, #050505 60%, #00d4ff22 100%)",
          border: `2px solid ${active ? "#ef444466" : "#00d4ff44"}`,
          display: "flex", flexDirection: "column",
          alignItems: "center", justifyContent: "center", gap: 4,
          backdropFilter: "blur(10px)", transition: "border-color 0.4s",
        }}>
          <Shield size={28} color={active ? "#ef4444" : "#00d4ff"} style={{ filter: `drop-shadow(0 0 8px ${active ? "#ef4444" : "#00d4ff"})`, transition: "all 0.3s" }} />
          {active ? (
            <>
              <div style={{ color: "#ef4444", fontSize: 9, fontFamily: "monospace", fontWeight: "bold", letterSpacing: 1 }}>ANALYZING</div>
              <div style={{ color: "#00d4ff", fontSize: 8, fontFamily: "monospace" }}>INCIDENT ACTIVE</div>
            </>
          ) : (
            <>
              <div style={{ color: "#00ff88", fontSize: 9, fontFamily: "monospace", fontWeight: "bold", letterSpacing: 1 }}>KESTRION</div>
              <div style={{ color: "#00d4ff", fontSize: 8, fontFamily: "monospace" }}>STANDBY</div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function AgentMessage({ agent, content, type }) {
  const agentInfo = AGENTS.find(a => a.key === agent) || { label: agent, color: "#9ca3af", short: "??", Icon: Activity };
  const isRedTeam = agent === "redteam";
  const isRebuttal = type === "rebuttal";
  const borderColor = isRedTeam ? "#ef4444" : isRebuttal ? "#22c55e" : agentInfo.color;
  const AgentIcon = agentInfo.Icon;

  return (
    <div style={{
      marginBottom: 12,
      border: `1px solid ${borderColor}33`,
      borderLeft: `3px solid ${borderColor}`,
      borderRadius: 8,
      padding: "10px 12px",
      background: isRedTeam ? "rgba(239,68,68,0.05)" : isRebuttal ? "rgba(34,197,94,0.05)" : "rgba(0,212,255,0.03)",
      backdropFilter: "blur(8px)",
      animation: "fadeInUp 0.4s ease",
      boxShadow: `0 0 14px ${borderColor}18`,
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
        <div style={{
          width: 24, height: 24, borderRadius: 6,
          background: `${borderColor}22`,
          border: `1px solid ${borderColor}44`,
          display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0
        }}>
          {isRedTeam ? <Swords size={12} color="#ef4444" /> : isRebuttal ? <Shield size={12} color="#22c55e" /> : <AgentIcon size={12} color={agentInfo.color} />}
        </div>
        <span style={{ color: borderColor, fontSize: 11, fontFamily: "monospace", fontWeight: "bold" }}>
          {agentInfo.label.toUpperCase()}
        </span>
        {isRedTeam && (
          <span style={{ fontSize: 9, color: "#ef4444", border: "1px solid #ef444466", padding: "1px 6px", borderRadius: 3, fontFamily: "monospace", marginLeft: "auto" }}>
            CHALLENGING
          </span>
        )}
        {isRebuttal && (
          <span style={{ fontSize: 9, color: "#22c55e", border: "1px solid #22c55e66", padding: "1px 6px", borderRadius: 3, fontFamily: "monospace", marginLeft: "auto" }}>
            DEFENDING
          </span>
        )}
      </div>
      <div style={{ color: "#9ca3af", fontSize: 11, fontFamily: "monospace", lineHeight: 1.5, whiteSpace: "pre-wrap", maxHeight: 120, overflow: "hidden" }}>
        {content?.slice(0, 300)}{content?.length > 300 ? "..." : ""}
      </div>
    </div>
  );
}

function RiskMeter({ score, severity }) {
  const color = score >= 80 ? "#ef4444" : score >= 60 ? "#f97316" : score >= 40 ? "#fbbf24" : "#22c55e";
  const circumference = 2 * Math.PI * 54;
  const offset = circumference - (score / 100) * circumference;

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
      <div style={{ position: "relative", width: 140, height: 140 }}>
        <svg width="140" height="140" viewBox="0 0 140 140">
          <circle cx="70" cy="70" r="54" fill="none" stroke="#161616" strokeWidth="10" />
          <circle
            cx="70" cy="70" r="54" fill="none"
            stroke={color} strokeWidth="10"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            transform="rotate(-90 70 70)"
            style={{ transition: "stroke-dashoffset 1s ease, stroke 0.5s ease", filter: `drop-shadow(0 0 8px ${color})` }}
          />
        </svg>
        <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
          <div style={{ color, fontSize: 28, fontWeight: "bold", fontFamily: "monospace", lineHeight: 1, textShadow: `0 0 12px ${color}88` }}>{score}</div>
          <div style={{ color: "#4b5563", fontSize: 10, fontFamily: "monospace" }}>/100</div>
        </div>
      </div>
      {severity && (
        <div style={{
          marginTop: 8, padding: "4px 16px", borderRadius: 4,
          background: `${color}18`, border: `1px solid ${color}`,
          color, fontSize: 12, fontFamily: "monospace", fontWeight: "bold",
          letterSpacing: 2, boxShadow: `0 0 12px ${color}33`
        }}>
          {severity}
        </div>
      )}
    </div>
  );
}

function GlassPanel({ children, style = {}, glowColor = "#00d4ff22", redBorder = false }) {
  return (
    <div className={redBorder ? "red-border-anim" : ""} style={{
      position: "relative",
      background: "rgba(8,8,10,0.82)",
      backdropFilter: "blur(16px)",
      WebkitBackdropFilter: "blur(16px)",
      border: `1px solid ${glowColor}`,
      borderRadius: 10,
      overflow: "hidden",
      ...style
    }}>
      {children}
    </div>
  );
}

export default function CommandCenter() {
  const [incident, setIncident] = useState({ text: "", email: "", domains: "" });
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [messages, setMessages] = useState([]);
  const [riskScore, setRiskScore] = useState(0);
  const [severity, setSeverity] = useState(null);
  const [status, setStatus] = useState("STANDBY");
  const [approved, setApproved] = useState(false);
  const feedRef = useRef(null);

  useEffect(() => {
    if (feedRef.current) feedRef.current.scrollTop = feedRef.current.scrollHeight;
  }, [messages]);

  const parseRiskScore = (text) => {
    const match = text?.match(/FINAL_RISK_SCORE:\s*(\d+)/i) || text?.match(/RISK_SCORE:\s*(\d+)/i);
    return match ? parseInt(match[1]) : 0;
  };

  const parseSeverity = (text) => {
    const match = text?.match(/FINAL_SEVERITY:\s*(\w+)/i) || text?.match(/SEVERITY:\s*(\w+)/i);
    return match ? match[1] : null;
  };

  const addMessages = (result) => {
    const msgs = [];
    if (result.intake) msgs.push({ agent: "intake", content: result.intake, type: "analysis" });
    if (result.threat) msgs.push({ agent: "threat", content: result.threat, type: "analysis" });
    if (result.evidence) msgs.push({ agent: "evidence", content: result.evidence, type: "analysis" });
    if (result.risk) msgs.push({ agent: "risk", content: result.risk, type: "analysis" });
    if (result.redteam_challenge) msgs.push({ agent: "redteam", content: result.redteam_challenge, type: "challenge" });
    if (result.risk_rebuttal) msgs.push({ agent: "risk", content: result.risk_rebuttal, type: "rebuttal" });
    if (result.response) msgs.push({ agent: "response", content: result.response, type: "analysis" });

    msgs.forEach((msg, i) => {
      setTimeout(() => {
        setMessages(prev => [...prev, msg]);
        if (msg.agent === "risk" && msg.type === "rebuttal") {
          const score = parseRiskScore(result.risk_rebuttal);
          const sev = parseSeverity(result.risk_rebuttal);
          if (score) setRiskScore(score);
          if (sev) setSeverity(sev);
        } else if (msg.agent === "risk" && msg.type === "analysis") {
          const score = parseRiskScore(result.risk);
          if (score) setRiskScore(score);
        }
      }, i * 800);
    });
  };

  const handleSubmit = async () => {
    if (!incident.text || !incident.email) return;
    setLoading(true);
    setMessages([]);
    setRiskScore(0);
    setSeverity(null);
    setResult(null);
    setApproved(false);
    setStatus("ANALYZING");
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/investigate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          incident_text: incident.text,
          user_email: incident.email,
          domains: incident.domains.split(",").map(d => d.trim()).filter(Boolean),
          incident_id: Math.random().toString(36).slice(2, 6).toUpperCase()
        })
      });
      const data = await res.json();
      setResult(data);
      addMessages(data);
      setStatus("AWAITING_APPROVAL");
    } catch (err) {
      setStatus("ERROR");
      setMessages([{ agent: "intake", content: "Backend connection failed. Make sure FastAPI is running on port 8000.", type: "analysis" }]);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async () => {
    if (!result) return;
    setApproved(true);
    setStatus("APPROVED");
    await fetch(`${process.env.NEXT_PUBLIC_API_URL}/approve`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ incident_id: result.incident_id, approved: true, approver: "Security Team" })
    }).catch(() => {});
  };

  const statusColor = {
    STANDBY: "#9ca3af", ANALYZING: "#fbbf24",
    AWAITING_APPROVAL: "#f97316", APPROVED: "#22c55e", ERROR: "#ef4444"
  }[status] || "#9ca3af";

  const inputStyle = {
    width: "100%", background: "rgba(0,0,0,0.6)",
    border: "1px solid #1a1a1a", borderRadius: 6, padding: "9px 10px",
    color: "#d1d5db", fontSize: 13, fontFamily: "monospace", outline: "none",
    transition: "border-color 0.2s",
  };

  return (
    <div style={{
      background: "#000000",
      backgroundImage: "radial-gradient(ellipse 80% 50% at 50% -10%, rgba(0,212,255,0.08), transparent), radial-gradient(ellipse 60% 50% at 100% 100%, rgba(239,68,68,0.06), transparent)",
      minHeight: "100vh",
      fontFamily: "'JetBrains Mono', 'Courier New', monospace",
      color: "#f9fafb"
    }}>
      <style>{`
        * { box-sizing: border-box; }
        @keyframes spin { from{transform:rotate(0deg)}to{transform:rotate(360deg)} }
        @keyframes spinReverse { from{transform:rotate(360deg)}to{transform:rotate(0deg)} }
        @keyframes pulseGlow { 0%,100%{opacity:0.5}50%{opacity:1} }
        @keyframes fadeInUp { from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)} }
        @keyframes blink { 0%,100%{opacity:1}50%{opacity:0} }
        @keyframes borderPulse {
          0%,100%{box-shadow:0 0 8px #00d4ff22,inset 0 0 8px #00d4ff08}
          50%{box-shadow:0 0 20px #00d4ff55,inset 0 0 12px #00d4ff14}
        }
        /* Sweeping red line border animation */
        .red-border-anim::before {
          content: "";
          position: absolute;
          inset: -1px;
          border-radius: 10px;
          padding: 1px;
          background: conic-gradient(from var(--angle, 0deg),
            transparent 0deg, transparent 60deg,
            #ef4444 90deg, #ff6b6b 120deg, #ef4444 150deg,
            transparent 180deg, transparent 360deg);
          -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
          -webkit-mask-composite: xor;
          mask-composite: exclude;
          animation: rotateBorder 3s linear infinite;
          pointer-events: none;
          z-index: 1;
        }
        @property --angle {
          syntax: "<angle>";
          initial-value: 0deg;
          inherits: false;
        }
        @keyframes rotateBorder {
          from { --angle: 0deg; }
          to { --angle: 360deg; }
        }
        /* Fallback red scan line for browsers without @property */
        .red-scan::after {
          content: "";
          position: absolute;
          left: 0; right: 0; top: 0;
          height: 2px;
          background: linear-gradient(90deg, transparent, #ef4444, #ff8888, #ef4444, transparent);
          box-shadow: 0 0 12px #ef4444;
          animation: scanDown 3s ease-in-out infinite;
          pointer-events: none;
          z-index: 2;
        }
        @keyframes scanDown {
          0% { top: 0; opacity: 0; }
          10% { opacity: 1; }
          90% { opacity: 1; }
          100% { top: 100%; opacity: 0; }
        }
        textarea:focus, input:focus { border-color: #00d4ff66 !important; box-shadow: 0 0 8px #00d4ff33; }
        ::-webkit-scrollbar { width: 6px; }
        ::-webkit-scrollbar-track { background: #0a0a0a; }
        ::-webkit-scrollbar-thumb { background: #00d4ff33; border-radius: 3px; }
        ::-webkit-scrollbar-thumb:hover { background: #00d4ff66; }

        /* ===== Responsive layout ===== */
        .main-grid {
          display: grid;
          grid-template-columns: 300px 1fr 260px;
          gap: 14px;
          padding: 14px;
        }
        .navbar { padding: 12px 24px; }
        .navbar-sub { display: inline; }
        .col-center { order: 0; }
        .col-left { order: 0; }
        .col-right { order: 0; }

        /* Tablet: two columns, right rail drops under */
        @media (max-width: 1024px) {
          .main-grid {
            grid-template-columns: 280px 1fr;
          }
          .col-right {
            grid-column: 1 / -1;
            flex-direction: row !important;
            flex-wrap: wrap;
          }
          .col-right > * { flex: 1 1 240px; }
        }

        /* Mobile: single column, logical stacking order */
        @media (max-width: 768px) {
          .navbar { padding: 10px 16px !important; flex-wrap: wrap; gap: 8px; }
          .navbar-sub { display: none !important; }
          .main-grid {
            grid-template-columns: 1fr !important;
            gap: 12px;
            padding: 12px;
          }
          .col-left, .col-center, .col-right { grid-column: auto !important; }
          /* Order: gear+input first, feed next, side panels last */
          .col-center { order: 1; }
          .col-left { order: 2; }
          .col-right {
            order: 3;
            flex-direction: column !important;
          }
          .col-right > * { flex: none; }
          .gear-wrap { padding: 0 0 4px !important; }
          .gear-ring { width: 220px !important; height: 220px !important; }
          .feed-scroll { max-height: 340px !important; }
        }

        @media (max-width: 400px) {
          .gear-ring { width: 180px !important; height: 180px !important; }
        }
      `}</style>

      {/* NAVBAR */}
      <div className="navbar" style={{
        background: "rgba(0,0,0,0.92)", backdropFilter: "blur(20px)",
        borderBottom: "1px solid #00d4ff22",
        display: "flex", alignItems: "center", justifyContent: "space-between",
        boxShadow: "0 4px 24px rgba(0,212,255,0.08)"
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <Shield size={20} color="#00d4ff" style={{ filter: "drop-shadow(0 0 8px #00d4ffaa)" }} />
          <span style={{ fontSize: 18, fontWeight: "bold", color: "#00d4ff", letterSpacing: 3, textShadow: "0 0 16px #00d4ff88" }}>KESTRION</span>
          <span className="navbar-sub" style={{ fontSize: 10, color: "#374151", letterSpacing: 2, marginLeft: 4 }}>COMMAND CENTER</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <Radio size={10} color={statusColor} style={{ filter: `drop-shadow(0 0 4px ${statusColor})`, animation: "pulseGlow 1.5s infinite" }} />
            <span style={{ fontSize: 11, color: statusColor, letterSpacing: 2 }}>{status}</span>
          </div>
          {result && <span style={{ fontSize: 10, color: "#4b5563", fontFamily: "monospace" }}>INCIDENT #{result.incident_id}</span>}
        </div>
      </div>

      {/* MAIN GRID */}
      <div className="main-grid">

        {/* LEFT */}
        <div className="col-left" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <GlassPanel glowColor="#00d4ff22" style={{ padding: 16, animation: "borderPulse 4s ease infinite" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11, color: "#00d4ff", letterSpacing: 2, marginBottom: 14, fontWeight: "bold" }}>
              <Zap size={12} color="#00d4ff" /> SUBMIT INCIDENT
            </div>

            <div style={{ marginBottom: 10 }}>
              <div style={{ fontSize: 10, color: "#4b5563", marginBottom: 4, letterSpacing: 1 }}>INCIDENT DESCRIPTION</div>
              <textarea
                value={incident.text}
                onChange={e => setIncident(p => ({ ...p, text: e.target.value }))}
                placeholder="Paste email content, login alert, or incident details..."
                style={{ ...inputStyle, height: 130, resize: "vertical" }}
              />
            </div>

            <div style={{ marginBottom: 10 }}>
              <div style={{ fontSize: 10, color: "#4b5563", marginBottom: 4, letterSpacing: 1 }}>TARGET USER EMAIL</div>
              <input value={incident.email} onChange={e => setIncident(p => ({ ...p, email: e.target.value }))} placeholder="jane.doe@company.com" style={inputStyle} />
            </div>

            <div style={{ marginBottom: 14 }}>
              <div style={{ fontSize: 10, color: "#4b5563", marginBottom: 4, letterSpacing: 1 }}>SUSPICIOUS DOMAINS</div>
              <input value={incident.domains} onChange={e => setIncident(p => ({ ...p, domains: e.target.value }))} placeholder="malicious.com, phish-site.net" style={inputStyle} />
            </div>

            <button onClick={handleSubmit} disabled={loading} style={{
              width: "100%", padding: "11px 0",
              background: loading ? "rgba(20,20,20,0.5)" : "rgba(0,212,255,0.1)",
              backdropFilter: "blur(8px)",
              border: `1px solid ${loading ? "#1a1a1a" : "#00d4ff"}`,
              borderRadius: 6, color: loading ? "#6b7280" : "#00d4ff",
              fontSize: 12, fontFamily: "monospace", fontWeight: "bold",
              cursor: loading ? "not-allowed" : "pointer", letterSpacing: 2,
              boxShadow: loading ? "none" : "0 0 16px #00d4ff33",
              display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
              transition: "all 0.2s"
            }}>
              {loading ? <><Radio size={12} style={{ animation: "pulseGlow 1s infinite" }} /> ANALYZING...</> : <><ChevronRight size={14} /> LAUNCH INVESTIGATION</>}
            </button>

            <button onClick={() => setIncident({
              text: "Email received by jane.doe@company.com from: it-support@compny-helpdesk.com\nSubject: URGENT: Your account will be suspended in 24 hours\nBody: Click here to verify: http://compny-secure-login.net/verify\n\nFollow-up alert: Login detected from Lagos, Nigeria at 09:12 UTC\nUser usual location: Karachi, Pakistan\nTime since email received: 10 minutes",
              email: "jane.doe@company.com",
              domains: "compny-helpdesk.com, compny-secure-login.net"
            })} style={{
              width: "100%", padding: "8px 0", marginTop: 8,
              background: "transparent", border: "1px solid #1a1a1a",
              borderRadius: 6, color: "#4b5563", fontSize: 10,
              fontFamily: "monospace", cursor: "pointer", letterSpacing: 1,
              transition: "all 0.2s"
            }}>
              LOAD DEMO INCIDENT
            </button>
          </GlassPanel>

          {/* Agent status */}
          <GlassPanel glowColor="#00d4ff18" style={{ padding: 14 }}>
            <div style={{ fontSize: 11, color: "#00d4ff", letterSpacing: 2, marginBottom: 10, fontWeight: "bold", display: "flex", alignItems: "center", gap: 6 }}>
              <Activity size={12} color="#00d4ff" /> AGENT STATUS
            </div>
            {AGENTS.map(agent => {
              const active = messages.some(m => m.agent === agent.key);
              const AgentIcon = agent.Icon;
              return (
                <div key={agent.key} style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
                  <AgentIcon size={12} color={active ? agent.color : "#262626"} style={{ transition: "all 0.3s", filter: active ? `drop-shadow(0 0 4px ${agent.color})` : "none" }} />
                  <span style={{ fontSize: 10, color: active ? agent.color : "#404040", fontFamily: "monospace", transition: "color 0.3s" }}>
                    {agent.label.toUpperCase()}
                  </span>
                  {active && (
                    <span style={{ marginLeft: "auto", fontSize: 9, color: agent.color }}>
                      <CheckCircle size={10} color={agent.color} />
                    </span>
                  )}
                </div>
              );
            })}
          </GlassPanel>

          {/* TECH STACK */}
          <GlassPanel glowColor="#00d4ff18" style={{ padding: 14 }}>
            <div style={{ fontSize: 11, color: "#00d4ff", letterSpacing: 2, marginBottom: 12, fontWeight: "bold", display: "flex", alignItems: "center", gap: 6 }}>
              <Layers size={12} color="#00d4ff" /> TECH STACK
            </div>
            {TECH_STACK.map(tech => {
              const TechIcon = tech.Icon;
              return (
                <div key={tech.name} style={{
                  display: "flex", alignItems: "flex-start", gap: 10, marginBottom: 10,
                  padding: "8px 10px", borderRadius: 6,
                  background: `${tech.color}0a`,
                  border: `1px solid ${tech.color}22`,
                  transition: "all 0.2s"
                }}>
                  <div style={{
                    width: 26, height: 26, borderRadius: 6, flexShrink: 0,
                    background: `${tech.color}18`, border: `1px solid ${tech.color}44`,
                    display: "flex", alignItems: "center", justifyContent: "center"
                  }}>
                    <TechIcon size={13} color={tech.color} style={{ filter: `drop-shadow(0 0 4px ${tech.color}88)` }} />
                  </div>
                  <div>
                    <div style={{ fontSize: 11, color: tech.color, fontFamily: "monospace", fontWeight: "bold", letterSpacing: 0.5 }}>{tech.name}</div>
                    <div style={{ fontSize: 9, color: "#6b7280", fontFamily: "monospace", lineHeight: 1.4, marginTop: 2 }}>{tech.desc}</div>
                  </div>
                </div>
              );
            })}
          </GlassPanel>
        </div>

        {/* CENTER */}
        <div className="col-center" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <div className="gear-wrap" style={{ display: "flex", justifyContent: "center", alignItems: "center", padding: "8px 0" }}>
            <GearRing active={loading} />
          </div>

          <GlassPanel
            glowColor={loading ? "#ef444433" : "#00d4ff18"}
            redBorder={loading}
            style={{ minHeight: 360, padding: 14, display: "flex", flexDirection: "column" }}
          >
            <div className={loading ? "red-scan" : ""} style={{ position: "absolute", inset: 0, pointerEvents: "none", borderRadius: 10 }} />
            <div style={{ fontSize: 11, color: loading ? "#ef4444" : "#00d4ff", letterSpacing: 2, marginBottom: 10, fontWeight: "bold", display: "flex", justifyContent: "space-between", alignItems: "center", transition: "color 0.3s" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <Radio size={10} color="#ef4444" style={{ animation: "pulseGlow 1s infinite" }} />
                LIVE AGENT FEED
              </div>
              <span style={{ color: "#404040", fontSize: 10 }}>{messages.length} EVENTS</span>
            </div>
            <div ref={feedRef} className="feed-scroll" style={{ flex: 1, maxHeight: 420, overflowY: "auto", paddingRight: 4 }}>
              {messages.length === 0 ? (
                <div style={{ color: "#404040", fontSize: 11, textAlign: "center", marginTop: 24 }}>
                  {loading
                    ? <span style={{ color: "#fbbf24", animation: "blink 1s infinite" }}>Agents investigating...</span>
                    : "Submit an incident to begin investigation"}
                </div>
              ) : (
                messages.map((msg, i) => <AgentMessage key={i} agent={msg.agent} content={msg.content} type={msg.type} />)
              )}
            </div>
          </GlassPanel>

          {/* Approval */}
          {status === "AWAITING_APPROVAL" && !approved && (
            <GlassPanel glowColor="#f9741644" style={{ padding: 14, animation: "fadeInUp 0.4s ease" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11, color: "#f97316", letterSpacing: 2, marginBottom: 8, fontWeight: "bold" }}>
                <AlertTriangle size={12} color="#f97316" /> AWAITING HUMAN APPROVAL
              </div>
              <div style={{ fontSize: 10, color: "#6b7280", marginBottom: 10 }}>Review the agent findings and approve containment actions.</div>
              <div style={{ display: "flex", gap: 10 }}>
                <button onClick={handleApprove} style={{
                  flex: 1, padding: "11px 0",
                  background: "rgba(34,197,94,0.1)", backdropFilter: "blur(8px)",
                  border: "1px solid #22c55e", borderRadius: 6,
                  color: "#22c55e", fontSize: 12, fontFamily: "monospace",
                  fontWeight: "bold", cursor: "pointer", letterSpacing: 2,
                  display: "flex", alignItems: "center", justifyContent: "center", gap: 6,
                  boxShadow: "0 0 12px #22c55e33"
                }}>
                  <CheckCircle size={14} /> APPROVE
                </button>
                <button style={{
                  flex: 1, padding: "11px 0",
                  background: "rgba(239,68,68,0.1)", backdropFilter: "blur(8px)",
                  border: "1px solid #ef4444", borderRadius: 6,
                  color: "#ef4444", fontSize: 12, fontFamily: "monospace",
                  fontWeight: "bold", cursor: "pointer", letterSpacing: 2,
                  display: "flex", alignItems: "center", justifyContent: "center", gap: 6,
                  boxShadow: "0 0 12px #ef444433"
                }}>
                  <XCircle size={14} /> REJECT
                </button>
              </div>
            </GlassPanel>
          )}

          {approved && (
            <GlassPanel glowColor="#22c55e44" style={{ padding: 12, textAlign: "center", animation: "fadeInUp 0.4s ease" }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8, color: "#22c55e", fontSize: 12, fontFamily: "monospace", fontWeight: "bold", letterSpacing: 2 }}>
                <CheckCircle size={16} color="#22c55e" /> ACTIONS AUTHORIZED — INCIDENT RESOLVED
              </div>
            </GlassPanel>
          )}
        </div>

        {/* RIGHT */}
        <div className="col-right" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <GlassPanel glowColor="#00d4ff18" style={{ padding: 16, display: "flex", flexDirection: "column", alignItems: "center" }}>
            <div style={{ fontSize: 11, color: "#00d4ff", letterSpacing: 2, marginBottom: 12, fontWeight: "bold", alignSelf: "flex-start", display: "flex", alignItems: "center", gap: 6 }}>
              <Activity size={12} color="#00d4ff" /> RISK SCORE
            </div>
            <RiskMeter score={riskScore} severity={severity} />
          </GlassPanel>

          {result?.risk_rebuttal?.includes("COMPLIANCE_FLAG") && (
            <GlassPanel glowColor="#fbbf2444" style={{ padding: 14, animation: "fadeInUp 0.4s ease" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11, color: "#fbbf24", letterSpacing: 2, marginBottom: 6, fontWeight: "bold" }}>
                <AlertTriangle size={12} color="#fbbf24" /> COMPLIANCE FLAG
              </div>
              <div style={{ fontSize: 10, color: "#6b7280" }}>Regulatory reporting obligation detected. Legal review required.</div>
            </GlassPanel>
          )}

          {result?.room_id && (
            <GlassPanel glowColor="#3b82f633" style={{ padding: 14 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11, color: "#3b82f6", letterSpacing: 2, marginBottom: 6, fontWeight: "bold" }}>
                <Link size={12} color="#3b82f6" /> BAND ROOM
              </div>
              <div style={{ fontSize: 9, color: "#4b5563", wordBreak: "break-all", fontFamily: "monospace" }}>{result.room_id}</div>
              <a href="https://app.band.ai/chat/3e4395ae-175e-4c6e-b45e-02fe5ea1de91" target="_blank" rel="noreferrer" style={{ display: "flex", alignItems: "center", gap: 4, marginTop: 8, fontSize: 10, color: "#3b82f6", textDecoration: "none" }}>
                <ChevronRight size={10} /> Open in Band
              </a>
            </GlassPanel>
          )}

          {messages.length > 0 && (
            <GlassPanel glowColor="#00d4ff18" style={{ padding: 14 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11, color: "#00d4ff", letterSpacing: 2, marginBottom: 10, fontWeight: "bold" }}>
                <Clock size={12} color="#00d4ff" /> TIMELINE
              </div>
              <div style={{ position: "relative" }}>
                <div style={{ position: "absolute", left: 10, top: 0, bottom: 0, width: 1, background: "#1a1a1a" }} />
                {messages.map((msg, i) => {
                  const agentInfo = AGENTS.find(a => a.key === msg.agent);
                  return (
                    <div key={i} style={{ display: "flex", alignItems: "flex-start", gap: 10, marginBottom: 10, paddingLeft: 24, position: "relative" }}>
                      <div style={{ position: "absolute", left: 6, width: 9, height: 9, borderRadius: "50%", background: agentInfo?.color || "#6b7280", boxShadow: `0 0 6px ${agentInfo?.color || "#6b7280"}` }} />
                      <div>
                        <div style={{ fontSize: 9, color: agentInfo?.color || "#6b7280", fontFamily: "monospace", fontWeight: "bold" }}>{agentInfo?.label?.toUpperCase()}</div>
                        <div style={{ fontSize: 9, color: "#404040" }}>
                          {msg.type === "challenge" ? "Red Team challenge" : msg.type === "rebuttal" ? "Risk defended" : "Analysis posted"}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </GlassPanel>
          )}
        </div>
      </div>
    </div>
  );
}