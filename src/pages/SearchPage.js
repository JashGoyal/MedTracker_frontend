import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";

function getStatus(date) {
  const diff = (new Date(date) - new Date()) / (1000 * 60 * 60 * 24);
  if (diff <= 0) return ["Expired", "badge-expired"];
  if (diff <= 7) return ["Soon", "badge-soon"];
  return ["Safe", "badge-safe"];
}

function SearchPage() {
  const [query, setQuery] = useState("");
  const [all, setAll] = useState([]);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    inputRef.current?.focus();
    loadAll();
  }, []);

  const loadAll = async () => {
    try {
      setLoading(true);
      const res = await API.get("/medicines");
      setAll(res.data);
    } catch {} finally {
      setLoading(false);
    }
  };

  const results = query.trim().length > 0
    ? all.filter(m =>
        m.name.toLowerCase().includes(query.toLowerCase()) ||
        m.batchNumber?.toLowerCase().includes(query.toLowerCase())
      )
    : [];

  return (
    <div className="mesh-bg" style={{ minHeight: "100vh", padding: "32px 36px" }}>

      {/* Header */}
      <div className="fade-up-1" style={{ marginBottom: 32 }}>
        <p style={{ fontSize: "0.72rem", fontFamily: "'Syne',sans-serif", fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: "var(--text-muted)", marginBottom: 6 }}>
          Search
        </p>
        <h1 style={{ fontSize: "1.9rem", fontWeight: 800, letterSpacing: "-0.02em" }}>Find Medicines</h1>
        <p style={{ color: "var(--text-muted)", fontSize: "0.85rem", marginTop: 4 }}>
          {all.length} medicines in inventory
        </p>
      </div>

      {/* Search input */}
      <div className="fade-up-2" style={{ maxWidth: 600, marginBottom: 32 }}>
        <div style={{ position: "relative" }}>
          <svg width="17" height="17" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"
            style={{ position: "absolute", left: 16, top: "50%", transform: "translateY(-50%)", color: "var(--text-muted)", pointerEvents: "none" }}>
            <circle cx="10" cy="10" r="7" /><path d="M21 21l-4.35-4.35" />
          </svg>
          <input
            ref={inputRef}
            className="med-input"
            style={{ paddingLeft: 46, paddingRight: 16, fontSize: "1rem", borderRadius: 14, padding: "15px 16px 15px 46px" }}
            placeholder="Search by name or batch number..."
            value={query}
            onChange={e => setQuery(e.target.value)}
          />
          {query && (
            <button
              onClick={() => setQuery("")}
              style={{ position: "absolute", right: 14, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", color: "var(--text-muted)", display: "flex" }}
            >
              <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                <path d="M18 6L6 18M6 6l12 12" />
              </svg>
            </button>
          )}
        </div>
      </div>

      {/* Results */}
      {loading && (
        <div style={{ textAlign: "center", color: "var(--text-muted)", paddingTop: 40 }}>
          Loading inventory...
        </div>
      )}

      {!loading && query.trim() === "" && (
        <div className="fade-up-3">
          {/* Quick stats */}
          <p style={{ fontSize: "0.72rem", fontFamily: "'Syne',sans-serif", fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: "var(--text-muted)", marginBottom: 16 }}>
            Browse All
          </p>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px,1fr))", gap: 12 }}>
            {all.slice(0, 9).map((m, i) => {
              const [status, cls] = getStatus(m.expiryDate);
              return (
                <div
                  key={m._id}
                  className="glass-card"
                  style={{ padding: "16px 20px", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "space-between", animationDelay: `${i * 0.04}s` }}
                  onClick={() => navigate(`/medicines`)}
                >
                  <div>
                    <p style={{ fontFamily: "'Syne',sans-serif", fontWeight: 700, fontSize: "0.9rem", marginBottom: 3 }}>{m.name}</p>
                    <p style={{ color: "var(--text-muted)", fontSize: "0.75rem" }}>
                      Qty: {m.quantity} · {m.batchNumber || "No batch"}
                    </p>
                  </div>
                  <span className={`badge ${cls}`} style={{ flexShrink: 0 }}>{status}</span>
                </div>
              );
            })}
          </div>
          {all.length > 9 && (
            <button
              onClick={() => navigate("/medicines")}
              className="btn-ghost"
              style={{ marginTop: 16, padding: "10px 20px", fontSize: "0.85rem", fontFamily: "'Syne',sans-serif", fontWeight: 600 }}
            >
              View all {all.length} medicines →
            </button>
          )}
        </div>
      )}

      {!loading && query.trim().length > 0 && (
        <div className="fade-up-3">
          <p style={{ fontSize: "0.72rem", fontFamily: "'Syne',sans-serif", fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: "var(--text-muted)", marginBottom: 16 }}>
            {results.length} result{results.length !== 1 ? "s" : ""} for "{query}"
          </p>

          {results.length === 0 ? (
            <div style={{ textAlign: "center", paddingTop: 60 }}>
              <svg width="42" height="42" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5"
                style={{ margin: "0 auto 14px", display: "block", color: "var(--text-muted)" }}>
                <circle cx="10" cy="10" r="7" /><path d="M21 21l-4.35-4.35" /><path d="M8 10h4M10 8v4" />
              </svg>
              <p style={{ color: "var(--text-muted)", fontFamily: "'Syne',sans-serif", fontWeight: 600, marginBottom: 6 }}>
                No matches found
              </p>
              <p style={{ color: "var(--text-muted)", fontSize: "0.8rem" }}>
                Try a different name or batch number
              </p>
            </div>
          ) : (
            <div className="glass-card" style={{ overflow: "hidden" }}>
              <table className="med-table">
                <thead>
                  <tr>
                    <th>Medicine</th>
                    <th>Batch No.</th>
                    <th>Quantity</th>
                    <th>Expiry</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {results.map(m => {
                    const [status, cls] = getStatus(m.expiryDate);
                    return (
                      <tr key={m._id}>
                        <td>
                          <span style={{ fontFamily: "'Syne',sans-serif", fontWeight: 700, color: "var(--text-primary)", fontSize: "0.88rem" }}>
                            {/* Highlight match */}
                            {m.name.split(new RegExp(`(${query})`, "gi")).map((part, i) =>
                              part.toLowerCase() === query.toLowerCase()
                                ? <mark key={i} style={{ background: "rgba(59,130,246,0.25)", color: "#93c5fd", borderRadius: 3, padding: "0 2px" }}>{part}</mark>
                                : part
                            )}
                          </span>
                        </td>
                        <td>
                          <code style={{ background: "rgba(59,130,246,0.08)", color: "#93c5fd", padding: "2px 8px", borderRadius: 5, fontSize: "0.78rem" }}>
                            {m.batchNumber || "—"}
                          </code>
                        </td>
                        <td style={{ fontFamily: "'Syne',sans-serif", fontWeight: 700, color: "var(--text-primary)" }}>
                          {m.quantity}
                        </td>
                        <td>{new Date(m.expiryDate).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}</td>
                        <td><span className={`badge ${cls}`}>{status}</span></td>
                        <td>
                          <button
                            onClick={() => navigate("/medicines")}
                            className="btn-ghost"
                            style={{ padding: "5px 12px", fontSize: "0.75rem", fontFamily: "'Syne',sans-serif", fontWeight: 600 }}
                          >
                            View →
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default SearchPage;
