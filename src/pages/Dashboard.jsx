import React, { useMemo } from "react";
import { loadRuns } from "../utils/storage";

function fmt(dt) {
  try { return new Date(dt).toLocaleString(); } catch { return dt; }
}

export default function Dashboard() {
  const runs = useMemo(() => loadRuns(), []);

  return (
    <div className="p-6 space-y-4">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Dashboard</h1>
        <p className="mt-1 text-sm text-slate-600">
          Import history by Excel sheet name, date, and outcome.
        </p>
      </div>

      <div className="rounded-2xl border bg-white overflow-hidden">
        <div className="p-4 border-b font-semibold text-slate-900">Recent Imports</div>
        <div className="overflow-auto">
          <table className="w-full text-sm">
            <thead className="text-left text-slate-600">
              <tr>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4">Type</th>
                <th className="py-3 px-4">File</th>
                <th className="py-3 px-4">Sheet</th>
                <th className="py-3 px-4">Result</th>
              </tr>
            </thead>
            <tbody>
              {runs.length === 0 ? (
                <tr className="border-t">
                  <td className="py-4 px-4 text-slate-600" colSpan={5}>
                    No imports yet.
                  </td>
                </tr>
              ) : (
                runs.map((r) => (
                  <tr key={r.id} className="border-t">
                    <td className="py-3 px-4">{fmt(r.ranAt)}</td>
                    <td className="py-3 px-4">{r.type}</td>
                    <td className="py-3 px-4">{r.fileName}</td>
                    <td className="py-3 px-4">{r.sheetName}</td>
                    <td className="py-3 px-4">
                      <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ${
                        r.status === "SUCCESS" ? "bg-emerald-50 text-emerald-700 border border-emerald-200" :
                        "bg-rose-50 text-rose-700 border border-rose-200"
                      }`}>
                        {r.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
