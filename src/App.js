import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import Sidebar from "./components/Sidebar";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Medicines from "./pages/Medicines";
import AddMedicine from "./pages/AddMedicine";
import SearchPage from "./pages/SearchPage";

function App() {
  const token = localStorage.getItem("token");

  const toastStyle = {
    background: "var(--bg-card)",
    border: "1px solid var(--border)",
    color: "var(--text-primary)",
    fontFamily: "'DM Sans', sans-serif",
    fontSize: "0.88rem",
    borderRadius: "12px",
  };

  if (!token) {
    return (
      <BrowserRouter>
        <ToastContainer
          position="top-right"
          autoClose={3000}
          toastStyle={toastStyle}
          progressStyle={{ background: "linear-gradient(90deg,#3b82f6,#06b6d4)" }}
        />
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="*" element={<Navigate to="/login" />} />
        </Routes>
      </BrowserRouter>
    );
  }

  return (
    <BrowserRouter>
      <ToastContainer
        position="top-right"
        autoClose={3000}
        toastStyle={toastStyle}
        progressStyle={{ background: "linear-gradient(90deg,#3b82f6,#06b6d4)" }}
      />

      <Sidebar />

      <div className="main-content">
        <Routes>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/medicines" element={<Medicines />} />
          <Route path="/add" element={<AddMedicine />} />
          <Route path="/search" element={<SearchPage />} />
          <Route path="/" element={<Navigate to="/dashboard" />} />
          <Route path="*" element={<Navigate to="/dashboard" />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}

export default App;
