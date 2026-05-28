import { useState, useEffect, useCallback } from "react";
import {
  IconLayoutDashboard, IconUsers, IconClipboardList, IconStethoscope,
  IconHeart, IconChevronRight, IconArrowLeft, IconRobot,
  IconActivity, IconHeartRateMonitor, IconThermometer, IconLungs,
  IconCircle, IconCircleCheck, IconAlertTriangle, IconAlertCircle,
  IconInfoCircle, IconBell, IconLoader2
} from "@tabler/icons-react";

const API_BASE = "";

const api = {
  getPatients:   () => fetch(`${API_BASE}/api/patients`).then(r => r.json()),
  getTasks:      () => fetch(`${API_BASE}/api/tasks`).then(r => r.json()),
  getStaff:      () => fetch(`${API_BASE}/api/staff`).then(r => r.json()),
  getAlerts:     () => fetch(`${API_BASE}/api/alerts`).then(r => r.json()),
  toggleTask:    (id) => fetch(`${API_BASE}/api/tasks/${id}/toggle`, { method: "PUT" }).then(r => r.json()),
  getPatient:    (id) => fetch(`${API_BASE}/api/patients/${id}`).then(r => r.json()),
  addAlert:      (alert) => fetch(`${API_BASE}/api/alerts`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(alert) }).then(r => r.json()),
  askAI:         (patientId, question) => fetch(`${API_BASE}/api/ask-ai`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ patientId, question }) }).then(r => r.json()),
};

const statusColor = {
  stable:   { bg: "#EAF3DE", text: "#3B6D11", border: "#97C459" },
  alert:    { bg: "#FAEEDA", text: "#854F0B", border: "#EF9F27" },
  critical: { bg: "#FCEBEB", text: "#A32D2D", border: "#F09595" },
};
const priorityColor = {
  critical: { bg: "#FCEBEB", text: "#A32D2D" },
  high:     { bg: "#FAEEDA", text: "#854F0B" },
  medium:   { bg: "#E6F1FB", text: "#185FA5" },
  low:      { bg: "#EAF3DE", text: "#3B6D11" },
};
const staffStatusColor = {
  active: { bg: "#EAF3DE", text: "#3B6D11" },
  busy:   { bg: "#FAEEDA", text: "#854F0B" },
  off:    { bg: "#F1EFE8", text: "#5F5E5A" },
};
const alertTypeColor = {
  critical: { bg: "#FCEBEB", text: "#A32D2D", Icon: IconAlertTriangle },
  warning:  { bg: "#FAEEDA", text: "#854F0B", Icon: IconAlertCircle },
  info:     { bg: "#E6F1FB", text: "#185FA5", Icon: IconInfoCircle },
};

function Avatar({ initials, size = 36, color = "#E1F5EE", textColor = "#0F6E56" }) {
  return (
    <div style={{ width: size, height: size, borderRadius: "50%", background: color, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 500, fontSize: size * 0.33, color: textColor, flexShrink: 0 }}>
      {initials}
    </div>
  );
}

function Badge({ label, bg, text }) {
  return <span style={{ background: bg, color: text, fontSize: 11, fontWeight: 500, padding: "2px 8px", borderRadius: 20, whiteSpace: "nowrap" }}>{label}</span>;
}

function MetricCard({ icon: Icon, label, value, sub, color = "#185FA5", bg = "#E6F1FB" }) {
  return (
    <div style={{ background: "var(--color-background-secondary)", borderRadius: 10, padding: "14px 16px", display: "flex", flexDirection: "column", gap: 4 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <span style={{ background: bg, color, width: 30, height: 30, borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Icon size={16} stroke={2} />
        </span>
        <span style={{ fontSize: 12, color: "var(--color-text-secondary)" }}>{label}</span>
      </div>
      <div style={{ fontSize: 26, fontWeight: 500, color: "var(--color-text-primary)", lineHeight: 1 }}>{value}</div>
      {sub && <div style={{ fontSize: 11, color: "var(--color-text-tertiary)" }}>{sub}</div>}
    </div>
  );
}

function DashboardView({ patients, tasks, alerts, staff, onSelectPatient }) {
  const critical = patients.filter(p => p.status === "critical").length;
  const alertCount = patients.filter(p => p.status === "alert").length;
  const pendingTasks = tasks.filter(t => !t.done).length;
  const activeStaff = staff.filter(s => s.status !== "off").length;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(130px, 1fr))", gap: 12 }}>
        <MetricCard icon={IconUsers} label="Patients" value={patients.length} sub="in care today" />
        <MetricCard icon={IconAlertTriangle} label="Critical" value={critical} sub="need attention" color="#A32D2D" bg="#FCEBEB" />
        <MetricCard icon={IconBell} label="Alerts" value={alerts.length} sub="active" color="#854F0B" bg="#FAEEDA" />
        <MetricCard icon={IconClipboardList} label="Pending tasks" value={pendingTasks} sub="today" color="#0F6E56" bg="#E1F5EE" />
        <MetricCard icon={IconStethoscope} label="Staff on duty" value={activeStaff} sub="active now" color="#534AB7" bg="#EEEDFE" />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
        <div>
          <p style={{ fontSize: 13, fontWeight: 500, color: "var(--color-text-secondary)", marginBottom: 10 }}>Active alerts</p>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {alerts.slice(0, 3).map(a => {
              const c = alertTypeColor[a.type];
              const AlertIcon = c.Icon;
              return (
                <div key={a.id} style={{ background: c.bg, borderRadius: 8, padding: "10px 12px", display: "flex", gap: 10, alignItems: "flex-start" }}>
                  <AlertIcon size={16} color={c.text} style={{ marginTop: 1, flexShrink: 0 }} />
                  <div>
                    <p style={{ fontSize: 13, color: c.text, margin: 0, fontWeight: 500 }}>{a.message}</p>
                    <p style={{ fontSize: 11, color: c.text, margin: 0, opacity: 0.7 }}>{a.time}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div>
          <p style={{ fontSize: 13, fontWeight: 500, color: "var(--color-text-secondary)", marginBottom: 10 }}>Critical patients</p>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {patients.filter(p => p.status === "critical" || p.status === "alert").map(p => {
              const sc = statusColor[p.status];
              return (
                <div key={p.id} onClick={() => onSelectPatient(p)} style={{ background: "var(--color-background-primary)", border: "0.5px solid var(--color-border-tertiary)", borderRadius: 10, padding: "10px 12px", display: "flex", alignItems: "center", gap: 10, cursor: "pointer" }}>
                  <Avatar initials={p.avatar} size={34} color={sc.bg} textColor={sc.text} />
                  <div style={{ flex: 1 }}>
                    <p style={{ margin: 0, fontSize: 13, fontWeight: 500, color: "var(--color-text-primary)" }}>{p.name}</p>
                    <p style={{ margin: 0, fontSize: 11, color: "var(--color-text-secondary)" }}>{p.room} · {p.condition}</p>
                  </div>
                  <Badge label={p.status} bg={sc.bg} text={sc.text} />
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

function PatientsView({ patients, onSelectPatient }) {
  const [filter, setFilter] = useState("all");
  const filtered = filter === "all" ? patients : patients.filter(p => p.status === filter);
  return (
    <div>
      <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
        {["all", "stable", "alert", "critical"].map(s => (
          <button key={s} onClick={() => setFilter(s)} style={{ fontSize: 12, padding: "5px 14px", borderRadius: 20, border: filter === s ? "none" : "0.5px solid var(--color-border-secondary)", background: filter === s ? "var(--color-text-primary)" : "transparent", color: filter === s ? "var(--color-background-primary)" : "var(--color-text-secondary)", cursor: "pointer" }}>
            {s.charAt(0).toUpperCase() + s.slice(1)}
          </button>
        ))}
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {filtered.map(p => {
          const sc = statusColor[p.status];
          return (
            <div key={p.id} onClick={() => onSelectPatient(p)} style={{ background: "var(--color-background-primary)", border: "0.5px solid var(--color-border-tertiary)", borderRadius: 12, padding: "14px 16px", display: "flex", alignItems: "center", gap: 14, cursor: "pointer" }}>
              <Avatar initials={p.avatar} size={42} color={sc.bg} textColor={sc.text} />
              <div style={{ flex: 1 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 3 }}>
                  <span style={{ fontSize: 15, fontWeight: 500, color: "var(--color-text-primary)" }}>{p.name}</span>
                  <Badge label={p.status} bg={sc.bg} text={sc.text} />
                </div>
                <p style={{ margin: 0, fontSize: 12, color: "var(--color-text-secondary)" }}>{p.room} · Age {p.age} · {p.condition}</p>
              </div>
              <div style={{ textAlign: "right" }}>
                <p style={{ margin: 0, fontSize: 12, color: "var(--color-text-secondary)" }}>Nurse</p>
                <p style={{ margin: 0, fontSize: 13, color: "var(--color-text-primary)", fontWeight: 500 }}>{p.nurse}</p>
              </div>
              <IconChevronRight size={18} color="var(--color-text-tertiary)" />
            </div>
          );
        })}
      </div>
    </div>
  );
}

function PatientDetailView({ patient, tasks, onBack, onAskAI }) {
  const [aiQuestion, setAiQuestion] = useState("");
  const [aiAnswer, setAiAnswer] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const patientTasks = tasks.filter(t => t.patientId === patient.id);
  const sc = statusColor[patient.status];

  const handleAsk = async () => {
    if (!aiQuestion.trim()) return;
    setAiLoading(true);
    setAiAnswer("");
    try {
      const res = await onAskAI(patient.id, aiQuestion);
      setAiAnswer(res.answer);
    } catch {
      setAiAnswer("AI assistant is temporarily unavailable. Please consult the attending physician.");
    }
    setAiLoading(false);
  };

  return (
    <div>
      <button onClick={onBack} style={{ display: "flex", alignItems: "center", gap: 6, background: "none", border: "none", color: "var(--color-text-secondary)", cursor: "pointer", fontSize: 13, marginBottom: 16, padding: 0 }}>
        <IconArrowLeft size={16} /> Back to patients
      </button>

      <div style={{ background: "var(--color-background-primary)", border: "0.5px solid var(--color-border-tertiary)", borderRadius: 14, padding: "18px 20px", marginBottom: 16 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 16 }}>
          <Avatar initials={patient.avatar} size={52} color={sc.bg} textColor={sc.text} />
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <span style={{ fontSize: 18, fontWeight: 500, color: "var(--color-text-primary)" }}>{patient.name}</span>
              <Badge label={patient.status} bg={sc.bg} text={sc.text} />
            </div>
            <p style={{ margin: 0, fontSize: 13, color: "var(--color-text-secondary)" }}>{patient.room} · Age {patient.age} · {patient.condition}</p>
            <p style={{ margin: 0, fontSize: 12, color: "var(--color-text-tertiary)" }}>Assigned nurse: {patient.nurse} · Updated {patient.lastUpdate}</p>
          </div>
        </div>

        <p style={{ fontSize: 12, fontWeight: 500, color: "var(--color-text-secondary)", marginBottom: 10 }}>Current vitals</p>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 10 }}>
          {[
            { label: "Blood pressure", value: patient.vitals.bp, unit: "mmHg", icon: IconActivity },
            { label: "Heart rate",     value: patient.vitals.hr, unit: "bpm",  icon: IconHeartRateMonitor },
            { label: "Temperature",    value: patient.vitals.temp, unit: "°C", icon: IconThermometer },
            { label: "O2 saturation",  value: patient.vitals.o2, unit: "%",    icon: IconLungs },
          ].map(v => {
            const VIcon = v.icon;
            return (
              <div key={v.label} style={{ background: "var(--color-background-secondary)", borderRadius: 8, padding: "10px 12px" }}>
                <VIcon size={16} color="var(--color-text-secondary)" />
                <p style={{ margin: "4px 0 0", fontSize: 20, fontWeight: 500, color: "var(--color-text-primary)" }}>{v.value}<span style={{ fontSize: 11, color: "var(--color-text-secondary)", marginLeft: 3 }}>{v.unit}</span></p>
                <p style={{ margin: 0, fontSize: 11, color: "var(--color-text-tertiary)" }}>{v.label}</p>
              </div>
            );
          })}
        </div>
      </div>

      {patientTasks.length > 0 && (
        <div style={{ marginBottom: 16 }}>
          <p style={{ fontSize: 13, fontWeight: 500, color: "var(--color-text-secondary)", marginBottom: 8 }}>Care tasks</p>
          {patientTasks.map(t => {
            const pc = priorityColor[t.priority];
            return (
              <div key={t.id} style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 0", borderBottom: "0.5px solid var(--color-border-tertiary)" }}>
                {t.done ? <IconCircleCheck size={18} color="#3B6D11" /> : <IconCircle size={18} color="var(--color-text-tertiary)" />}
                <span style={{ flex: 1, fontSize: 13, color: t.done ? "var(--color-text-tertiary)" : "var(--color-text-primary)", textDecoration: t.done ? "line-through" : "none" }}>{t.text}</span>
                <Badge label={t.priority} bg={pc.bg} text={pc.text} />
                <span style={{ fontSize: 11, color: "var(--color-text-tertiary)" }}>{t.due}</span>
              </div>
            );
          })}
        </div>
      )}

      <div style={{ background: "var(--color-background-secondary)", borderRadius: 12, padding: "14px 16px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
          <IconRobot size={18} color="#534AB7" />
          <span style={{ fontSize: 13, fontWeight: 500, color: "var(--color-text-primary)" }}>AI clinical assistant</span>
          <Badge label="Powered by Claude" bg="#EEEDFE" text="#534AB7" />
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <input value={aiQuestion} onChange={e => setAiQuestion(e.target.value)} onKeyDown={e => e.key === "Enter" && handleAsk()} placeholder={`Ask about ${patient.name.split(" ")[0]}...`} style={{ flex: 1, fontSize: 13 }} />
          <button onClick={handleAsk} disabled={aiLoading || !aiQuestion.trim()} style={{ fontSize: 13, padding: "0 16px", borderRadius: 8, border: "0.5px solid var(--color-border-secondary)", background: "#534AB7", color: "#fff", cursor: aiLoading ? "default" : "pointer", opacity: aiLoading ? 0.6 : 1 }}>
            {aiLoading ? "..." : "Ask"}
          </button>
        </div>
        {aiAnswer && (
          <div style={{ marginTop: 12, background: "var(--color-background-primary)", borderRadius: 8, padding: "10px 14px", border: "0.5px solid #CECBF6" }}>
            <p style={{ margin: 0, fontSize: 13, color: "var(--color-text-primary)", lineHeight: 1.6 }}>{aiAnswer}</p>
          </div>
        )}
      </div>
    </div>
  );
}

function TasksView({ tasks, patients, onToggle }) {
  const pending = tasks.filter(t => !t.done);
  const done = tasks.filter(t => t.done);

  const TaskRow = ({ t }) => {
    const pc = priorityColor[t.priority];
    const patient = patients.find(p => p.id === t.patientId);
    return (
      <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 0", borderBottom: "0.5px solid var(--color-border-tertiary)" }}>
        <button onClick={() => onToggle(t.id)} style={{ background: "none", border: "none", cursor: "pointer", padding: 0, lineHeight: 0 }} aria-label={t.done ? "Mark as pending" : "Mark as done"}>
          {t.done ? <IconCircleCheck size={20} color="#3B6D11" /> : <IconCircle size={20} color="var(--color-text-tertiary)" />}
        </button>
        <div style={{ flex: 1 }}>
          <p style={{ margin: 0, fontSize: 13, color: t.done ? "var(--color-text-tertiary)" : "var(--color-text-primary)", textDecoration: t.done ? "line-through" : "none" }}>{t.text}</p>
          {patient && <p style={{ margin: 0, fontSize: 11, color: "var(--color-text-tertiary)" }}>{patient.name} · {patient.room}</p>}
        </div>
        <Badge label={t.priority} bg={pc.bg} text={pc.text} />
        <span style={{ fontSize: 12, color: "var(--color-text-secondary)", minWidth: 56, textAlign: "right" }}>{t.due}</span>
      </div>
    );
  };

  return (
    <div>
      <p style={{ fontSize: 13, fontWeight: 500, color: "var(--color-text-secondary)", marginBottom: 8 }}>Pending ({pending.length})</p>
      {pending.map(t => <TaskRow key={t.id} t={t} />)}
      {done.length > 0 && <>
        <p style={{ fontSize: 13, fontWeight: 500, color: "var(--color-text-secondary)", marginTop: 20, marginBottom: 8 }}>Completed ({done.length})</p>
        {done.map(t => <TaskRow key={t.id} t={t} />)}
      </>}
    </div>
  );
}

function StaffView({ staff }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      {staff.map(s => {
        const sc = staffStatusColor[s.status];
        return (
          <div key={s.id} style={{ background: "var(--color-background-primary)", border: "0.5px solid var(--color-border-tertiary)", borderRadius: 12, padding: "14px 16px", display: "flex", alignItems: "center", gap: 14 }}>
            <Avatar initials={s.avatar} size={42} color={sc.bg} textColor={sc.text} />
            <div style={{ flex: 1 }}>
              <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                <span style={{ fontSize: 15, fontWeight: 500, color: "var(--color-text-primary)" }}>{s.name}</span>
                <Badge label={s.status} bg={sc.bg} text={sc.text} />
              </div>
              <p style={{ margin: 0, fontSize: 12, color: "var(--color-text-secondary)" }}>{s.role} · {s.shift} shift</p>
            </div>
            <div style={{ textAlign: "right" }}>
              <p style={{ margin: 0, fontSize: 22, fontWeight: 500, color: "var(--color-text-primary)" }}>{s.patients}</p>
              <p style={{ margin: 0, fontSize: 11, color: "var(--color-text-tertiary)" }}>patients</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default function App() {
  const [view, setView] = useState("dashboard");
  const [patients, setPatients] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [staff, setStaff] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const [p, t, s, a] = await Promise.all([
          api.getPatients(),
          api.getTasks(),
          api.getStaff(),
          api.getAlerts()
        ]);
        setPatients(p);
        setTasks(t);
        setStaff(s);
        setAlerts(a);
      } catch (err) {
        setError("Failed to load data. Make sure the backend is running on http://localhost:4000");
      }
      setLoading(false);
    })();
  }, []);

  const toggleTask = useCallback(async (id) => {
    try {
      await api.toggleTask(id);
      setTasks(prev => prev.map(t => t.id === id ? { ...t, done: !t.done } : t));
    } catch (err) {
      console.error("Failed to toggle task", err);
    }
  }, []);

  const handleSelectPatient = useCallback((p) => {
    setSelected(p);
    setView("patient-detail");
  }, []);

  const navItems = [
    { id: "dashboard", icon: IconLayoutDashboard, label: "Dashboard" },
    { id: "patients",  icon: IconUsers,             label: "Patients" },
    { id: "tasks",     icon: IconClipboardList,    label: "Tasks", badge: tasks.filter(t => !t.done).length },
    { id: "staff",     icon: IconStethoscope,       label: "Staff" },
  ];

  if (loading) return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: 400, color: "var(--color-text-secondary)", fontSize: 14 }}>
      <IconLoader2 size={24} style={{ marginRight: 10, animation: "spin 1s linear infinite" }} />
      Loading CareNest...
      <style>{`@keyframes spin { from { transform: rotate(0deg) } to { transform: rotate(360deg) } }`}</style>
    </div>
  );

  if (error) return (
    <div style={{ maxWidth: 720, margin: "40px auto", padding: 20, textAlign: "center" }}>
      <IconAlertTriangle size={40} color="#A32D4A" style={{ marginBottom: 16 }} />
      <h2 style={{ fontSize: 18, marginBottom: 8 }}>Connection Error</h2>
      <p style={{ color: "var(--color-text-secondary)", fontSize: 14, lineHeight: 1.6 }}>{error}</p>
      <p style={{ color: "var(--color-text-tertiary)", fontSize: 12, marginTop: 16 }}>
        Run: <code style={{ background: "#f0f0f0", padding: "2px 6px", borderRadius: 4 }}>npm run dev</code> to start both servers
      </p>
    </div>
  );

  const criticalCount = alerts.filter(a => a.type === "critical").length;

  return (
    <div style={{ fontFamily: "var(--font-sans)", maxWidth: 720, margin: "0 auto", padding: "0 16px" }}>
      <h2 className="sr-only">CareNest — Senior Care Management Platform</h2>

      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20, padding: "16px 0", borderBottom: "0.5px solid var(--color-border-tertiary)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 36, height: 36, borderRadius: 10, background: "#E1F5EE", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <IconHeart size={20} color="#0F6E56" />
          </div>
          <div>
            <p style={{ margin: 0, fontSize: 17, fontWeight: 500, color: "var(--color-text-primary)" }}>CareNest</p>
            <p style={{ margin: 0, fontSize: 11, color: "var(--color-text-tertiary)" }}>Senior Care Platform</p>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          {criticalCount > 0 && (
            <div style={{ position: "relative", cursor: "pointer" }} onClick={() => setView("dashboard")}>
              <IconBell size={22} color="var(--color-text-secondary)" />
              <span style={{ position: "absolute", top: -4, right: -4, background: "#E24B4A", color: "#fff", fontSize: 10, fontWeight: 500, width: 16, height: 16, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center" }}>{criticalCount}</span>
            </div>
          )}
          <Avatar initials="AN" size={34} color="#EEEDFE" textColor="#534AB7" />
        </div>
      </div>

      <nav style={{ display: "flex", gap: 4, marginBottom: 20 }} aria-label="Main navigation">
        {navItems.map(n => {
          const active = view === n.id || (view === "patient-detail" && n.id === "patients");
          const NavIcon = n.icon;
          return (
            <button key={n.id} onClick={() => { setView(n.id); setSelected(null); }} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 4, padding: "8px 4px", background: active ? "var(--color-background-secondary)" : "transparent", border: "none", borderRadius: 10, cursor: "pointer", position: "relative" }}>
              {n.badge > 0 && <span style={{ position: "absolute", top: 4, right: "calc(50% - 14px)", background: "#E24B4A", color: "#fff", fontSize: 10, fontWeight: 500, minWidth: 16, height: 16, borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center", padding: "0 4px" }}>{n.badge}</span>}
              <NavIcon size={20} color={active ? "#0F6E56" : "var(--color-text-secondary)"} />
              <span style={{ fontSize: 11, color: active ? "#0F6E56" : "var(--color-text-secondary)", fontWeight: active ? 500 : 400 }}>{n.label}</span>
            </button>
          );
        })}
      </nav>

      <div>
        {view === "dashboard"      && <DashboardView patients={patients} tasks={tasks} alerts={alerts} staff={staff} onSelectPatient={handleSelectPatient} />}
        {view === "patients"       && <PatientsView  patients={patients} onSelectPatient={handleSelectPatient} />}
        {view === "patient-detail" && selected && <PatientDetailView patient={selected} tasks={tasks} onBack={() => setView("patients")} onAskAI={api.askAI} />}
        {view === "tasks"          && <TasksView tasks={tasks} patients={patients} onToggle={toggleTask} />}
        {view === "staff"          && <StaffView staff={staff} />}
      </div>
    </div>
  );
}