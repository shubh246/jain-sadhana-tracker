import { useState, useEffect, useCallback, useRef } from "react";

// --- Storage ---
const STORAGE_PREFIX = "jain_sadhana_";
function loadJSON(key, fallback) {
  try {
    const v = localStorage.getItem(STORAGE_PREFIX + key);
    return v ? JSON.parse(v) : fallback;
  } catch { return fallback; }
}
function saveJSON(key, value) {
  localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(value));
}

// --- Defaults ---
const DEFAULT_PRACTICES = [
  { id: "navkar", name: "Navkar Mantra", icon: "🙏", target: 108, unit: "times", color: "#C77B30" },
  { id: "samayik", name: "Samayik", icon: "🧘", target: 48, unit: "min", color: "#8B5E3C" },
  { id: "pratikraman", name: "Pratikraman", icon: "📿", target: 1, unit: "session", color: "#B8860B" },
  { id: "writing", name: "Navkar Writing", icon: "✍️", target: 5, unit: "pages", color: "#9B6B3D" },
  { id: "jap", name: "Jap (Chanting)", icon: "🔔", target: 27, unit: "mala", color: "#A0522D" },
];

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

function CalendarHeatmap({ logs, practiceId }) {
  const cells = [];
  const now = new Date();
  for (let i = 34; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    const key = d.toISOString().split("T")[0];
    const done = logs[key]?.[practiceId]?.done;
    cells.push(
      <div key={key} title={`${formatDate(key)}${done ? " ✓" : ""}`} style={{
        width: 14, height: 14, borderRadius: 3,
        background: done
          ? "linear-gradient(135deg, #C77B30, #FFD700)"
          : "rgba(255,255,255,0.06)",
        border: key === today() ? "2px solid #FFD700" : "1px solid rgba(255,255,255,0.05)",
        transition: "all 0.2s",
        cursor: "default",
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
          cursor: "pointer", fontWeight: 600, letterSpacing: 0.5,
        }}>Jai Jinendra 🙏</button>
      </div>
    </div>
  );
}

function AlertManager({ alerts, setAlerts, practices }) {
  const [newAlert, setNewAlert] = useState({ practiceId: practices[0]?.id || "", time: "06:00", enabled: true });

  const addAlert = () => {
    if (!newAlert.practiceId || !newAlert.time) return;
    const updated = [...alerts, { ...newAlert, id: Date.now().toString() }];
    setAlerts(updated);
    saveJSON("alerts", updated);
    if ("Notification" in window && Notification.permission !== "granted") {
      Notification.requestPermission();
    }
  };

  const removeAlert = (id) => {
    const updated = alerts.filter(a => a.id !== id);
    setAlerts(updated);
    saveJSON("alerts", updated);
  };

  const toggleAlert = (id) => {
    const updated = alerts.map(a => a.id === id ? { ...a, enabled: !a.enabled } : a);
    setAlerts(updated);
    saveJSON("alerts", updated);
  };

  return (
    <div>
      <div style={{
        display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 16,
        padding: 16, background: "rgba(199,123,48,0.06)", borderRadius: 12,
        border: "1px solid rgba(199,123,48,0.15)",
      }}>
        <select value={newAlert.practiceId} onChange={e => setNewAlert(p => ({ ...p, practiceId: e.target.value }))}
          style={{
            flex: "1 1 140px", padding: "10px 14px", borderRadius: 8,
            background: "#1A0F05", color: "#E8D5B5", border: "1px solid rgba(199,123,48,0.3)", fontSize: 14,
          }}>
          {practices.map(p => <option key={p.id} value={p.id}>{p.icon} {p.name}</option>)}
        </select>
        <input type="time" value={newAlert.time}
          onChange={e => setNewAlert(p => ({ ...p, time: e.target.value }))}
          style={{
            flex: "0 0 120px", padding: "10px 14px", borderRadius: 8,
            background: "#1A0F05", color: "#E8D5B5", border: "1px solid rgba(199,123,48,0.3)", fontSize: 14,
          }} />
        <button onClick={addAlert} style={{
          flex: "0 0 auto", padding: "10px 20px", borderRadius: 8,
          background: "linear-gradient(135deg, #C77B30, #8B5E3C)", color: "#FFF",
          border: "none", fontSize: 14, cursor: "pointer", fontWeight: 600,
        }}>+ Add Reminder</button>
      </div>
      {alerts.length === 0 && (
        <p style={{ color: "#8B7355", fontSize: 14, textAlign: "center", padding: 24 }}>
          No reminders set yet. Add one above to stay consistent with your sadhana.
        </p>
      )}
      {alerts.map(a => {
        const pr = practices.find(p => p.id === a.practiceId);
        return (
          <div key={a.id} style={{
            display: "flex", alignItems: "center", gap: 12, padding: "12px 16px",
            background: a.enabled ? "rgba(199,123,48,0.08)" : "rgba(255,255,255,0.02)",
            borderRadius: 12, marginBottom: 8,
            border: `1px solid ${a.enabled ? "rgba(199,123,48,0.2)" : "rgba(255,255,255,0.05)"}`,
            opacity: a.enabled ? 1 : 0.5, transition: "all 0.3s",
          }}>
            <span style={{ fontSize: 22 }}>{pr?.icon || "🔔"}</span>
            <div style={{ flex: 1 }}>
              <div style={{ color: "#E8D5B5", fontSize: 14, fontWeight: 600 }}>{pr?.name || "Unknown"}</div>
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
        );
      })}
    </div>
  );
}

function MilestoneEditor({ milestones, setMilestones }) {
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ days: "", gift: "", message: "" });

  const startAdd = () => { setForm({ days: "", gift: "", message: "" }); setEditing("new"); };
  const startEdit = (m, i) => { setForm({ days: m.days.toString(), gift: m.gift, message: m.message }); setEditing(i); };

  const save = () => {
    const entry = { days: parseInt(form.days), gift: form.gift, message: form.message };
    if (!entry.days || !entry.gift) return;
    let updated;
    if (editing === "new") {
      updated = [...milestones, entry].sort((a, b) => a.days - b.days);
    } else {
      updated = milestones.map((m, i) => i === editing ? entry : m).sort((a, b) => a.days - b.days);
    }
    setMilestones(updated);
    saveJSON("milestones", updated);
    setEditing(null);
  };

  const remove = (i) => {
    const updated = milestones.filter((_, j) => j !== i);
    setMilestones(updated);
    saveJSON("milestones", updated);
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
              style={{
                width: 80, padding: "10px 12px", borderRadius: 8,
                background: "#1A0F05", color: "#E8D5B5", border: "1px solid rgba(199,123,48,0.3)", fontSize: 14,
              }} />
            <input placeholder="Gift (e.g. 🪷 Lotus Badge)" value={form.gift}
              onChange={e => setForm(p => ({ ...p, gift: e.target.value }))}
              style={{
                flex: 1, minWidth: 160, padding: "10px 12px", borderRadius: 8,
                background: "#1A0F05", color: "#E8D5B5", border: "1px solid rgba(199,123,48,0.3)", fontSize: 14,
              }} />
          </div>
          <input placeholder="Congratulations message" value={form.message}
            onChange={e => setForm(p => ({ ...p, message: e.target.value }))}
            style={{
              width: "100%", padding: "10px 12px", borderRadius: 8, boxSizing: "border-box",
              background: "#1A0F05", color: "#E8D5B5", border: "1px solid rgba(199,123,48,0.3)",
              fontSize: 14, marginBottom: 12,
            }} />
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
          <button onClick={() => startEdit(m, i)} style={{
            background: "none", border: "none", fontSize: 16, cursor: "pointer", color: "#C77B30",
          }}>✏️</button>
          <button onClick={() => remove(i)} style={{
            background: "none", border: "none", fontSize: 16, cursor: "pointer", color: "#C75050",
          }}>✕</button>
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

function PracticeManager({ practices, setPractices }) {
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: "", icon: "", target: "", unit: "", color: "#C77B30" });

  const startAdd = () => { setForm({ name: "", icon: "🙏", target: "", unit: "times", color: "#C77B30" }); setEditing("new"); };
  const startEdit = (p, i) => { setForm({ name: p.name, icon: p.icon, target: p.target.toString(), unit: p.unit, color: p.color }); setEditing(i); };

  const save = () => {
    const entry = {
      id: editing === "new" ? `custom_${Date.now()}` : practices[editing].id,
      name: form.name, icon: form.icon, target: parseInt(form.target) || 1,
      unit: form.unit, color: form.color,
    };
    if (!entry.name) return;
    let updated;
    if (editing === "new") updated = [...practices, entry];
    else updated = practices.map((p, i) => i === editing ? { ...p, ...entry } : p);
    setPractices(updated);
    saveJSON("practices", updated);
    setEditing(null);
  };

  const remove = (i) => {
    const updated = practices.filter((_, j) => j !== i);
    setPractices(updated);
    saveJSON("practices", updated);
  };

  return (
    <div>
      {editing !== null && (
        <div style={{
          padding: 16, background: "rgba(199,123,48,0.08)", borderRadius: 12,
          border: "1px solid rgba(199,123,48,0.2)", marginBottom: 16,
        }}>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 10 }}>
            <input placeholder="Icon (emoji)" value={form.icon}
              onChange={e => setForm(p => ({ ...p, icon: e.target.value }))}
              style={{
                width: 60, padding: "10px", borderRadius: 8, textAlign: "center",
                background: "#1A0F05", color: "#E8D5B5", border: "1px solid rgba(199,123,48,0.3)", fontSize: 18,
              }} />
            <input placeholder="Practice name" value={form.name}
              onChange={e => setForm(p => ({ ...p, name: e.target.value }))}
              style={{
                flex: 1, minWidth: 120, padding: "10px 12px", borderRadius: 8,
                background: "#1A0F05", color: "#E8D5B5", border: "1px solid rgba(199,123,48,0.3)", fontSize: 14,
              }} />
          </div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 12 }}>
            <input type="number" placeholder="Target" value={form.target}
              onChange={e => setForm(p => ({ ...p, target: e.target.value }))}
              style={{
                width: 80, padding: "10px 12px", borderRadius: 8,
                background: "#1A0F05", color: "#E8D5B5", border: "1px solid rgba(199,123,48,0.3)", fontSize: 14,
              }} />
            <select value={form.unit} onChange={e => setForm(p => ({ ...p, unit: e.target.value }))}
              style={{
                flex: 1, padding: "10px 12px", borderRadius: 8,
                background: "#1A0F05", color: "#E8D5B5", border: "1px solid rgba(199,123,48,0.3)", fontSize: 14,
              }}>
              {["times", "min", "pages", "mala", "session", "rounds"].map(u => <option key={u} value={u}>{u}</option>)}
            </select>
            <input type="color" value={form.color}
              onChange={e => setForm(p => ({ ...p, color: e.target.value }))}
              style={{ width: 44, height: 44, borderRadius: 8, border: "none", cursor: "pointer", background: "none" }} />
          </div>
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
      {practices.map((pr, i) => (
        <div key={pr.id} style={{
          display: "flex", alignItems: "center", gap: 12, padding: "12px 16px",
          background: "rgba(199,123,48,0.06)", borderRadius: 12, marginBottom: 8,
          border: "1px solid rgba(199,123,48,0.12)",
        }}>
          <span style={{ fontSize: 22 }}>{pr.icon}</span>
          <div style={{ flex: 1 }}>
            <div style={{ color: "#E8D5B5", fontSize: 14, fontWeight: 600 }}>{pr.name}</div>
            <div style={{ color: "#8B7355", fontSize: 12 }}>Target: {pr.target} {pr.unit}</div>
          </div>
          <button onClick={() => startEdit(pr, i)} style={{
            background: "none", border: "none", fontSize: 16, cursor: "pointer", color: "#C77B30",
          }}>✏️</button>
          <button onClick={() => remove(i)} style={{
            background: "none", border: "none", fontSize: 16, cursor: "pointer", color: "#C75050",
          }}>✕</button>
        </div>
      ))}
      {editing === null && (
        <button onClick={startAdd} style={{
          width: "100%", padding: "12px", borderRadius: 12, marginTop: 8,
          background: "transparent", color: "#C77B30", fontSize: 14,
          border: "1px dashed rgba(199,123,48,0.3)", cursor: "pointer",
        }}>+ Add New Practice</button>
      )}
    </div>
  );
}

// --- Main App ---
export default function App() {
  const [practices, setPractices] = useState(() => loadJSON("practices", DEFAULT_PRACTICES));
  const [logs, setLogs] = useState(() => loadJSON("logs", {}));
  const [milestones, setMilestones] = useState(() => loadJSON("milestones", DEFAULT_MILESTONES));
  const [alerts, setAlerts] = useState(() => loadJSON("alerts", []));
  const [tab, setTab] = useState("home");
  const [popup, setPopup] = useState(null);
  const [expandedCard, setExpandedCard] = useState(null);
  const alertTimers = useRef([]);

  const dailyQuote = JAIN_QUOTES[new Date().getDate() % JAIN_QUOTES.length];

  const getStreak = useCallback((practiceId) => {
    let streak = 0;
    const d = new Date();
    const todayKey = d.toISOString().split("T")[0];
    const todayDone = logs[todayKey]?.[practiceId]?.done;
    if (!todayDone) {
      const y = new Date(d); y.setDate(y.getDate() - 1);
      if (!logs[y.toISOString().split("T")[0]]?.[practiceId]?.done) return 0;
    }
    const start = todayDone ? new Date() : (() => { const x = new Date(); x.setDate(x.getDate() - 1); return x; })();
    for (let i = 0; i < 1000; i++) {
      const dd = new Date(start); dd.setDate(dd.getDate() - i);
      if (logs[dd.toISOString().split("T")[0]]?.[practiceId]?.done) streak++;
      else break;
    }
    return streak;
  }, [logs]);

  const togglePractice = (practiceId) => {
    const d = today();
    const updated = { ...logs };
    if (!updated[d]) updated[d] = {};
    if (!updated[d][practiceId]) updated[d][practiceId] = { done: false, count: 0 };
    updated[d][practiceId].done = !updated[d][practiceId].done;
    setLogs(updated);
    saveJSON("logs", updated);
    if (updated[d][practiceId].done) {
      const newStreak = getStreak(practiceId) + (logs[d]?.[practiceId]?.done ? 0 : 1);
      const hit = milestones.find(m => m.days === newStreak);
      if (hit) setTimeout(() => setPopup(hit), 400);
    }
  };

  const updateCount = (practiceId, delta) => {
    const d = today();
    const updated = { ...logs };
    if (!updated[d]) updated[d] = {};
    if (!updated[d][practiceId]) updated[d][practiceId] = { done: false, count: 0 };
    updated[d][practiceId].count = Math.max(0, (updated[d][practiceId].count || 0) + delta);
    const pr = practices.find(p => p.id === practiceId);
    if (pr && updated[d][practiceId].count >= pr.target && !updated[d][practiceId].done) {
      updated[d][practiceId].done = true;
      const newStreak = getStreak(practiceId) + 1;
      const hit = milestones.find(m => m.days === newStreak);
      if (hit) setTimeout(() => setPopup(hit), 400);
    }
    setLogs(updated);
    saveJSON("logs", updated);
  };

  // Alert check loop
  useEffect(() => {
    alertTimers.current.forEach(clearInterval);
    alertTimers.current = [];
    if (!("Notification" in window)) return;
    const check = () => {
      const timeStr = new Date().toTimeString().slice(0, 5);
      alerts.filter(a => a.enabled).forEach(a => {
        if (a.time === timeStr) {
          const pr = practices.find(p => p.id === a.practiceId);
          if (pr && Notification.permission === "granted") {
            new Notification("🙏 Jain Sadhana Reminder", {
              body: `Time for ${pr.name}! Keep your streak alive.`,
            });
          }
        }
      });
    };
    const id = setInterval(check, 60000);
    alertTimers.current.push(id);
    return () => alertTimers.current.forEach(clearInterval);
  }, [alerts, practices]);

  useEffect(() => {
    if ("Notification" in window && Notification.permission === "default" && alerts.length > 0) {
      Notification.requestPermission();
    }
  }, [alerts]);

  const totalStreak = practices.reduce((s, p) => s + getStreak(p.id), 0);
  const todayCompleted = practices.filter(p => logs[today()]?.[p.id]?.done).length;
  const earnedGifts = milestones.filter(m => practices.some(p => getStreak(p.id) >= m.days));

  const tabs = [
    { id: "home", label: "Sadhana", icon: "🙏" },
    { id: "alerts", label: "Reminders", icon: "🔔" },
    { id: "rewards", label: "Rewards", icon: "🎁" },
    { id: "manage", label: "Practices", icon: "⚙️" },
    { id: "trophies", label: "Trophies", icon: "🏆" },
  ];

  return (
    <div style={{
      minHeight: "100vh",
      background: "linear-gradient(170deg, #0D0A06 0%, #1A0F05 40%, #0D0A06 100%)",
      color: "#E8D5B5",
      fontFamily: "'Nunito', sans-serif",
      position: "relative", overflow: "hidden",
    }}>
      <style>{`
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
      `}</style>

      {/* Decorative bg */}
      <div style={{ position: "fixed", top: -80, right: -80, width: 280, height: 280, borderRadius: "50%", background: "radial-gradient(circle, rgba(199,123,48,0.06) 0%, transparent 70%)", pointerEvents: "none" }} />
      <div style={{ position: "fixed", bottom: -60, left: -60, width: 220, height: 220, borderRadius: "50%", background: "radial-gradient(circle, rgba(139,94,60,0.05) 0%, transparent 70%)", pointerEvents: "none" }} />

      {/* Header */}
      <header style={{
        padding: "32px 20px 20px", textAlign: "center",
        borderBottom: "1px solid rgba(199,123,48,0.1)",
        background: "linear-gradient(180deg, rgba(199,123,48,0.05) 0%, transparent 100%)",
      }}>
        <div style={{ fontSize: 11, letterSpacing: 5, color: "#8B7355", textTransform: "uppercase", marginBottom: 6 }}>
          ☸ Jain Sadhana ☸
        </div>
        <h1 style={{
          fontFamily: "'Playfair Display', serif", fontSize: 30, margin: 0,
          background: "linear-gradient(135deg, #C77B30, #FFD700, #C77B30)",
          backgroundSize: "200% 100%", animation: "shimmer 4s linear infinite",
          WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
          letterSpacing: 1.5,
        }}>Streak Tracker</h1>

        <div style={{ display: "flex", justifyContent: "center", gap: 28, marginTop: 16 }}>
          <div style={{ textAlign: "center" }}>
            <StreakFire count={totalStreak} />
            <div style={{ fontSize: 10, color: "#8B7355", marginTop: 2 }}>Total Streaks</div>
          </div>
          <div style={{ textAlign: "center" }}>
            <div style={{ fontSize: 22, fontWeight: 700, fontFamily: "'Playfair Display', serif", color: "#4CAF50" }}>
              {todayCompleted}/{practices.length}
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
        overflowX: "auto",
      }}>
        {tabs.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)} style={{
            flex: "1 0 auto", padding: "8px 6px", borderRadius: 8,
            background: tab === t.id ? "rgba(199,123,48,0.15)" : "transparent",
            border: tab === t.id ? "1px solid rgba(199,123,48,0.2)" : "1px solid transparent",
            color: tab === t.id ? "#FFD700" : "#8B7355",
            fontSize: 11, cursor: "pointer", transition: "all 0.3s",
            fontWeight: tab === t.id ? 700 : 400, whiteSpace: "nowrap",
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

            {practices.map(pr => {
              const streak = getStreak(pr.id);
              const todayLog = logs[today()]?.[pr.id] || { done: false, count: 0 };
              const expanded = expandedCard === pr.id;
              return (
                <div key={pr.id} style={{
                  marginBottom: 12, borderRadius: 16, overflow: "hidden",
                  background: todayLog.done
                    ? "linear-gradient(135deg, rgba(76,175,80,0.08), rgba(199,123,48,0.06))"
                    : "rgba(255,255,255,0.03)",
                  border: `1px solid ${todayLog.done ? "rgba(76,175,80,0.2)" : "rgba(199,123,48,0.1)"}`,
                  transition: "all 0.3s",
                }}>
                  <div style={{
                    display: "flex", alignItems: "center", gap: 12, padding: "14px 16px", cursor: "pointer",
                  }} onClick={() => setExpandedCard(expanded ? null : pr.id)}>
                    <div style={{
                      width: 46, height: 46, borderRadius: 12,
                      background: `linear-gradient(135deg, ${pr.color}33, ${pr.color}11)`,
                      display: "flex", alignItems: "center", justifyContent: "center",
                      fontSize: 24, border: `1px solid ${pr.color}44`,
                    }}>{pr.icon}</div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 15, fontWeight: 700, color: "#E8D5B5", marginBottom: 2 }}>{pr.name}</div>
                      <div style={{ fontSize: 12, color: "#8B7355" }}>
                        {todayLog.count}/{pr.target} {pr.unit} · {streak > 0 ? `🔥 ${streak}d streak` : "No streak yet"}
                      </div>
                    </div>
                    <button onClick={e => { e.stopPropagation(); togglePractice(pr.id); }} style={{
                      width: 38, height: 38, borderRadius: 10,
                      background: todayLog.done ? "linear-gradient(135deg, #4CAF50, #388E3C)" : "rgba(255,255,255,0.06)",
                      border: todayLog.done ? "none" : "1px solid rgba(199,123,48,0.2)",
                      color: "#FFF", fontSize: 20, cursor: "pointer",
                      display: "flex", alignItems: "center", justifyContent: "center",
                      transition: "all 0.3s",
                    }}>{todayLog.done ? "✓" : "○"}</button>
                  </div>

                  {expanded && (
                    <div style={{
                      padding: "0 16px 16px", borderTop: "1px solid rgba(199,123,48,0.08)",
                      animation: "fadeIn 0.2s ease",
                    }}>
                      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 18, padding: "16px 0" }}>
                        <button onClick={() => updateCount(pr.id, -1)} style={{
                          width: 40, height: 40, borderRadius: "50%",
                          background: "rgba(199,123,48,0.15)", border: "1px solid rgba(199,123,48,0.2)",
                          color: "#C77B30", fontSize: 22, cursor: "pointer",
                          display: "flex", alignItems: "center", justifyContent: "center",
                        }}>−</button>
                        <div style={{ textAlign: "center" }}>
                          <div style={{
                            fontSize: 36, fontWeight: 700, fontFamily: "'Playfair Display', serif",
                            color: todayLog.count >= pr.target ? "#4CAF50" : "#E8D5B5",
                          }}>{todayLog.count}</div>
                          <div style={{ fontSize: 11, color: "#8B7355" }}>of {pr.target} {pr.unit}</div>
                        </div>
                        <button onClick={() => updateCount(pr.id, 1)} style={{
                          width: 40, height: 40, borderRadius: "50%",
                          background: "linear-gradient(135deg, #C77B30, #8B5E3C)",
                          border: "none", color: "#FFF", fontSize: 22, cursor: "pointer",
                          display: "flex", alignItems: "center", justifyContent: "center",
                        }}>+</button>
                      </div>
                      <div style={{ display: "flex", gap: 6, justifyContent: "center", marginBottom: 12 }}>
                        {[1, 5, 10, 27].filter(n => n <= pr.target).map(n => (
                          <button key={n} onClick={() => updateCount(pr.id, n)} style={{
                            padding: "5px 14px", borderRadius: 6,
                            background: "rgba(199,123,48,0.1)", border: "1px solid rgba(199,123,48,0.15)",
                            color: "#C77B30", fontSize: 12, cursor: "pointer",
                          }}>+{n}</button>
                        ))}
                      </div>
                      <div style={{ height: 4, background: "rgba(255,255,255,0.06)", borderRadius: 2, marginBottom: 8 }}>
                        <div style={{
                          height: "100%", borderRadius: 2,
                          width: `${Math.min((todayLog.count / pr.target) * 100, 100)}%`,
                          background: `linear-gradient(90deg, ${pr.color}, #FFD700)`,
                          transition: "width 0.4s ease",
                        }} />
                      </div>
                      <MilestoneBar streak={streak} milestones={milestones} />
                      <div style={{ marginTop: 10 }}>
                        <div style={{ fontSize: 10, color: "#8B7355", marginBottom: 4, letterSpacing: 1 }}>LAST 35 DAYS</div>
                        <CalendarHeatmap logs={logs} practiceId={pr.id} />
                      </div>
                    </div>
                  )}
                </div>
              );
            })}

            <div style={{
              marginTop: 24, padding: 24, borderRadius: 16,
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
            <div style={{ marginBottom: 16 }}>
              <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: 22, margin: "0 0 4px", color: "#FFD700" }}>🔔 Daily Reminders</h2>
              <p style={{ fontSize: 13, color: "#8B7355", margin: 0 }}>Set alerts to keep your sadhana consistent.</p>
              {"Notification" in window && Notification.permission === "default" && (
                <button onClick={() => Notification.requestPermission()} style={{
                  marginTop: 10, padding: "8px 18px", borderRadius: 8,
                  background: "linear-gradient(135deg, #C77B30, #8B5E3C)",
                  border: "none", color: "#FFF", fontSize: 13, cursor: "pointer",
                }}>Enable Browser Notifications</button>
              )}
            </div>
            <AlertManager alerts={alerts} setAlerts={setAlerts} practices={practices} />
          </div>
        )}

        {tab === "rewards" && (
          <div>
            <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: 22, margin: "0 0 4px", color: "#FFD700" }}>🎁 Milestone Rewards</h2>
            <p style={{ fontSize: 13, color: "#8B7355", margin: "0 0 16px" }}>Configure your own streak rewards.</p>
            <MilestoneEditor milestones={milestones} setMilestones={setMilestones} />
          </div>
        )}

        {tab === "manage" && (
          <div>
            <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: 22, margin: "0 0 4px", color: "#FFD700" }}>⚙️ Manage Practices</h2>
            <p style={{ fontSize: 13, color: "#8B7355", margin: "0 0 16px" }}>Add, edit or remove your sadhana practices.</p>
            <PracticeManager practices={practices} setPractices={setPractices} />
          </div>
        )}

        {tab === "trophies" && (
          <div>
            <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: 22, margin: "0 0 4px", color: "#FFD700" }}>🏆 Your Achievements</h2>
            <p style={{ fontSize: 13, color: "#8B7355", margin: "0 0 16px" }}>Trophies earned across all practices.</p>
            {practices.map(pr => {
              const streak = getStreak(pr.id);
              const nextM = milestones.find(m => m.days > streak);
              return (
                <div key={pr.id} style={{
                  marginBottom: 16, padding: 16, borderRadius: 14,
                  background: "rgba(255,255,255,0.03)", border: "1px solid rgba(199,123,48,0.1)",
                }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
                    <span style={{ fontSize: 22 }}>{pr.icon}</span>
                    <span style={{ fontWeight: 700, fontSize: 15 }}>{pr.name}</span>
                    <span style={{ marginLeft: "auto", fontSize: 14, color: "#C77B30" }}>🔥 {streak}d</span>
                  </div>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                    {milestones.map((m, i) => {
                      const unlocked = streak >= m.days;
                      return (
                        <div key={i} style={{
                          padding: "8px 14px", borderRadius: 10,
                          background: unlocked ? "linear-gradient(135deg, rgba(199,123,48,0.15), rgba(255,215,0,0.08))" : "rgba(255,255,255,0.03)",
                          border: `1px solid ${unlocked ? "rgba(255,215,0,0.25)" : "rgba(255,255,255,0.05)"}`,
                          opacity: unlocked ? 1 : 0.3, textAlign: "center", minWidth: 72,
                        }}>
                          <div style={{ fontSize: 24, marginBottom: 4 }}>{m.gift.split(" ")[0]}</div>
                          <div style={{ fontSize: 10, color: unlocked ? "#FFD700" : "#666" }}>Day {m.days}</div>
                        </div>
                      );
                    })}
                  </div>
                  {nextM && <div style={{ marginTop: 10, fontSize: 12, color: "#8B7355" }}>Next: {nextM.gift} — {nextM.days - streak} days away</div>}
                </div>
              );
            })}
            <div style={{
              marginTop: 8, padding: 24, borderRadius: 14, textAlign: "center",
              background: "linear-gradient(135deg, rgba(199,123,48,0.08), rgba(139,94,60,0.04))",
              border: "1px solid rgba(199,123,48,0.15)",
            }}>
              <div style={{ fontSize: 40, fontFamily: "'Playfair Display', serif", fontWeight: 700, background: "linear-gradient(135deg, #C77B30, #FFD700)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
                {earnedGifts.length}
              </div>
              <div style={{ fontSize: 13, color: "#8B7355", marginTop: 4 }}>
                Total Trophies · {Object.keys(logs).length} Days Logged
              </div>
            </div>
          </div>
        )}
      </main>

      <GiftPopup milestone={popup} onClose={() => setPopup(null)} />
    </div>
  );
}
