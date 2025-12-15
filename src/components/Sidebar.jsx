import React from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useQBConnection } from "../context/QBConnectionContext";

const nav = [
  { to: "/", label: "Dashboard" },
  { to: "/items", label: "Items" },
  { to: "/journal-entries", label: "Journal Entries" },
  { to: "/vendors", label: "Suppliers / Vendors" },
  { to: "/customers", label: "Customers" },
];

export default function Sidebar() {
  const { status, connect } = useQBConnection();
  const navigate = useNavigate();

  async function onConnect() {
    const ok = await connect();
    if (ok) navigate("/journal-entries");
  }

  return (
    <aside className="w-64 bg-slate-900 text-white flex flex-col">
      <div className="p-4 border-b border-slate-800">
        <div className="text-lg font-semibold">QB Desktop Importer</div>
        <div className="text-xs text-slate-300 mt-1">SDK 14 compatible</div>
      </div>

      <nav className="flex-1 p-3 space-y-1">
        {nav.map((n) => (
          <NavLink
            key={n.to}
            to={n.to}
            className={({ isActive }) =>
              `block rounded-lg px-3 py-2 text-sm ${
                isActive ? "bg-slate-800" : "hover:bg-slate-800/60"
              }`
            }
          >
            {n.label}
          </NavLink>
        ))}
      </nav>

      <div className="p-4 border-t border-slate-800">
        <button
          onClick={onConnect}
          disabled={status.checking}
          className="w-full rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-60 px-3 py-2 text-sm font-medium"
        >
          {status.checking ? "Connecting..." : "Connect to QuickBooks"}
        </button>

        <div className="mt-3 text-xs text-slate-300">
          Status:{" "}
          <span className={status.connected ? "text-emerald-400" : "text-rose-400"}>
            {status.connected ? "Connected" : "Not connected"}
          </span>
          {status.connected && (
            <div className="mt-1 text-slate-200 truncate" title={status.companyName}>
              {status.companyName}
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}
