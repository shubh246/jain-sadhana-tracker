import { useState, useEffect, useCallback, useRef } from "react";

// --- Auth ---
const USERS_KEY = "jain_users";
const SESSION_KEY = "jain_session";

function getUsers() {
  try { return JSON.parse(localStorage.getItem(USERS_KEY) || "[]"); }
  catch { return []; }
}
function saveUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}
function getCurrentUser() {
  return localStorage.getItem(SESSION_KEY) || null;
}
function persistCurrentUser(username) {
  if (username) localStorage.setItem(SESSION_KEY, username);
  else localStorage.removeItem(SESSION_KEY);
}

// --- User-scoped Storage ---
function loadJSON(username, key, fallback) {
  try {
    const v = localStorage.getItem(`jain_${username}_${key}`);
    return v ? JSON.parse(v) : fallback;
  } catch { return fallback; }
}
function saveJSON(username, key, value) {
  localStorage.setItem(`jain_${username}_${key}`, JSON.stringify(value));
}

// --- Defaults ---
const PRACTICE = { id: "writing", name: "Navkar Mantra Writing", icon: "✍️", target: 12, unit: "times", color: "#C77B30" };

const DEFAULT_MILESTONES = [
  { days: 7, gift: "🪷 Lotus Badge", message: "Jai Jinendra! 7 days of devotion!" },
  { days: 21, gift: "📿 Silver Mala", message: "21 days! Your dedication shines!" },
  { days: 40, gift: "🏵️ Golden Chakra", message: "40 days of unbroken sadhana!" },
  { days: 66, gift: "💎 Diamond Padma", message: "66 days! True spiritual warrior!" },
  { days: 108, gift: "👑 Siddha Crown", message: "108 days! You've achieved Siddha status!" },
];

const JAIN_QUOTES = [
  { text: "Parasparopagraho Jivanam", meaning: "Souls exist to serve one another" },
  { text: "Ahimsa Paramo Dharma", meaning: "Non-violence is the supreme religion" },
  { text: "Live and let live", meaning: "The essence of Jain philosophy" },
  { text: "Kshama Veerasya Bhushanam", meaning: "Forgiveness is the ornament of the brave" },
  { text: "Uttam Kshama, Uttam Mardava", meaning: "Supreme forgiveness, supreme humility" },
];

// --- Utility ---
const today = () => new Date().toISOString().split("T")[0];
const formatDate = (d) => new Date(d + "T00:00:00").toLocaleDateString("en-IN", { day: "numeric", month: "short" });

const SHARED_STYLES = `
  @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;600;700&family=Nunito:wght@400;600;700&display=swap');
  @keyframes fadeIn { from { opacity: 0 } to { opacity: 1 } }
  @keyframes popIn { from { transform: scale(0.7); opacity: 0 } to { transform: scale(1); opacity: 1 } }
  @keyframes pulse { 0%,100% { transform: scale(1) } 50% { transform: scale(1.15) } }
  @keyframes float { 0%,100% { transform: translateY(0) } 50% { transform: translateY(-6px) } }
  @keyframes shimmer { 0% { background-position: -200% 0 } 100% { background-position: 200% 0 } }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { background: #0D0A06; }
  ::-webkit-scrollbar { width: 4px; }
  ::-webkit-scrollbar-thumb { background: rgba(199,123,48,0.3); border-radius: 4px; }
  input::placeholder { color: #6B5D4D; }
`;

// --- Login Screen ---
function LoginScreen({ onLogin }) {
  const [mode, setMode] = useState("login");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const inputStyle = {
    width: "100%", padding: "12px 16px", borderRadius: 10,
    background: "#1A0F05", color: "#E8D5B5", border: "1px solid rgba(199,123,48,0.3)",
    fontSize: 15, outline: "none", marginBottom: 12, fontFamily: "'Nunito', sans-serif",
  };

  const handle = () => {
    setError("");
    const u = username.trim().toLowerCase();
    const p = password;
    if (!u || !p) { setError("Please enter username and password."); return; }

    const users = getUsers();
    if (mode === "register") {
      if (users.find(x => x.username === u)) { setError("Username already taken."); return; }
      const updated = [...users, { username: u, password: p }];
      saveUsers(updated);
      persistCurrentUser(u);
      onLogin(u);
    } else {
      const user = users.find(x => x.username === u && x.password === p);
      if (!user) { setError("Invalid username or password."); return; }
      persistCurrentUser(u);
      onLogin(u);
    }
  };

  return (
    <div style={{
      minHeight: "100vh",
      background: "linear-gradient(170deg, #0D0A06 0%, #1A0F05 40%, #0D0A06 100%)",
      display: "flex", alignItems: "center", justifyContent: "center",
      padding: 20, fontFamily: "'Nunito', sans-serif",
    }}>
      <style>{SHARED_STYLES}</style>
      <div style={{
        position: "fixed", top: -80, right: -80, width: 280, height: 280, borderRadius: "50%",
        background: "radial-gradient(circle, rgba(199,123,48,0.06) 0%, transparent 70%)", pointerEvents: "none",
      }} />
      <div style={{
        width: "100%", maxWidth: 380,
        background: "linear-gradient(160deg, #2A1A0A 0%, #1A0F05 100%)",
        border: "1px solid rgba(199,123,48,0.2)", borderRadius: 20, padding: "40px 32px",
        boxShadow: "0 0 80px rgba(199,123,48,0.12)",
      }}>
        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <div style={{ fontSize: 40, marginBottom: 12 }}>☸</div>
          <div style={{ fontSize: 11, letterSpacing: 5, color: "#8B7355", textTransform: "uppercase", marginBottom: 8 }}>
            Jain Sadhana
          </div>
          <h1 style={{
            fontFamily: "'Playfair Display', serif", fontSize: 28, margin: "0 0 8px",
            background: "linear-gradient(135deg, #C77B30, #FFD700, #C77B30)",
            backgroundSize: "200% 100%", animation: "shimmer 4s linear infinite",
            WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
          }}>Streak Tracker</h1>
          <p style={{ color: "#8B7355", fontSize: 13 }}>
            {mode === "login" ? "Sign in to continue your sadhana" : "Begin your sadhana journey"}
          </p>
        </div>

        <input
          placeholder="Username"
          value={username}
          onChange={e => setUsername(e.target.value)}
          onKeyDown={e => e.key === "Enter" && handle()}
          style={inputStyle}
          autoComplete="username"
        />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={e => setPassword(e.target.value)}
          onKeyDown={e => e.key === "Enter" && handle()}
          style={inputStyle}
          autoComplete={mode === "login" ? "current-password" : "new-password"}
        />

        {error && (
          <div style={{ color: "#E57373", fontSize: 13, marginBottom: 12, textAlign: "center" }}>{error}</div>
        )}

        <button onClick={handle} style={{
          width: "100%", padding: "13px", borderRadius: 10,
          background: "linear-gradient(135deg, #C77B30, #8B5E3C)", color: "#FFF",
          border: "none", fontSize: 15, cursor: "pointer", fontWeight: 700, letterSpacing: 0.5,
          fontFamily: "'Nunito', sans-serif",
        }}>
          {mode === "login" ? "Sign In 🙏" : "Create Account 🙏"}
        </button>

        <div style={{ textAlign: "center", marginTop: 20 }}>
          <span style={{ color: "#8B7355", fontSize: 13 }}>
            {mode === "login" ? "New here? " : "Already have an account? "}
          </span>
          <button
            onClick={() => { setMode(mode === "login" ? "register" : "login"); setError(""); }}
            style={{ background: "none", border: "none", color: "#C77B30", fontSize: 13, cursor: "pointer", fontWeight: 700 }}
          >
            {mode === "login" ? "Create Account" : "Sign In"}
          </button>
        </div>
      </div>
    </div>
  );
}

// --- Sub Components ---

function StreakFire({ count }) {
  const size = Math.min(count, 30);
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
      <span style={{ fontSize: 14 + size * 0.5, filter: `brightness(${1 + count * 0.01})` }}>🔥</span>
      <span style={{
        fontFamily: "'Playfair Display', serif",
        fontSize: 22, fontWeight: 700,
        background: "linear-gradient(135deg, #FF6B00, #FFD700)",
        WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
      }}>{count}</span>
    </div>
  );
}

function CalendarHeatmap({ logs }) {
  const cells = [];
  const now = new Date();
  for (let i = 34; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    const key = d.toISOString().split("T")[0];
    const done = logs[key]?.[PRACTICE.id]?.done;
    cells.push(
      <div key={key} title={`${formatDate(key)}${done ? " ✓" : ""}`} style={{
        width: 14, height: 14, borderRadius: 3,
        background: done ? "linear-gradient(135deg, #C77B30, #FFD700)" : "rgba(255,255,255,0.06)",
        border: key === today() ? "2px solid #FFD700" : "1px solid rgba(255,255,255,0.05)",
        transition: "all 0.2s", cursor: "default",
      }} />
    );
  }
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 3, marginTop: 8 }}>
      {cells}
    </div>
  );
}

function MilestoneBar({ streak, milestones }) {
  const next = milestones.find(m => m.days > streak) || milestones[milestones.length - 1];
  const prev = milestones.filter(m => m.days <= streak).pop();
  const from = prev ? prev.days : 0;
  const to = next ? next.days : streak;
  const pct = to > from ? Math.min(((streak - from) / (to - from)) * 100, 100) : 100;
  return (
    <div style={{ margin: "8px 0" }}>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: "#BFA27A", marginBottom: 4 }}>
        <span>{prev ? prev.gift : "Start"}</span>
        <span>{next && next.days > streak ? `${next.gift} in ${next.days - streak}d` : "🎉 All earned!"}</span>
      </div>
      <div style={{ height: 6, background: "rgba(255,255,255,0.08)", borderRadius: 3, overflow: "hidden" }}>
        <div style={{
          height: "100%", width: `${pct}%`, borderRadius: 3,
          background: "linear-gradient(90deg, #8B5E3C, #FFD700)",
          transition: "width 0.6s ease",
        }} />
      </div>
    </div>
  );
}

function GiftPopup({ milestone, onClose }) {
  if (!milestone) return null;
  return (
    <div style={{
      position: "fixed", inset: 0, background: "rgba(0,0,0,0.75)", zIndex: 1000,
      display: "flex", alignItems: "center", justifyContent: "center",
      animation: "fadeIn 0.3s ease",
    }} onClick={onClose}>
      <div onClick={e => e.stopPropagation()} style={{
        background: "linear-gradient(160deg, #2A1A0A 0%, #1A0F05 100%)",
        border: "2px solid #C77B30", borderRadius: 20, padding: "40px 32px",
        textAlign: "center", maxWidth: 360, width: "90%",
        boxShadow: "0 0 80px rgba(199,123,48,0.3), inset 0 0 40px rgba(199,123,48,0.05)",
        animation: "popIn 0.5s cubic-bezier(0.175,0.885,0.32,1.275)",
      }}>
        <div style={{ fontSize: 72, marginBottom: 16, animation: "pulse 1.5s infinite" }}>
          {milestone.gift.split(" ")[0]}
        </div>
        <h2 style={{
          fontFamily: "'Playfair Display', serif", fontSize: 24, color: "#FFD700",
          margin: "0 0 8px", letterSpacing: 1,
        }}>Milestone Unlocked!</h2>
        <p style={{ color: "#E8D5B5", fontSize: 16, margin: "0 0 6px", fontWeight: 600 }}>{milestone.gift}</p>
        <p style={{ color: "#BFA27A", fontSize: 14, margin: "0 0 24px", lineHeight: 1.6 }}>{milestone.message}</p>
        <button onClick={onClose} style={{
          background: "linear-gradient(135deg, #C77B30, #8B5E3C)", color: "#FFF",
          border: "none", borderRadius: 12, padding: "12px 36px", fontSize: 15,
          cursor: "pointer", fontWeight: 600, letterSpacing: 0.5, fontFamily: "'Nunito', sans-serif",
        }}>Jai Jinendra 🙏</button>
      </div>
    </div>
  );
}

function AlertManager({ username, alerts, setAlerts }) {
  const [time, setTime] = useState("06:00");

  const addAlert = () => {
    const updated = [...alerts, { id: Date.now().toString(), time, enabled: true }];
    setAlerts(updated);
    saveJSON(username, "alerts", updated);
    if ("Notification" in window && Notification.permission !== "granted") {
      Notification.requestPermission();
    }
  };

  const removeAlert = (id) => {
    const updated = alerts.filter(a => a.id !== id);
    setAlerts(updated);
    saveJSON(username, "alerts", updated);
  };

  const toggleAlert = (id) => {
    const updated = alerts.map(a => a.id === id ? { ...a, enabled: !a.enabled } : a);
    setAlerts(updated);
    saveJSON(username, "alerts", updated);
  };

  return (
    <div>
      <div style={{
        display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 16,
        padding: 16, background: "rgba(199,123,48,0.06)", borderRadius: 12,
        border: "1px solid rgba(199,123,48,0.15)",
      }}>
        <input type="time" value={time} onChange={e => setTime(e.target.value)} style={{
          flex: 1, padding: "10px 14px", borderRadius: 8,
          background: "#1A0F05", color: "#E8D5B5", border: "1px solid rgba(199,123,48,0.3)", fontSize: 14,
        }} />
        <button onClick={addAlert} style={{
          padding: "10px 20px", borderRadius: 8,
          background: "linear-gradient(135deg, #C77B30, #8B5E3C)", color: "#FFF",
          border: "none", fontSize: 14, cursor: "pointer", fontWeight: 600,
        }}>+ Add Reminder</button>
      </div>
      {alerts.length === 0 && (
        <p style={{ color: "#8B7355", fontSize: 14, textAlign: "center", padding: 24 }}>
          No reminders set yet. Add one above to stay consistent.
        </p>
      )}
      {alerts.map(a => (
        <div key={a.id} style={{
          display: "flex", alignItems: "center", gap: 12, padding: "12px 16px",
          background: a.enabled ? "rgba(199,123,48,0.08)" : "rgba(255,255,255,0.02)",
          borderRadius: 12, marginBottom: 8,
          border: `1px solid ${a.enabled ? "rgba(199,123,48,0.2)" : "rgba(255,255,255,0.05)"}`,
          opacity: a.enabled ? 1 : 0.5, transition: "all 0.3s",
        }}>
          <span style={{ fontSize: 22 }}>✍️</span>
          <div style={{ flex: 1 }}>
            <div style={{ color: "#E8D5B5", fontSize: 14, fontWeight: 600 }}>Navkar Mantra Writing</div>
            <div style={{ color: "#8B7355", fontSize: 12 }}>Daily at {a.time}</div>
          </div>
          <button onClick={() => toggleAlert(a.id)} style={{
            background: "none", border: "none", fontSize: 20, cursor: "pointer",
            color: a.enabled ? "#4CAF50" : "#666",
          }}>{a.enabled ? "🔔" : "🔕"}</button>
          <button onClick={() => removeAlert(a.id)} style={{
            background: "none", border: "none", fontSize: 18, cursor: "pointer", color: "#C75050",
          }}>✕</button>
        </div>
      ))}
    </div>
  );
}

function MilestoneEditor({ username, milestones, setMilestones }) {
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ days: "", gift: "", message: "" });

  const startAdd = () => { setForm({ days: "", gift: "", message: "" }); setEditing("new"); };
  const startEdit = (m, i) => { setForm({ days: m.days.toString(), gift: m.gift, message: m.message }); setEditing(i); };

  const save = () => {
    const entry = { days: parseInt(form.days), gift: form.gift, message: form.message };
    if (!entry.days || !entry.gift) return;
    let updated;
    if (editing === "new") updated = [...milestones, entry].sort((a, b) => a.days - b.days);
    else updated = milestones.map((m, i) => i === editing ? entry : m).sort((a, b) => a.days - b.days);
    setMilestones(updated);
    saveJSON(username, "milestones", updated);
    setEditing(null);
  };

  const remove = (i) => {
    const updated = milestones.filter((_, j) => j !== i);
    setMilestones(updated);
    saveJSON(username, "milestones", updated);
  };

  const inputStyle = {
    padding: "10px 12px", borderRadius: 8,
    background: "#1A0F05", color: "#E8D5B5", border: "1px solid rgba(199,123,48,0.3)", fontSize: 14,
  };

  return (
    <div>
      {editing !== null && (
        <div style={{
          padding: 16, background: "rgba(199,123,48,0.08)", borderRadius: 12,
          border: "1px solid rgba(199,123,48,0.2)", marginBottom: 16,
        }}>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 10 }}>
            <input type="number" placeholder="Days" value={form.days}
              onChange={e => setForm(p => ({ ...p, days: e.target.value }))}
              style={{ ...inputStyle, width: 80 }} />
            <input placeholder="Gift (e.g. 🪷 Lotus Badge)" value={form.gift}
              onChange={e => setForm(p => ({ ...p, gift: e.target.value }))}
              style={{ ...inputStyle, flex: 1, minWidth: 160 }} />
          </div>
          <input placeholder="Congratulations message" value={form.message}
            onChange={e => setForm(p => ({ ...p, message: e.target.value }))}
            style={{ ...inputStyle, width: "100%", marginBottom: 12 }} />
          <div style={{ display: "flex", gap: 8 }}>
            <button onClick={save} style={{
              padding: "8px 24px", borderRadius: 8,
              background: "linear-gradient(135deg, #C77B30, #8B5E3C)", color: "#FFF",
              border: "none", fontSize: 14, cursor: "pointer", fontWeight: 600,
            }}>Save</button>
            <button onClick={() => setEditing(null)} style={{
              padding: "8px 24px", borderRadius: 8, background: "transparent", color: "#8B7355",
              border: "1px solid rgba(199,123,48,0.2)", fontSize: 14, cursor: "pointer",
            }}>Cancel</button>
          </div>
        </div>
      )}
      {milestones.map((m, i) => (
        <div key={i} style={{
          display: "flex", alignItems: "center", gap: 12, padding: "12px 16px",
          background: "rgba(199,123,48,0.06)", borderRadius: 12, marginBottom: 8,
          border: "1px solid rgba(199,123,48,0.12)",
        }}>
          <div style={{
            width: 40, height: 40, borderRadius: 10,
            background: "linear-gradient(135deg, rgba(199,123,48,0.2), rgba(139,94,60,0.2))",
            display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20,
          }}>{m.gift.split(" ")[0]}</div>
          <div style={{ flex: 1 }}>
            <div style={{ color: "#E8D5B5", fontSize: 14, fontWeight: 600 }}>{m.gift}</div>
            <div style={{ color: "#8B7355", fontSize: 12 }}>Day {m.days} — {m.message}</div>
          </div>
          <button onClick={() => startEdit(m, i)} style={{ background: "none", border: "none", fontSize: 16, cursor: "pointer", color: "#C77B30" }}>✏️</button>
          <button onClick={() => remove(i)} style={{ background: "none", border: "none", fontSize: 16, cursor: "pointer", color: "#C75050" }}>✕</button>
        </div>
      ))}
      {editing === null && (
        <button onClick={startAdd} style={{
          width: "100%", padding: "12px", borderRadius: 12, marginTop: 8,
          background: "transparent", color: "#C77B30", fontSize: 14,
          border: "1px dashed rgba(199,123,48,0.3)", cursor: "pointer",
        }}>+ Add Milestone Reward</button>
      )}
    </div>
  );
}

// --- Tracker App (logged-in) ---
function TrackerApp({ username, onLogout }) {
  const [logs, setLogs] = useState(() => loadJSON(username, "logs", {}));
  const [milestones, setMilestones] = useState(() => loadJSON(username, "milestones", DEFAULT_MILESTONES));
  const [alerts, setAlerts] = useState(() => loadJSON(username, "alerts", []));
  const [tab, setTab] = useState("home");
  const [popup, setPopup] = useState(null);
  const [expanded, setExpanded] = useState(true);
  const alertTimers = useRef([]);

  const dailyQuote = JAIN_QUOTES[new Date().getDate() % JAIN_QUOTES.length];

  const getStreak = useCallback(() => {
    const pid = PRACTICE.id;
    let streak = 0;
    const d = new Date();
    const todayKey = d.toISOString().split("T")[0];
    const todayDone = logs[todayKey]?.[pid]?.done;
    if (!todayDone) {
      const y = new Date(d); y.setDate(y.getDate() - 1);
      if (!logs[y.toISOString().split("T")[0]]?.[pid]?.done) return 0;
    }
    const start = todayDone ? new Date() : (() => { const x = new Date(); x.setDate(x.getDate() - 1); return x; })();
    for (let i = 0; i < 1000; i++) {
      const dd = new Date(start); dd.setDate(dd.getDate() - i);
      if (logs[dd.toISOString().split("T")[0]]?.[pid]?.done) streak++;
      else break;
    }
    return streak;
  }, [logs]);

  const toggleDone = () => {
    const d = today();
    const pid = PRACTICE.id;
    const updated = { ...logs };
    if (!updated[d]) updated[d] = {};
    if (!updated[d][pid]) updated[d][pid] = { done: false, count: 0 };
    updated[d][pid].done = !updated[d][pid].done;
    setLogs(updated);
    saveJSON(username, "logs", updated);
    if (updated[d][pid].done) {
      const newStreak = getStreak() + (logs[d]?.[pid]?.done ? 0 : 1);
      const hit = milestones.find(m => m.days === newStreak);
      if (hit) setTimeout(() => setPopup(hit), 400);
    }
  };

  const updateCount = (delta) => {
    const d = today();
    const pid = PRACTICE.id;
    const updated = { ...logs };
    if (!updated[d]) updated[d] = {};
    if (!updated[d][pid]) updated[d][pid] = { done: false, count: 0 };
    updated[d][pid].count = Math.max(0, (updated[d][pid].count || 0) + delta);
    if (updated[d][pid].count >= PRACTICE.target && !updated[d][pid].done) {
      updated[d][pid].done = true;
      const newStreak = getStreak() + 1;
      const hit = milestones.find(m => m.days === newStreak);
      if (hit) setTimeout(() => setPopup(hit), 400);
    }
    setLogs(updated);
    saveJSON(username, "logs", updated);
  };

  useEffect(() => {
    alertTimers.current.forEach(clearInterval);
    alertTimers.current = [];
    if (!("Notification" in window)) return;
    const check = () => {
      const timeStr = new Date().toTimeString().slice(0, 5);
      alerts.filter(a => a.enabled && a.time === timeStr).forEach(() => {
        if (Notification.permission === "granted") {
          new Notification("🙏 Jain Sadhana Reminder", { body: "Time for Navkar Mantra Writing! Keep your streak alive." });
        }
      });
    };
    const id = setInterval(check, 60000);
    alertTimers.current.push(id);
    return () => alertTimers.current.forEach(clearInterval);
  }, [alerts]);

  useEffect(() => {
    if ("Notification" in window && Notification.permission === "default" && alerts.length > 0) {
      Notification.requestPermission();
    }
  }, [alerts]);

  const streak = getStreak();
  const todayLog = logs[today()]?.[PRACTICE.id] || { done: false, count: 0 };
  const earnedGifts = milestones.filter(m => streak >= m.days);

  const tabs = [
    { id: "home", label: "Sadhana", icon: "🙏" },
    { id: "alerts", label: "Reminders", icon: "🔔" },
    { id: "rewards", label: "Rewards", icon: "🎁" },
    { id: "trophies", label: "Trophies", icon: "🏆" },
  ];

  return (
    <div style={{
      minHeight: "100vh",
      background: "linear-gradient(170deg, #0D0A06 0%, #1A0F05 40%, #0D0A06 100%)",
      color: "#E8D5B5", fontFamily: "'Nunito', sans-serif",
      position: "relative", overflow: "hidden",
    }}>
      <style>{SHARED_STYLES}</style>

      <div style={{ position: "fixed", top: -80, right: -80, width: 280, height: 280, borderRadius: "50%", background: "radial-gradient(circle, rgba(199,123,48,0.06) 0%, transparent 70%)", pointerEvents: "none" }} />
      <div style={{ position: "fixed", bottom: -60, left: -60, width: 220, height: 220, borderRadius: "50%", background: "radial-gradient(circle, rgba(139,94,60,0.05) 0%, transparent 70%)", pointerEvents: "none" }} />

      {/* Header */}
      <header style={{
        padding: "28px 20px 16px", textAlign: "center",
        borderBottom: "1px solid rgba(199,123,48,0.1)",
        background: "linear-gradient(180deg, rgba(199,123,48,0.05) 0%, transparent 100%)",
        position: "relative",
      }}>
        <div style={{ fontSize: 11, letterSpacing: 5, color: "#8B7355", textTransform: "uppercase", marginBottom: 4 }}>
          ☸ Jain Sadhana ☸
        </div>
        <h1 style={{
          fontFamily: "'Playfair Display', serif", fontSize: 28, margin: "0 0 4px",
          background: "linear-gradient(135deg, #C77B30, #FFD700, #C77B30)",
          backgroundSize: "200% 100%", animation: "shimmer 4s linear infinite",
          WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", letterSpacing: 1.5,
        }}>Streak Tracker</h1>

        <div style={{ fontSize: 12, color: "#8B7355", marginBottom: 12 }}>
          Signed in as <span style={{ color: "#C77B30", fontWeight: 700 }}>{username}</span>
          <button onClick={onLogout} style={{
            background: "none", border: "none", color: "#8B7355", fontSize: 12,
            cursor: "pointer", marginLeft: 10, textDecoration: "underline",
          }}>Sign out</button>
        </div>

        <div style={{ display: "flex", justifyContent: "center", gap: 28 }}>
          <div style={{ textAlign: "center" }}>
            <StreakFire count={streak} />
            <div style={{ fontSize: 10, color: "#8B7355", marginTop: 2 }}>Day Streak</div>
          </div>
          <div style={{ textAlign: "center" }}>
            <div style={{ fontSize: 22, fontWeight: 700, fontFamily: "'Playfair Display', serif", color: todayLog.done ? "#4CAF50" : "#E8D5B5" }}>
              {todayLog.count}/{PRACTICE.target}
            </div>
            <div style={{ fontSize: 10, color: "#8B7355", marginTop: 2 }}>Today</div>
          </div>
          <div style={{ textAlign: "center" }}>
            <div style={{ fontSize: 22, fontWeight: 700, fontFamily: "'Playfair Display', serif", color: "#FFD700" }}>
              {earnedGifts.length}
            </div>
            <div style={{ fontSize: 10, color: "#8B7355", marginTop: 2 }}>Trophies</div>
          </div>
        </div>
      </header>

      {/* Tabs */}
      <nav style={{
        display: "flex", padding: "8px 12px", gap: 4,
        borderBottom: "1px solid rgba(199,123,48,0.08)", background: "rgba(0,0,0,0.25)",
      }}>
        {tabs.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)} style={{
            flex: "1 0 auto", padding: "8px 6px", borderRadius: 8,
            background: tab === t.id ? "rgba(199,123,48,0.15)" : "transparent",
            border: tab === t.id ? "1px solid rgba(199,123,48,0.2)" : "1px solid transparent",
            color: tab === t.id ? "#FFD700" : "#8B7355",
            fontSize: 11, cursor: "pointer", transition: "all 0.3s",
            fontWeight: tab === t.id ? 700 : 400,
          }}>
            <div style={{ fontSize: 16, marginBottom: 2 }}>{t.icon}</div>
            {t.label}
          </button>
        ))}
      </nav>

      {/* Content */}
      <main style={{ padding: "16px 16px 60px", maxWidth: 520, margin: "0 auto" }}>

        {tab === "home" && (
          <div>
            <div style={{ fontSize: 13, color: "#8B7355", marginBottom: 14, letterSpacing: 1 }}>
              {formatDate(today())} — {new Date().toLocaleDateString("en-IN", { weekday: "long" })}
            </div>

            {/* Practice Card */}
            <div style={{
              marginBottom: 16, borderRadius: 16, overflow: "hidden",
              background: todayLog.done
                ? "linear-gradient(135deg, rgba(76,175,80,0.08), rgba(199,123,48,0.06))"
                : "rgba(255,255,255,0.03)",
              border: `1px solid ${todayLog.done ? "rgba(76,175,80,0.2)" : "rgba(199,123,48,0.1)"}`,
              transition: "all 0.3s",
            }}>
              <div style={{
                display: "flex", alignItems: "center", gap: 12, padding: "16px 16px", cursor: "pointer",
              }} onClick={() => setExpanded(e => !e)}>
                <div style={{
                  width: 50, height: 50, borderRadius: 14,
                  background: `linear-gradient(135deg, ${PRACTICE.color}33, ${PRACTICE.color}11)`,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: 26, border: `1px solid ${PRACTICE.color}44`,
                }}>{PRACTICE.icon}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 16, fontWeight: 700, color: "#E8D5B5", marginBottom: 3 }}>{PRACTICE.name}</div>
                  <div style={{ fontSize: 12, color: "#8B7355" }}>
                    {todayLog.count}/{PRACTICE.target} {PRACTICE.unit} · {streak > 0 ? `🔥 ${streak}d streak` : "Start your streak!"}
                  </div>
                </div>
                <button onClick={e => { e.stopPropagation(); toggleDone(); }} style={{
                  width: 42, height: 42, borderRadius: 12,
                  background: todayLog.done ? "linear-gradient(135deg, #4CAF50, #388E3C)" : "rgba(255,255,255,0.06)",
                  border: todayLog.done ? "none" : "1px solid rgba(199,123,48,0.2)",
                  color: "#FFF", fontSize: 22, cursor: "pointer",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  transition: "all 0.3s",
                }}>{todayLog.done ? "✓" : "○"}</button>
              </div>

              {expanded && (
                <div style={{
                  padding: "0 16px 20px", borderTop: "1px solid rgba(199,123,48,0.08)",
                  animation: "fadeIn 0.2s ease",
                }}>
                  {/* Counter */}
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 24, padding: "20px 0 12px" }}>
                    <button onClick={() => updateCount(-1)} style={{
                      width: 46, height: 46, borderRadius: "50%",
                      background: "rgba(199,123,48,0.15)", border: "1px solid rgba(199,123,48,0.2)",
                      color: "#C77B30", fontSize: 26, cursor: "pointer",
                      display: "flex", alignItems: "center", justifyContent: "center",
                    }}>−</button>
                    <div style={{ textAlign: "center" }}>
                      <div style={{
                        fontSize: 56, fontWeight: 700, fontFamily: "'Playfair Display', serif",
                        color: todayLog.count >= PRACTICE.target ? "#4CAF50" : "#E8D5B5",
                        lineHeight: 1,
                      }}>{todayLog.count}</div>
                      <div style={{ fontSize: 12, color: "#8B7355", marginTop: 4 }}>of {PRACTICE.target} {PRACTICE.unit}</div>
                    </div>
                    <button onClick={() => updateCount(1)} style={{
                      width: 46, height: 46, borderRadius: "50%",
                      background: "linear-gradient(135deg, #C77B30, #8B5E3C)",
                      border: "none", color: "#FFF", fontSize: 26, cursor: "pointer",
                      display: "flex", alignItems: "center", justifyContent: "center",
                    }}>+</button>
                  </div>

                  {/* Quick-add buttons */}
                  <div style={{ display: "flex", gap: 8, justifyContent: "center", marginBottom: 16 }}>
                    {[1, 3, 6, 12].map(n => (
                      <button key={n} onClick={() => updateCount(n)} style={{
                        padding: "6px 16px", borderRadius: 8,
                        background: "rgba(199,123,48,0.1)", border: "1px solid rgba(199,123,48,0.15)",
                        color: "#C77B30", fontSize: 13, cursor: "pointer", fontWeight: 600,
                      }}>+{n}</button>
                    ))}
                  </div>

                  {/* Progress bar */}
                  <div style={{ height: 6, background: "rgba(255,255,255,0.06)", borderRadius: 3, marginBottom: 10 }}>
                    <div style={{
                      height: "100%", borderRadius: 3,
                      width: `${Math.min((todayLog.count / PRACTICE.target) * 100, 100)}%`,
                      background: `linear-gradient(90deg, ${PRACTICE.color}, #FFD700)`,
                      transition: "width 0.4s ease",
                    }} />
                  </div>

                  <MilestoneBar streak={streak} milestones={milestones} />

                  <div style={{ marginTop: 14 }}>
                    <div style={{ fontSize: 10, color: "#8B7355", marginBottom: 4, letterSpacing: 1 }}>LAST 35 DAYS</div>
                    <CalendarHeatmap logs={logs} />
                  </div>
                </div>
              )}
            </div>

            {/* Daily quote */}
            <div style={{
              marginTop: 8, padding: 24, borderRadius: 16,
              background: "linear-gradient(135deg, rgba(199,123,48,0.06), rgba(139,94,60,0.04))",
              border: "1px solid rgba(199,123,48,0.1)", textAlign: "center",
            }}>
              <div style={{ fontSize: 30, marginBottom: 8, animation: "float 3s ease-in-out infinite" }}>☸</div>
              <p style={{
                fontFamily: "'Playfair Display', serif", fontSize: 15, color: "#BFA27A",
                margin: 0, lineHeight: 1.6, fontStyle: "italic",
              }}>
                "{dailyQuote.text}"<br />
                <span style={{ fontSize: 12, color: "#8B7355" }}>— {dailyQuote.meaning}</span>
              </p>
            </div>
          </div>
        )}

        {tab === "alerts" && (
          <div>
            <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: 22, margin: "0 0 4px", color: "#FFD700" }}>🔔 Daily Reminders</h2>
            <p style={{ fontSize: 13, color: "#8B7355", margin: "0 0 16px" }}>Set alerts to keep your sadhana consistent.</p>
            {"Notification" in window && Notification.permission === "default" && (
              <button onClick={() => Notification.requestPermission()} style={{
                marginBottom: 16, padding: "8px 18px", borderRadius: 8,
                background: "linear-gradient(135deg, #C77B30, #8B5E3C)",
                border: "none", color: "#FFF", fontSize: 13, cursor: "pointer",
              }}>Enable Browser Notifications</button>
            )}
            <AlertManager username={username} alerts={alerts} setAlerts={setAlerts} />
          </div>
        )}

        {tab === "rewards" && (
          <div>
            <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: 22, margin: "0 0 4px", color: "#FFD700" }}>🎁 Milestone Rewards</h2>
            <p style={{ fontSize: 13, color: "#8B7355", margin: "0 0 16px" }}>Configure your streak rewards.</p>
            <MilestoneEditor username={username} milestones={milestones} setMilestones={setMilestones} />
          </div>
        )}

        {tab === "trophies" && (
          <div>
            <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: 22, margin: "0 0 4px", color: "#FFD700" }}>🏆 Your Achievements</h2>
            <p style={{ fontSize: 13, color: "#8B7355", margin: "0 0 16px" }}>Trophies earned for Navkar Mantra Writing.</p>

            <div style={{
              padding: 16, borderRadius: 14, marginBottom: 16,
              background: "rgba(255,255,255,0.03)", border: "1px solid rgba(199,123,48,0.1)",
            }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14 }}>
                <span style={{ fontSize: 24 }}>{PRACTICE.icon}</span>
                <span style={{ fontWeight: 700, fontSize: 16 }}>{PRACTICE.name}</span>
                <span style={{ marginLeft: "auto", fontSize: 15, color: "#C77B30" }}>🔥 {streak}d</span>
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
                {milestones.map((m, i) => {
                  const unlocked = streak >= m.days;
                  return (
                    <div key={i} title={m.message} style={{
                      padding: "10px 16px", borderRadius: 12,
                      background: unlocked ? "linear-gradient(135deg, rgba(199,123,48,0.15), rgba(255,215,0,0.08))" : "rgba(255,255,255,0.03)",
                      border: `1px solid ${unlocked ? "rgba(255,215,0,0.25)" : "rgba(255,255,255,0.05)"}`,
                      opacity: unlocked ? 1 : 0.3, textAlign: "center", minWidth: 80,
                    }}>
                      <div style={{ fontSize: 28, marginBottom: 4 }}>{m.gift.split(" ")[0]}</div>
                      <div style={{ fontSize: 10, color: unlocked ? "#FFD700" : "#666" }}>Day {m.days}</div>
                      {unlocked && <div style={{ fontSize: 9, color: "#8B7355", marginTop: 2 }}>Earned!</div>}
                    </div>
                  );
                })}
              </div>
              {milestones.find(m => m.days > streak) && (
                <div style={{ marginTop: 12, fontSize: 12, color: "#8B7355" }}>
                  Next: {milestones.find(m => m.days > streak).gift} — {milestones.find(m => m.days > streak).days - streak} days away
                </div>
              )}
            </div>

            <div style={{
              padding: 24, borderRadius: 14, textAlign: "center",
              background: "linear-gradient(135deg, rgba(199,123,48,0.08), rgba(139,94,60,0.04))",
              border: "1px solid rgba(199,123,48,0.15)",
            }}>
              <div style={{ fontSize: 48, fontFamily: "'Playfair Display', serif", fontWeight: 700, background: "linear-gradient(135deg, #C77B30, #FFD700)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
                {earnedGifts.length}
              </div>
              <div style={{ fontSize: 13, color: "#8B7355", marginTop: 4 }}>
                Trophies Earned · {Object.keys(logs).length} Days Logged
              </div>
            </div>
          </div>
        )}
      </main>

      <GiftPopup milestone={popup} onClose={() => setPopup(null)} />
    </div>
  );
}

// --- Root ---
export default function App() {
  const [currentUser, setCurrentUser] = useState(() => getCurrentUser());

  const handleLogin = (username) => setCurrentUser(username);

  const handleLogout = () => {
    persistCurrentUser(null);
    setCurrentUser(null);
  };

  if (!currentUser) return <LoginScreen onLogin={handleLogin} />;
  return <TrackerApp username={currentUser} onLogout={handleLogout} />;
}
