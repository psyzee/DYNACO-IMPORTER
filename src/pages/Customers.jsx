import React from "react";
import RequireQBConnection from "../components/RequireQBConnection";

export default function Customers() {
  return (
    <RequireQBConnection>
      <div className="p-6">
        <h1 className="text-2xl font-semibold text-slate-900">Customers Import</h1>
        <p className="mt-2 text-sm text-slate-600">
          UI will mirror Journal Entries (upload → map → save template → import).
        </p>
      </div>
    </RequireQBConnection>
  );
}
