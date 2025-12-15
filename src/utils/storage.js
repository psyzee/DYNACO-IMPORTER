const KEY = "qb_importer_mappings_v1";
const RUNS_KEY = "qb_importer_runs_v1";

export function loadAllMappings() {
  try { return JSON.parse(localStorage.getItem(KEY) || "{}"); } catch { return {}; }
}
export function saveAllMappings(m) {
  localStorage.setItem(KEY, JSON.stringify(m));
}

export function saveMapping(type, name, mapping) {
  const all = loadAllMappings();
  all[type] = all[type] || {};
  all[type][name] = { mapping, savedAt: new Date().toISOString() };
  saveAllMappings(all);
}
export function listMappings(type) {
  const all = loadAllMappings();
  return Object.entries(all[type] || {}).map(([name, v]) => ({
    name,
    savedAt: v.savedAt,
    mapping: v.mapping,
  })).sort((a,b) => (b.savedAt || "").localeCompare(a.savedAt || ""));
}
export function getMapping(type, name) {
  const all = loadAllMappings();
  return all?.[type]?.[name]?.mapping || null;
}

// import runs (dashboard)
export function addRun(run) {
  const arr = loadRuns();
  arr.unshift(run);
  localStorage.setItem(RUNS_KEY, JSON.stringify(arr.slice(0, 200)));
}
export function loadRuns() {
  try { return JSON.parse(localStorage.getItem(RUNS_KEY) || "[]"); } catch { return []; }
}
