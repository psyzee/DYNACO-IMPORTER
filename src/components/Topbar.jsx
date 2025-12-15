import React from "react";
import { useQBConnection } from "../context/QBConnectionContext";

export default function Topbar() {
  const { status, refreshStatus } = useQBConnection();

  return (
    <header className="h-14 border-b bg-white flex items-center justify-between px-5">
      <div className="text-sm text-slate-700">
        QuickBooks Desktop Import Utility
      </div>
      <div className="flex items-center gap-3">
        <div className="text-xs text-slate-600">
          {status.connected ? (
            <>
              <span className="inline-flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                Connected: <span className="font-medium">{status.companyName || "Company file"}</span>
              </span>
            </>
          ) : (
            <span className="inline-flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-rose-500" />
              Not connected
            </span>
          )}
        </div>
        <button
          onClick={refreshStatus}
          className="text-xs px-3 py-1.5 rounded-md border hover:bg-slate-50"
        >
          Refresh
        </button>
      </div>
    </header>
  );
}
