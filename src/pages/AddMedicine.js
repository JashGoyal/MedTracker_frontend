import { useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";
import { toast } from "react-toastify";

function getStatus(date) {
  if (!date) return null;
  const diff = (new Date(date) - new Date()) / (1000 * 60 * 60 * 24);
  if (diff <= 0) return "Expired";
  if (diff <= 7) return "Soon";
  return "Safe";
}

function AddMedicine() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", batchNumber: "", quantity: "", expiryDate: "" });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.quantity || !form.expiryDate) {
      toast.error("Please fill in required fields");
      return;
    }
    try {
      setLoading(true);
      await API.post("/medicines", form);
      toast.success(`${form.name} added to inventory!`);
      navigate("/medicines");
    } catch {
      toast.error("Failed to add medicine");
    } finally {
      setLoading(false);
    }
  };

  const status = getStatus(form.expiryDate);
  const statusColors = { Safe: "#10b981", Soon: "#f59e0b", Expired: "#ef4444" };
  const statusColor = status ? statusColors[status] : "#475569";

  return (
    <div className="mesh-bg" style={{ minHeight: "100vh", padding: "32px 36px" }}>

      {/* Header */}
      <div className="fade-up-1" style={{ marginBottom: 32 }}>
        <button
          onClick={() => navigate("/medicines")}
          style={{ display: "flex", alignItems: "center", gap: 7, color: "var(--text-muted)", background: "none", border: "none", cursor: "pointer", marginBottom: 16, fontFamily: "'DM Sans',sans-serif", fontSize: "0.85rem", padding: 0 }}
        >
          <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
            <path d="M19 12H5M12 19l-7-7 7-7" />
          </svg>
          Back to Medicines
        </button>
        <p style={{ fontSize: "0.72rem", fontFamily: "'Syne',sans-serif", fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: "var(--text-muted)", marginBottom: 6 }}>
          Inventory
        </p>
        <h1 style={{ fontSize: "1.9rem", fontWeight: 800, letterSpacing: "-0.02em" }}>Add Medicine</h1>
        <p style={{ color: "var(--text-muted)", fontSize: "0.85rem", marginTop: 4 }}>
          Register a new medicine to your pharmacy inventory
        </p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 380px", gap: 24, alignItems: "start" }}>

        {/* Form */}
        <div className="glass-card fade-up-2" style={{ padding: 32 }}>
          <form onSubmit={handleSubmit}>
            {/* Row 1 */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, marginBottom: 20 }}>
              <div>
                <label className="form-label">
                  Medicine Name <span style={{ color: "#ef4444" }}>*</span>
                </label>
                <input
                  className="med-input"
                  placeholder="e.g. Paracetamol 500mg"
                  value={form.name}
                  onChange={e => setForm({ ...form, name: e.target.value })}
                />
              </div>
              <div>
                <label className="form-label">Batch Number</label>
                <input
                  className="med-input"
                  placeholder="e.g. BT-2024-001"
                  value={form.batchNumber}
                  onChange={e => setForm({ ...form, batchNumber: e.target.value })}
                />
              </div>
            </div>

            {/* Row 2 */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, marginBottom: 20 }}>
              <div>
                <label className="form-label">
                  Quantity <span style={{ color: "#ef4444" }}>*</span>
                </label>
                <input
                  className="med-input"
                  type="number"
                  min="1"
                  placeholder="e.g. 100"
                  value={form.quantity}
                  onChange={e => setForm({ ...form, quantity: e.target.value })}
                />
              </div>
              <div>
                <label className="form-label">
                  Expiry Date <span style={{ color: "#ef4444" }}>*</span>
                </label>
                <input
                  className="med-input"
                  type="date"
                  value={form.expiryDate}
                  onChange={e => setForm({ ...form, expiryDate: e.target.value })}
                  style={form.expiryDate && status === "Expired" ? { borderColor: "rgba(239,68,68,0.5)" } : {}}
                />
                {form.expiryDate && (
                  <p style={{ fontSize: "0.73rem", marginTop: 5, color: statusColor, fontFamily: "'Syne',sans-serif", fontWeight: 600 }}>
                    {status === "Expired" ? "⚠ This date is already past" :
                     status === "Soon" ? "⚠ Expires within 7 days" :
                     "✓ Expiry date looks good"}
                  </p>
                )}
              </div>
            </div>

            <div className="divider" style={{ margin: "24px 0" }} />

            <div style={{ display: "flex", gap: 12 }}>
              <button
                type="button"
                onClick={() => navigate("/medicines")}
                className="btn-ghost"
                style={{ padding: "12px 24px", fontSize: "0.9rem", fontFamily: "'Syne',sans-serif", fontWeight: 600 }}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="btn-primary"
                style={{ flex: 1, padding: "12px", fontSize: "0.9rem" }}
              >
                {loading ? (
                  <span style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
                    <svg className="spin-slow" width="15" height="15" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                      <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4" />
                    </svg>
                    Adding...
                  </span>
                ) : "Add to Inventory"}
              </button>
            </div>
          </form>
        </div>

        {/* Preview card */}
        <div className="fade-up-3">
          <p style={{ fontSize: "0.72rem", fontFamily: "'Syne',sans-serif", fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: "var(--text-muted)", marginBottom: 12 }}>
            Preview
          </p>
          <div className="med-card" style={{ padding: 24 }}>
            {/* Color strip based on status */}
            <div style={{ height: 3, background: statusColor, borderRadius: 2, marginBottom: 20, transition: "background 0.3s" }} />

            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16 }}>
              <h3 style={{
                fontFamily: "'Syne',sans-serif", fontWeight: 700, fontSize: "1.05rem",
                color: form.name ? "var(--text-primary)" : "var(--text-muted)",
                maxWidth: "70%"
              }}>
                {form.name || "Medicine Name"}
              </h3>
              {status && (
                <span className={`badge badge-${status.toLowerCase()}`}>{status}</span>
              )}
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
              {[
                {
                  label: "Batch",
                  value: form.batchNumber || "—",
                  icon: <svg width="13" height="13" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v2"/></svg>
                },
                {
                  label: "Quantity",
                  value: form.quantity || "—",
                  icon: <svg width="13" height="13" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path d="M20 7H4a2 2 0 00-2 2v6a2 2 0 002 2h16a2 2 0 002-2V9a2 2 0 00-2-2z"/><circle cx="12" cy="12" r="2"/></svg>
                },
                {
                  label: "Expiry",
                  value: form.expiryDate ? new Date(form.expiryDate).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "—",
                  icon: <svg width="13" height="13" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
                },
                {
                  label: "Time Left",
                  value: form.expiryDate ? (() => {
                    const d = Math.ceil((new Date(form.expiryDate) - new Date()) / (1000 * 60 * 60 * 24));
                    if (d < 0) return `${Math.abs(d)}d overdue`;
                    if (d === 0) return "Expires today";
                    return `${d} days`;
                  })() : "—",
                  icon: <svg width="13" height="13" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15 15"/></svg>
                },
              ].map(item => (
                <div key={item.label} style={{ background: "rgba(255,255,255,0.03)", borderRadius: 10, padding: "10px 12px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 5, color: "var(--text-muted)", marginBottom: 4 }}>
                    {item.icon}
                    <span style={{ fontSize: "0.68rem", fontFamily: "'Syne',sans-serif", fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase" }}>
                      {item.label}
                    </span>
                  </div>
                  <p style={{ fontFamily: "'Syne',sans-serif", fontWeight: 700, fontSize: "0.88rem", color: "var(--text-primary)" }}>
                    {item.value}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Tips */}
          <div style={{ marginTop: 16, background: "rgba(59,130,246,0.06)", border: "1px solid rgba(59,130,246,0.15)", borderRadius: 12, padding: 16 }}>
            <p style={{ fontSize: "0.75rem", fontFamily: "'Syne',sans-serif", fontWeight: 700, color: "#93c5fd", marginBottom: 8 }}>
              💡 Tips
            </p>
            <ul style={{ fontSize: "0.78rem", color: "var(--text-muted)", lineHeight: 1.8, paddingLeft: 14 }}>
              <li>Batch numbers help track recalls</li>
              <li>You'll get alerts 7 days before expiry</li>
              <li>Low stock warning triggers at 10 units</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AddMedicine;
