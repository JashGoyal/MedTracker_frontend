import { useEffect, useState } from "react";
import API from "../services/api";
import {
  PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  AreaChart, Area,
} from "recharts";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";

const COLORS = {
  Expired: "#ef4444",
  Soon: "#f59e0b",
  Safe: "#10b981",
};

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div style={{
        background: "var(--bg-card)", border: "1px solid var(--border)",
        borderRadius: 10, padding: "10px 14px", fontSize: "0.82rem",
      }}>
        <p style={{ color: "var(--text-muted)", marginBottom: 4 }}>{label}</p>
        {payload.map((p, i) => (
          <p key={i} style={{ color: p.color || "#93c5fd", fontWeight: 600 }}>
            {p.name}: {p.value}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

function StatCard({ label, value, color, icon, delay, sublabel }) {
  return (
    <div className={`glass-card fade-up-${delay}`} style={{ padding: "24px 28px", position: "relative", overflow: "hidden" }}>
      <div style={{
        position: "absolute", top: -20, right: -20, width: 80, height: 80,
        borderRadius: "50%", background: `radial-gradient(circle, ${color}22, transparent 70%)`,
        pointerEvents: "none"
      }} />
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between" }}>
        <div>
          <p style={{ fontSize: "0.72rem", fontFamily: "'Syne',sans-serif", fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: "var(--text-muted)", marginBottom: 10 }}>
            {label}
          </p>
          <p className="stat-number" style={{ fontSize: "2.4rem", color }}>{value}</p>
          {sublabel && (
            <p style={{ fontSize: "0.75rem", color: "var(--text-muted)", marginTop: 4 }}>{sublabel}</p>
          )}
        </div>
        <div style={{
          width: 40, height: 40, borderRadius: 10,
          background: `${color}18`, border: `1px solid ${color}30`,
          display: "flex", alignItems: "center", justifyContent: "center",
          color
        }}>
          {icon}
        </div>
      </div>
      <div style={{ marginTop: 16, height: 2, borderRadius: 2, background: "var(--border)", overflow: "hidden" }}>
        <div style={{ height: "100%", background: color, width: `${Math.min(value * 10, 100)}%`, borderRadius: 2, transition: "width 1s ease" }} />
      </div>
    </div>
  );
}

function Dashboard() {
  const [medicines, setMedicines] = useState([]);
  const [mailing, setMailing] = useState(false);
  const navigate = useNavigate();

  useEffect(() => { fetchMedicines(); }, []);

  const fetchMedicines = async () => {
    try {
      const res = await API.get("/medicines");
      setMedicines(res.data);
    } catch { toast.error("Failed to load data"); }
  };

  const getStatus = (date) => {
    const diff = (new Date(date) - new Date()) / (1000 * 60 * 60 * 24);
    if (diff <= 0) return "Expired";
    if (diff <= 7) return "Soon";
    return "Safe";
  };

  const expired = medicines.filter(m => getStatus(m.expiryDate) === "Expired").length;
  const soon    = medicines.filter(m => getStatus(m.expiryDate) === "Soon").length;
  const safe    = medicines.filter(m => getStatus(m.expiryDate) === "Safe").length;
  const total   = medicines.length;

  const pieData = [
    { name: "Expired", value: expired },
    { name: "Soon",    value: soon },
    { name: "Safe",    value: safe },
  ].filter(d => d.value > 0);

  const barData = [
    { name: "Expired", value: expired, fill: "#ef4444" },
    { name: "Expiring", value: soon,   fill: "#f59e0b" },
    { name: "Safe",    value: safe,    fill: "#10b981" },
  ];

  const trendMap = {};
  medicines.forEach(m => {
    const d = new Date(m.expiryDate);
    const key = d.toLocaleString("default", { month: "short", year: "2-digit" });
    trendMap[key] = (trendMap[key] || 0) + 1;
  });
  const trendData = Object.entries(trendMap)
    .sort((a, b) => new Date("1 " + a[0]) - new Date("1 " + b[0]))
    .map(([name, value]) => ({ name, value }));

  const topMeds = [...medicines].sort((a, b) => b.quantity - a.quantity).slice(0, 5);

  const sendMail = async () => {
    try {
      setMailing(true);
      await API.get("/medicines/send-mail");
      toast.success("Expiry alert sent!");
    } catch {
      toast.error("Failed to send mail");
    } finally {
      setMailing(false);
    }
  };

  return (
    <div className="mesh-bg" style={{ minHeight: "100vh", padding: "32px 36px" }}>

      {/* Header */}
      <div className="fade-up-1" style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 36, flexWrap: "wrap", gap: 16 }}>
        <div>
          <p style={{ fontSize: "0.72rem", fontFamily: "'Syne',sans-serif", fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: "var(--text-muted)", marginBottom: 6 }}>
            Overview
          </p>
          <h1 style={{ fontSize: "1.9rem", fontWeight: 800, letterSpacing: "-0.02em" }}>
            Analytics Dashboard
          </h1>
          <p style={{ color: "var(--text-muted)", fontSize: "0.85rem", marginTop: 4 }}>
            {total} medicines tracked · Last updated just now
          </p>
        </div>

        <div style={{ display: "flex", gap: 10 }}>
          <button
            onClick={() => navigate("/add")}
            className="btn-ghost"
            style={{ padding: "9px 18px", fontSize: "0.85rem", display: "flex", alignItems: "center", gap: 7, fontFamily: "'Syne',sans-serif", fontWeight: 600 }}
          >
            <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
              <path d="M12 5v14M5 12h14" />
            </svg>
            Add Medicine
          </button>
          <button
            onClick={sendMail}
            disabled={mailing}
            className="btn-primary"
            style={{ padding: "9px 18px", fontSize: "0.85rem", display: "flex", alignItems: "center", gap: 7 }}
          >
            {mailing ? (
              <svg className="spin-slow" width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4" />
              </svg>
            ) : (
              <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                <polyline points="22,6 12,13 2,6" />
              </svg>
            )}
            {mailing ? "Sending..." : "Send Alerts"}
          </button>
        </div>
      </div>

      {/* Stat cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(200px,1fr))", gap: 16, marginBottom: 28 }}>
        <StatCard label="Total Medicines" value={total} color="#3b82f6" delay={2}
          sublabel="in inventory"
          icon={<svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path d="M19 3H5a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2V5a2 2 0 00-2-2z"/><path d="M12 8v8M8 12h8"/></svg>}
        />
        <StatCard label="Expired" value={expired} color="#ef4444" delay={3}
          sublabel="need removal"
          icon={<svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="9"/><path d="M12 8v4M12 16h.01"/></svg>}
        />
        <StatCard label="Expiring Soon" value={soon} color="#f59e0b" delay={4}
          sublabel="within 7 days"
          icon={<svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>}
        />
        <StatCard label="Safe Stock" value={safe} color="#10b981" delay={5}
          sublabel="fully stocked"
          icon={<svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path d="M22 11.08V12a10 10 0 11-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>}
        />
      </div>

      {/* Charts row 1 */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1.6fr", gap: 16, marginBottom: 16 }}>

        {/* Pie */}
        <div className="glass-card fade-up-3" style={{ padding: "24px" }}>
          <p style={{ fontFamily: "'Syne',sans-serif", fontWeight: 700, marginBottom: 4 }}>Status Distribution</p>
          <p style={{ color: "var(--text-muted)", fontSize: "0.78rem", marginBottom: 20 }}>Breakdown by expiry status</p>
          {pieData.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={pieData} dataKey="value" cx="50%" cy="50%" innerRadius={55} outerRadius={90} paddingAngle={3}>
                  {pieData.map((entry, i) => (
                    <Cell key={i} fill={COLORS[entry.name]} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
                <Legend
                  iconType="circle"
                  iconSize={8}
                  formatter={(v) => <span style={{ color: "var(--text-secondary)", fontSize: "0.8rem" }}>{v}</span>}
                />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div style={{ height: 220, display: "flex", alignItems: "center", justifyContent: "center", color: "var(--text-muted)", fontSize: "0.85rem" }}>
              No data yet
            </div>
          )}
        </div>

        {/* Area trend */}
        <div className="glass-card fade-up-4" style={{ padding: "24px" }}>
          <p style={{ fontFamily: "'Syne',sans-serif", fontWeight: 700, marginBottom: 4 }}>Expiry Timeline</p>
          <p style={{ color: "var(--text-muted)", fontSize: "0.78rem", marginBottom: 20 }}>Medicines expiring by month</p>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={trendData} margin={{ top: 5, right: 10, bottom: 0, left: -20 }}>
              <defs>
                <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(30,45,69,0.8)" />
              <XAxis dataKey="name" tick={{ fill: "var(--text-muted)", fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "var(--text-muted)", fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="value" name="Medicines" stroke="#3b82f6" strokeWidth={2} fill="url(#areaGrad)" dot={{ fill: "#3b82f6", r: 3 }} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Charts row 2 */}
      <div style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr", gap: 16, marginBottom: 16 }}>

        {/* Bar */}
        <div className="glass-card fade-up-5" style={{ padding: "24px" }}>
          <p style={{ fontFamily: "'Syne',sans-serif", fontWeight: 700, marginBottom: 4 }}>Status Comparison</p>
          <p style={{ color: "var(--text-muted)", fontSize: "0.78rem", marginBottom: 20 }}>Count by expiry category</p>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={barData} margin={{ top: 5, right: 10, bottom: 0, left: -20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(30,45,69,0.8)" vertical={false} />
              <XAxis dataKey="name" tick={{ fill: "var(--text-muted)", fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "var(--text-muted)", fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="value" name="Count" radius={[6, 6, 0, 0]}>
                {barData.map((entry, i) => (
                  <Cell key={i} fill={entry.fill} fillOpacity={0.85} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Top medicines by qty */}
        <div className="glass-card fade-up-6" style={{ padding: "24px" }}>
          <p style={{ fontFamily: "'Syne',sans-serif", fontWeight: 700, marginBottom: 4 }}>Top Stock</p>
          <p style={{ color: "var(--text-muted)", fontSize: "0.78rem", marginBottom: 18 }}>Highest quantity medicines</p>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {topMeds.length === 0 && (
              <p style={{ color: "var(--text-muted)", fontSize: "0.85rem" }}>No medicines yet</p>
            )}
            {topMeds.map((m, i) => {
              const maxQty = topMeds[0]?.quantity || 1;
              const pct = Math.round((m.quantity / maxQty) * 100);
              return (
                <div key={m._id}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5 }}>
                    <span style={{ fontSize: "0.83rem", color: "var(--text-secondary)" }}>
                      {i + 1}. {m.name}
                    </span>
                    <span style={{ fontSize: "0.83rem", fontFamily: "'Syne',sans-serif", fontWeight: 700, color: "var(--text-primary)" }}>
                      {m.quantity}
                    </span>
                  </div>
                  <div style={{ height: 4, background: "var(--border)", borderRadius: 2, overflow: "hidden" }}>
                    <div style={{
                      height: "100%", width: `${pct}%`,
                      background: "linear-gradient(90deg,#3b82f6,#06b6d4)",
                      borderRadius: 2, transition: "width 0.8s ease"
                    }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Recent expiry alerts */}
      {(expired > 0 || soon > 0) && (
        <div className="glass-card fade-up-6" style={{ padding: "20px 24px", borderColor: "rgba(245,158,11,0.25)", background: "rgba(245,158,11,0.03)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14 }}>
            <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#f59e0b", boxShadow: "0 0 8px #f59e0b" }} />
            <p style={{ fontFamily: "'Syne',sans-serif", fontWeight: 700, fontSize: "0.9rem" }}>
              Action Required
            </p>
          </div>
          <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
            {expired > 0 && (
              <div style={{ display: "flex", alignItems: "center", gap: 8, color: "#f87171", fontSize: "0.85rem" }}>
                <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                  <circle cx="12" cy="12" r="9"/><path d="M12 8v4M12 16h.01"/>
                </svg>
                {expired} medicine{expired > 1 ? "s" : ""} have expired — remove from inventory
              </div>
            )}
            {soon > 0 && (
              <div style={{ display: "flex", alignItems: "center", gap: 8, color: "#fbbf24", fontSize: "0.85rem" }}>
                <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                  <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/>
                  <line x1="12" y1="9" x2="12" y2="13"/>
                </svg>
                {soon} medicine{soon > 1 ? "s" : ""} expiring within 7 days — send alerts
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default Dashboard;
