import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import API from "../services/api";
import { toast } from "react-toastify";

function getStatus(date) {
  const diff = (new Date(date) - new Date()) / (1000 * 60 * 60 * 24);
  if (diff <= 0) return "Expired";
  if (diff <= 7) return "Soon";
  return "Safe";
}

function getDaysLeft(date) {
  const diff = Math.ceil((new Date(date) - new Date()) / (1000 * 60 * 60 * 24));
  if (diff < 0) return `${Math.abs(diff)}d ago`;
  if (diff === 0) return "Today";
  return `${diff}d left`;
}

function StatusBadge({ status }) {
  const cls = { Expired: "badge-expired", Soon: "badge-soon", Safe: "badge-safe" }[status];
  return <span className={`badge ${cls}`}>{status}</span>;
}

function Medicines() {
  const [medicines, setMedicines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [sortKey, setSortKey] = useState("expiryDate");
  const [sortDir, setSortDir] = useState(1);
  const [deletingId, setDeletingId] = useState(null);
  const [useQtyId, setUseQtyId] = useState(null);

  const location = useLocation();
  const navigate = useNavigate();
  const urlQuery = new URLSearchParams(location.search).get("search") || "";

  useEffect(() => {
    if (urlQuery) setSearch(urlQuery);
    fetchMedicines();
  }, [urlQuery]);

  const fetchMedicines = async () => {
    try {
      setLoading(true);
      const res = await API.get("/medicines");
      setMedicines(res.data);
    } catch {
      toast.error("Failed to load medicines");
    } finally {
      setLoading(false);
    }
  };

  const deleteMedicine = async (id) => {
    try {
      setDeletingId(id);
      await API.delete(`/medicines/${id}`);
      setMedicines(prev => prev.filter(m => m._id !== id));
      toast.success("Medicine removed");
    } catch {
      toast.error("Delete failed");
    } finally {
      setDeletingId(null);
    }
  };

  const reduceQty = async (id) => {
    try {
      setUseQtyId(id);
      const res = await API.patch(`/medicines/${id}`, { amount: 1 });
      if (res.data.msg?.includes("removed")) {
        setMedicines(prev => prev.filter(m => m._id !== id));
        toast.info("Medicine depleted & removed");
      } else {
        setMedicines(prev => prev.map(m => m._id === id ? res.data.medicine : m));
        toast.success("Quantity updated");
      }
    } catch {
      toast.error("Update failed");
    } finally {
      setUseQtyId(null);
    }
  };

  const toggleSort = (key) => {
    if (sortKey === key) setSortDir(d => d * -1);
    else { setSortKey(key); setSortDir(1); }
  };

  const SortIcon = ({ k }) => {
    if (sortKey !== k) return <svg width="10" height="10" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2" style={{ opacity: 0.3 }}><path d="M7 15l5 5 5-5M7 9l5-5 5 5"/></svg>;
    return sortDir === 1
      ? <svg width="10" height="10" fill="currentColor" viewBox="0 0 24 24" style={{ color: "#3b82f6" }}><path d="M12 19l-7-7h14z"/></svg>
      : <svg width="10" height="10" fill="currentColor" viewBox="0 0 24 24" style={{ color: "#3b82f6" }}><path d="M12 5l7 7H5z"/></svg>;
  };

  const filtered = medicines
    .filter(m => {
      if (filter !== "All" && getStatus(m.expiryDate) !== filter) return false;
      if (search && !m.name.toLowerCase().includes(search.toLowerCase()) &&
          !m.batchNumber?.toLowerCase().includes(search.toLowerCase())) return false;
      return true;
    })
    .sort((a, b) => {
      let va = a[sortKey], vb = b[sortKey];
      if (sortKey === "expiryDate") { va = new Date(va); vb = new Date(vb); }
      if (sortKey === "quantity") { va = Number(va); vb = Number(vb); }
      if (va < vb) return -1 * sortDir;
      if (va > vb) return 1 * sortDir;
      return 0;
    });

  const counts = {
    All: medicines.length,
    Safe: medicines.filter(m => getStatus(m.expiryDate) === "Safe").length,
    Soon: medicines.filter(m => getStatus(m.expiryDate) === "Soon").length,
    Expired: medicines.filter(m => getStatus(m.expiryDate) === "Expired").length,
  };

  return (
    <div className="mesh-bg" style={{ minHeight: "100vh", padding: "32px 36px" }}>

      {/* Header */}
      <div className="fade-up-1" style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 28, flexWrap: "wrap", gap: 16 }}>
        <div>
          <p style={{ fontSize: "0.72rem", fontFamily: "'Syne',sans-serif", fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: "var(--text-muted)", marginBottom: 6 }}>
            Inventory
          </p>
          <h1 style={{ fontSize: "1.9rem", fontWeight: 800, letterSpacing: "-0.02em" }}>Medicines</h1>
          <p style={{ color: "var(--text-muted)", fontSize: "0.85rem", marginTop: 4 }}>
            {medicines.length} total · {counts.Expired} expired · {counts.Soon} expiring soon
          </p>
        </div>
        <button
          onClick={() => navigate("/add")}
          className="btn-primary"
          style={{ padding: "10px 20px", fontSize: "0.88rem", display: "flex", alignItems: "center", gap: 7 }}
        >
          <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
            <path d="M12 5v14M5 12h14" />
          </svg>
          Add Medicine
        </button>
      </div>

      {/* Filter + Search bar */}
      <div className="fade-up-2" style={{ display: "flex", gap: 12, marginBottom: 24, flexWrap: "wrap", alignItems: "center" }}>
        {/* Status filters */}
        <div style={{ display: "flex", gap: 6, background: "var(--bg-card)", border: "1px solid var(--border)", borderRadius: 12, padding: 5 }}>
          {["All", "Safe", "Soon", "Expired"].map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              style={{
                padding: "6px 14px",
                borderRadius: 8,
                border: "none",
                fontFamily: "'Syne',sans-serif",
                fontWeight: 600,
                fontSize: "0.8rem",
                cursor: "pointer",
                transition: "all 0.2s",
                background: filter === f ? "rgba(59,130,246,0.15)" : "transparent",
                color: filter === f ? "#93c5fd" : "var(--text-muted)",
              }}
            >
              {f}
              <span style={{
                marginLeft: 6,
                background: filter === f ? "rgba(59,130,246,0.25)" : "var(--border)",
                color: filter === f ? "#93c5fd" : "var(--text-muted)",
                borderRadius: 20, padding: "1px 7px", fontSize: "0.7rem"
              }}>
                {counts[f]}
              </span>
            </button>
          ))}
        </div>

        {/* Search */}
        <div style={{ position: "relative", flex: 1, minWidth: 200 }}>
          <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"
            style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", color: "var(--text-muted)" }}>
            <circle cx="10" cy="10" r="7" /><path d="M21 21l-4.35-4.35" />
          </svg>
          <input
            className="med-input"
            style={{ paddingLeft: 38 }}
            placeholder="Search name or batch..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
      </div>

      {/* Table */}
      <div className="glass-card fade-up-3" style={{ overflow: "hidden" }}>
        {loading ? (
          <div style={{ padding: 60, textAlign: "center", color: "var(--text-muted)" }}>
            <svg className="spin-slow" width="28" height="28" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2" style={{ margin: "0 auto 12px", display: "block" }}>
              <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4" />
            </svg>
            Loading inventory...
          </div>
        ) : filtered.length === 0 ? (
          <div style={{ padding: 60, textAlign: "center" }}>
            <svg width="40" height="40" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5"
              style={{ margin: "0 auto 14px", display: "block", color: "var(--text-muted)" }}>
              <circle cx="12" cy="12" r="9"/><path d="M9 9h.01M15 9h.01M9.5 15s1.5 2 2.5 2 2.5-2 2.5-2"/>
            </svg>
            <p style={{ color: "var(--text-muted)", fontFamily: "'Syne',sans-serif", fontWeight: 600 }}>
              No medicines found
            </p>
            <p style={{ color: "var(--text-muted)", fontSize: "0.8rem", marginTop: 4 }}>
              Try adjusting your search or filters
            </p>
          </div>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table className="med-table">
              <thead>
                <tr>
                  {[
                    { label: "Medicine", key: "name" },
                    { label: "Batch No.", key: "batchNumber" },
                    { label: "Quantity", key: "quantity" },
                    { label: "Expiry Date", key: "expiryDate" },
                    { label: "Time Left", key: null },
                    { label: "Status", key: null },
                    { label: "Actions", key: null },
                  ].map(col => (
                    <th key={col.label}
                      onClick={col.key ? () => toggleSort(col.key) : undefined}
                      style={{ cursor: col.key ? "pointer" : "default", userSelect: "none" }}
                    >
                      <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
                        {col.label}
                        {col.key && <SortIcon k={col.key} />}
                      </span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((m, i) => {
                  const status = getStatus(m.expiryDate);
                  const daysLeft = getDaysLeft(m.expiryDate);
                  return (
                    <tr key={m._id} style={{ animationDelay: `${i * 0.03}s` }}>
                      <td>
                        <div style={{ fontWeight: 600, color: "var(--text-primary)", fontFamily: "'Syne',sans-serif", fontSize: "0.88rem" }}>
                          {m.name}
                        </div>
                      </td>
                      <td>
                        <code style={{ background: "rgba(59,130,246,0.08)", color: "#93c5fd", padding: "2px 8px", borderRadius: 5, fontSize: "0.78rem", fontFamily: "monospace" }}>
                          {m.batchNumber || "—"}
                        </code>
                      </td>
                      <td>
                        <span style={{ fontFamily: "'Syne',sans-serif", fontWeight: 700, color: m.quantity <= 10 ? "#fbbf24" : "var(--text-primary)" }}>
                          {m.quantity}
                        </span>
                        {m.quantity <= 10 && (
                          <span style={{ marginLeft: 6, fontSize: "0.68rem", color: "#fbbf24", fontFamily: "'Syne',sans-serif" }}>LOW</span>
                        )}
                      </td>
                      <td>{new Date(m.expiryDate).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}</td>
                      <td>
                        <span style={{
                          fontSize: "0.78rem", fontFamily: "'Syne',sans-serif", fontWeight: 600,
                          color: status === "Expired" ? "#f87171" : status === "Soon" ? "#fbbf24" : "var(--text-muted)"
                        }}>
                          {daysLeft}
                        </span>
                      </td>
                      <td><StatusBadge status={status} /></td>
                      <td>
                        <div style={{ display: "flex", gap: 7 }}>
                          <button
                            onClick={() => reduceQty(m._id)}
                            disabled={useQtyId === m._id}
                            className="btn-ghost"
                            style={{ padding: "5px 10px", fontSize: "0.75rem", display: "flex", alignItems: "center", gap: 4 }}
                            title="Use 1 unit"
                          >
                            {useQtyId === m._id ? "..." : (
                              <>
                                <svg width="11" height="11" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5"><path d="M5 12h14"/></svg>
                                Use 1
                              </>
                            )}
                          </button>
                          <button
                            onClick={() => deleteMedicine(m._id)}
                            disabled={deletingId === m._id}
                            className="btn-danger"
                            style={{ padding: "5px 10px", fontSize: "0.75rem", display: "flex", alignItems: "center", gap: 4 }}
                          >
                            {deletingId === m._id ? "..." : (
                              <>
                                <svg width="11" height="11" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6M10 11v6M14 11v6M9 6V4h6v2"/></svg>
                                Delete
                              </>
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Footer count */}
      {!loading && filtered.length > 0 && (
        <p style={{ color: "var(--text-muted)", fontSize: "0.78rem", marginTop: 14, textAlign: "right" }}>
          Showing {filtered.length} of {medicines.length} medicines
        </p>
      )}
    </div>
  );
}

export default Medicines;
