import React, { useMemo, useState } from "react";

export default function MappingEditor({
  excelColumns,
  qbFields,
  value,
  onChange,
}) {
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    const s = search.trim().toLowerCase();
    if (!s) return qbFields;
    return qbFields.filter(f => f.label.toLowerCase().includes(s) || f.key.toLowerCase().includes(s));
  }, [search, qbFields]);

  function setMap(key, col) {
    onChange({ ...(value || {}), [key]: col });
  }

  return (
    <div className="rounded-2xl border bg-white">
      <div className="p-4 border-b flex items-center justify-between gap-3">
        <div>
          <div className="font-semibold text-slate-900">Column Mapping</div>
          <div className="text-xs text-slate-600">Map Excel columns to QuickBooks Journal Entry fields</div>
        </div>
        <input
          className="w-64 max-w-full rounded-lg border px-3 py-2 text-sm"
          placeholder="Search QB fields..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="p-4 overflow-auto">
        <table className="w-full text-sm">
          <thead className="text-left text-slate-600">
            <tr>
              <th className="py-2 pr-3">QuickBooks Field</th>
              <th className="py-2 pr-3">Excel Column</th>
              <th className="py-2">Notes</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((f) => (
              <tr key={f.key} className="border-t">
                <td className="py-2 pr-3">
                  <div className="font-medium text-slate-900">{f.label}</div>
                  <div className="text-xs text-slate-500">{f.key}</div>
                </td>
                <td className="py-2 pr-3">
                  <select
                    className="w-full rounded-lg border px-3 py-2 text-sm bg-white"
                    value={(value && value[f.key]) || ""}
                    onChange={(e) => setMap(f.key, e.target.value)}
                  >
                    <option value="">— Not mapped —</option>
                    {excelColumns.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </td>
                <td className="py-2 text-slate-600">
                  {f.note || ""}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
