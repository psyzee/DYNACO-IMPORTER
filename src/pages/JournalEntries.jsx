import React, { useMemo, useState } from "react";
import RequireQBConnection from "../components/RequireQBConnection";
import MappingEditor from "../components/MappingEditor";
import { readExcel } from "../utils/excel";
import { addRun, listMappings, saveMapping, getMapping } from "../utils/storage";

const QB_JE_FIELDS = [
  // Entry-level
  { key: "TxnDate", label: "Txn Date", note: "Required. Groups entries (typically with RefNumber)." },
  { key: "RefNumber", label: "Ref No.", note: "Recommended. Used to group lines into a Journal Entry." },

  { key: "IsAdjustment", label: "Is Adjustment", note: "Optional. TRUE/FALSE." },
  { key: "IsHomeCurrencyAdjustment", label: "Is Home Currency Adjustment", note: "Optional. TRUE/FALSE." },
  { key: "IsAmountEnteredInHomeCurrency", label: "Is Amount Entered In Home Currency", note: "Optional. TRUE/FALSE." },

  { key: "CurrencyFullName", label: "Currency Full Name", note: "Optional. Required if multi-currency is enabled." },
  { key: "ExchangeRate", label: "Exchange Rate", note: "Optional. Decimal." },

  // Line-level
  { key: "Line.DRAmount", label: "Line: Debit Amount (DRAmount)", note: "One of DR/CR required per row." },
  { key: "Line.CRAmount", label: "Line: Credit Amount (CRAmount)", note: "One of DR/CR required per row." },
  { key: "Line.AccountFullName", label: "Line: Account Full Name", note: "Required. Must match QB account full name." },
  { key: "Line.Memo", label: "Line: Memo", note: "Optional memo per line." },
  { key: "Line.EntityFullName", label: "Line: Entity Full Name", note: "Optional Customer:Job/Vendor/Employee/Other Name." },
  { key: "Line.ClassFullName", label: "Line: Class Full Name", note: "Optional. Must match QB class." },
  { key: "Line.BillableStatus", label: "Line: Billable Status", note: "Optional. (Billable/NotBillable/HasBeenBilled) depending on QB rules." },
];

function autoMapFromHeaders(columns) {
  const colSet = new Set(columns);

  const pick = (name) => (colSet.has(name) ? name : "");

  return {
    TxnDate: pick("TxnDate"),
    RefNumber: pick("RefNumber"),
    IsAdjustment: pick("IsAdjustment"),
    IsHomeCurrencyAdjustment: pick("IsHomeCurrencyAdjustment"),
    IsAmountEnteredInHomeCurrency: pick("IsAmountEnteredInHomeCurrency"),
    CurrencyFullName: pick("CurrencyFullName"),
    ExchangeRate: pick("ExchangeRate"),

    "Line.DRAmount": pick("DRAmount"),
    "Line.CRAmount": pick("CRAmount"),
    "Line.AccountFullName": pick("AccountFullName"),
    "Line.Memo": pick("Memo"),
    "Line.EntityFullName": pick("EntityFullName"),
    "Line.ClassFullName": pick("ClassFullName"),
    "Line.BillableStatus": pick("BillableStatus"),
  };
}


export default function JournalEntries() {
  const [fileInfo, setFileInfo] = useState(null); // { file, sheetName, columns, rows }
  const [mapping, setMapping] = useState({});
  const [templateName, setTemplateName] = useState("Default JE Mapping");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const templates = useMemo(() => listMappings("journal"), [fileInfo, result]);

 async function handleFile(file) {
  const parsed = await readExcel(file);
  setFileInfo({ file, ...parsed });
  setResult(null);

  const auto = autoMapFromHeaders(parsed.columns);

  // If you have a saved default template, you can merge it after auto-mapping,
  // but since your headers are fixed, auto-mapping is ideal:
  setMapping(auto);
}


  function validateBeforeImport() {
  if (!fileInfo?.rows?.length) return "No rows found in sheet.";

  if (!mapping["TxnDate"]) return "Map TxnDate.";
  if (!mapping["Line.AccountFullName"]) return "Map AccountFullName.";
  if (!mapping["Line.DRAmount"] || !mapping["Line.CRAmount"]) {
    return "Map both DRAmount and CRAmount.";
  }

  // Optional but recommended grouping:
  if (!mapping["RefNumber"]) return "Map RefNumber (recommended for grouping journal lines).";

  return "";
}


  async function runImport() {
    const err = validateBeforeImport();
    if (err) {
      setResult({ ok: false, message: err });
      return;
    }

    setLoading(true);
    setResult(null);

    try {
      // Send file + mapping to backend later.
      // For now, we simulate and log a run.
      // Replace with real upload: FormData with fileInfo.file + JSON mapping/templateName
      const run = {
        id: crypto.randomUUID(),
        type: "Journal Entries",
        sheetName: fileInfo.sheetName,
        fileName: fileInfo.file?.name,
        ranAt: new Date().toISOString(),
        successCount: 0,
        failureCount: 0,
        status: "SUCCESS",
      };

      // Example real call:
      // const fd = new FormData();
      // fd.append("file", fileInfo.file);
      // fd.append("mapping", JSON.stringify(mapping));
      // fd.append("templateName", templateName);
      // const res = await fetch("/api/import/journal", { method:"POST", body: fd });
      // const data = await res.json();

      addRun(run);
      setResult({ ok: true, message: "Import queued/simulated. Backend wiring next." });
    } catch (e) {
      addRun({
        id: crypto.randomUUID(),
        type: "Journal Entries",
        sheetName: fileInfo?.sheetName || "",
        fileName: fileInfo?.file?.name || "",
        ranAt: new Date().toISOString(),
        successCount: 0,
        failureCount: 0,
        status: "FAILED",
      });
      setResult({ ok: false, message: e?.message || "Import failed" });
    } finally {
      setLoading(false);
    }
  }

  return (
    <RequireQBConnection>
      <div className="p-6 space-y-6">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Journal Entries Import</h1>
          <p className="mt-1 text-sm text-slate-600">
            Upload Excel, map columns, save mapping templates, and import into QuickBooks Desktop.
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1 space-y-4">
            <div className="rounded-2xl border bg-white p-4">
              <div className="font-semibold text-slate-900">1) Upload Excel</div>
              <p className="text-xs text-slate-600 mt-1">First sheet will be used (can expand later).</p>

              <input
                type="file"
                accept=".xlsx,.xls"
                className="mt-3 block w-full text-sm"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) handleFile(f);
                }}
              />

              {fileInfo && (
                <div className="mt-3 text-xs text-slate-700 space-y-1">
                  <div><span className="text-slate-500">File:</span> {fileInfo.fileName || fileInfo.file?.name}</div>
                  <div><span className="text-slate-500">Sheet:</span> {fileInfo.sheetName}</div>
                  <div><span className="text-slate-500">Rows:</span> {fileInfo.rows.length}</div>
                </div>
              )}
            </div>

            <div className="rounded-2xl border bg-white p-4">
              <div className="font-semibold text-slate-900">2) Mapping Template</div>
              <p className="text-xs text-slate-600 mt-1">Save once, reuse for faster imports.</p>

              <label className="block text-xs text-slate-600 mt-3">Template name</label>
              <input
                className="mt-1 w-full rounded-lg border px-3 py-2 text-sm"
                value={templateName}
                onChange={(e) => setTemplateName(e.target.value)}
              />

              <div className="mt-3 flex gap-2">
                <button
                  onClick={() => saveMapping("journal", templateName, mapping)}
                  className="flex-1 rounded-lg border px-3 py-2 text-sm hover:bg-slate-50"
                >
                  Save Template
                </button>
                <button
                  onClick={() => setMapping({})}
                  className="rounded-lg border px-3 py-2 text-sm hover:bg-slate-50"
                >
                  Clear
                </button>
              </div>

              <label className="block text-xs text-slate-600 mt-4">Load existing</label>
              <select
                className="mt-1 w-full rounded-lg border px-3 py-2 text-sm bg-white"
                onChange={(e) => {
                  const name = e.target.value;
                  if (!name) return;
                  const m = getMapping("journal", name);
                  if (m) {
                    setTemplateName(name);
                    setMapping(m);
                  }
                }}
                value=""
              >
                <option value="">— Select template —</option>
                {templates.map((t) => (
                  <option key={t.name} value={t.name}>
                    {t.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="rounded-2xl border bg-white p-4">
              <div className="font-semibold text-slate-900">3) Import</div>
              <p className="text-xs text-slate-600 mt-1">
                Import uses the mapping you configured.
              </p>

              {result && (
                <div className={`mt-3 rounded-md border p-3 text-sm ${result.ok ? "bg-emerald-50 border-emerald-200 text-emerald-800" : "bg-rose-50 border-rose-200 text-rose-800"}`}>
                  {result.message}
                </div>
              )}

              <button
                onClick={runImport}
                disabled={!fileInfo || loading}
                className="mt-4 w-full rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-60 text-white px-4 py-2 text-sm font-medium"
              >
                {loading ? "Importing..." : "Run Import"}
              </button>

              <div className="mt-3 text-xs text-slate-500">
                Backend integration will post Excel + mapping to Python API.
              </div>
            </div>
          </div>

          <div className="lg:col-span-2 space-y-4">
            {!fileInfo ? (
              <div className="rounded-2xl border bg-white p-6 text-sm text-slate-600">
                Upload an Excel file to start mapping columns.
              </div>
            ) : (
              <>
                <MappingEditor
                  excelColumns={fileInfo.columns}
                  qbFields={QB_JE_FIELDS}
                  value={mapping}
                  onChange={setMapping}
                />

                <div className="rounded-2xl border bg-white p-4">
                  <div className="font-semibold text-slate-900">Preview (first 10 rows)</div>
                  <div className="mt-3 overflow-auto">
                    <table className="min-w-full text-sm">
                      <thead className="text-left text-slate-600">
                        <tr>
                          {fileInfo.columns.map((c) => (
                            <th key={c} className="py-2 pr-4">{c}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {fileInfo.rows.slice(0, 10).map((r, idx) => (
                          <tr key={idx} className="border-t">
                            {fileInfo.columns.map((c) => (
                              <td key={c} className="py-2 pr-4 text-slate-800 whitespace-nowrap">
                                {String(r[c] ?? "")}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </RequireQBConnection>
  );
}
