import React, { createContext, useContext, useEffect, useMemo, useState } from "react";

const QBConnectionContext = createContext(null);

export function QBConnectionProvider({ children }) {
  const [status, setStatus] = useState({
    connected: false,
    companyName: "",
    lastCheckedAt: null,
    checking: false,
    error: "",
  });

  async function refreshStatus() {
    setStatus((s) => ({ ...s, checking: true, error: "" }));
    try {
      const res = await fetch("/api/qb/status");
      if (!res.ok) throw new Error(`Status failed: ${res.status}`);
      const data = await res.json();
      setStatus({
        connected: !!data.connected,
        companyName: data.companyName || "",
        lastCheckedAt: new Date().toISOString(),
        checking: false,
        error: "",
      });
    } catch (e) {
      setStatus((s) => ({
        ...s,
        connected: false,
        companyName: "",
        checking: false,
        lastCheckedAt: new Date().toISOString(),
        error: e?.message || "Failed to check QuickBooks status",
      }));
    }
  }

  async function connect() {
    // Backend will trigger the QBSDK session/handshake.
    // In desktop scenarios, this is often “local agent/service” style.
    setStatus((s) => ({ ...s, checking: true, error: "" }));
    try {
      const res = await fetch("/api/qb/connect", { method: "POST" });
      if (!res.ok) throw new Error(`Connect failed: ${res.status}`);
      await refreshStatus();
      return true;
    } catch (e) {
      setStatus((s) => ({
        ...s,
        checking: false,
        error: e?.message || "Failed to connect to QuickBooks",
      }));
      return false;
    }
  }

  useEffect(() => {
    // First load: check status
    refreshStatus();
    // Optional: poll lightly every 30s
    const t = setInterval(refreshStatus, 30000);
    return () => clearInterval(t);
  }, []);

  const value = useMemo(() => ({ status, refreshStatus, connect }), [status]);

  return <QBConnectionContext.Provider value={value}>{children}</QBConnectionContext.Provider>;
}

export function useQBConnection() {
  const ctx = useContext(QBConnectionContext);
  if (!ctx) throw new Error("useQBConnection must be used within QBConnectionProvider");
  return ctx;
}
