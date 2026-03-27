import { useState } from "react";
import API from "../services/api";
import { useNavigate, Link } from "react-router-dom";
import { toast } from "react-toastify";

function Register() {
  const [form, setForm] = useState({ name: "", email: "", password: "", confirm: "" });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.password) {
      toast.error("Please fill in all fields");
      return;
    }
    if (form.password !== form.confirm) {
      toast.error("Passwords do not match");
      return;
    }
    if (form.password.length < 6) {
      toast.error("Password must be at least 6 characters");
      return;
    }
    try {
      setLoading(true);
      await API.post("/auth/register", {
        name: form.name,
        email: form.email,
        password: form.password,
      });
      toast.success("Account created! Please sign in.");
      navigate("/login");
    } catch {
      toast.error("Registration failed. Email may already be in use.");
    } finally {
      setLoading(false);
    }
  };

  const strength = (() => {
    const p = form.password;
    if (!p) return 0;
    let s = 0;
    if (p.length >= 6) s++;
    if (p.length >= 10) s++;
    if (/[A-Z]/.test(p)) s++;
    if (/[0-9]/.test(p)) s++;
    if (/[^a-zA-Z0-9]/.test(p)) s++;
    return s;
  })();
  const strengthColor = ["#475569", "#ef4444", "#f59e0b", "#f59e0b", "#10b981", "#10b981"][strength];
  const strengthLabel = ["", "Weak", "Fair", "Good", "Strong", "Strong"][strength];

  return (
    <div
      className="mesh-bg"
      style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: "24px" }}
    >
      <div style={{
        position: "fixed", right: 0, top: 0, bottom: 0, width: "40%",
        background: "radial-gradient(ellipse 80% 80% at 80% 50%, rgba(6,182,212,0.06) 0%, transparent 70%)",
        pointerEvents: "none"
      }} />

      <div style={{ width: "100%", maxWidth: 420 }} className="fade-up-1">
        <div style={{ textAlign: "center", marginBottom: 36 }}>
          <div style={{
            width: 52, height: 52,
            background: "linear-gradient(135deg,#3b82f6,#06b6d4)",
            borderRadius: 14,
            display: "flex", alignItems: "center", justifyContent: "center",
            margin: "0 auto 14px",
            boxShadow: "0 8px 28px rgba(59,130,246,0.3)",
          }}>
            <svg width="24" height="24" fill="none" viewBox="0 0 24 24" stroke="white" strokeWidth="2.5">
              <path d="M16 21v-2a4 4 0 00-4-4H6a4 4 0 00-4 4v2M12 11a4 4 0 100-8 4 4 0 000 8zM20 8v6M23 11h-6" />
            </svg>
          </div>
          <h1 style={{ fontSize: "1.7rem", fontWeight: 800, letterSpacing: "-0.02em", marginBottom: 6 }}>
            Create Account
          </h1>
          <p style={{ color: "var(--text-muted)", fontSize: "0.87rem" }}>
            Set up your MedTracker workspace
          </p>
        </div>

        <div className="glass-card" style={{ padding: 32 }}>
          <form onSubmit={handleRegister}>
            <div style={{ marginBottom: 18 }}>
              <label className="form-label">Full Name</label>
              <input
                className="med-input"
                placeholder="Dr. Jane Smith"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </div>

            <div style={{ marginBottom: 18 }}>
              <label className="form-label">Email Address</label>
              <input
                className="med-input"
                type="email"
                placeholder="you@pharmacy.com"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>

            <div style={{ marginBottom: 10 }}>
              <label className="form-label">Password</label>
              <input
                className="med-input"
                type="password"
                placeholder="Min. 6 characters"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
              />
            </div>

            {/* Password strength */}
            {form.password.length > 0 && (
              <div style={{ marginBottom: 18 }}>
                <div style={{ display: "flex", gap: 4, marginBottom: 5 }}>
                  {[1, 2, 3, 4, 5].map((i) => (
                    <div key={i} style={{
                      flex: 1, height: 3, borderRadius: 2,
                      background: i <= strength ? strengthColor : "var(--border)",
                      transition: "background 0.3s"
                    }} />
                  ))}
                </div>
                <p style={{ fontSize: "0.72rem", color: strengthColor, fontFamily: "'Syne',sans-serif", fontWeight: 600 }}>
                  {strengthLabel}
                </p>
              </div>
            )}

            <div style={{ marginBottom: 28 }}>
              <label className="form-label">Confirm Password</label>
              <input
                className="med-input"
                type="password"
                placeholder="Repeat password"
                value={form.confirm}
                onChange={(e) => setForm({ ...form, confirm: e.target.value })}
                style={form.confirm && form.confirm !== form.password
                  ? { borderColor: "rgba(239,68,68,0.5)" } : {}}
              />
              {form.confirm && form.confirm !== form.password && (
                <p style={{ color: "#f87171", fontSize: "0.75rem", marginTop: 5 }}>Passwords don't match</p>
              )}
            </div>

            <button
              type="submit"
              className="btn-primary"
              disabled={loading}
              style={{ width: "100%", padding: "13px", fontSize: "0.95rem" }}
            >
              {loading ? (
                <span style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
                  <svg className="spin-slow" width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                    <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4" />
                  </svg>
                  Creating account...
                </span>
              ) : "Create Account"}
            </button>
          </form>

          <p style={{ textAlign: "center", marginTop: 20, color: "var(--text-muted)", fontSize: "0.85rem" }}>
            Already have an account?{" "}
            <Link to="/login" style={{ color: "var(--accent-blue)", textDecoration: "none", fontWeight: 600 }}>
              Sign In
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Register;
