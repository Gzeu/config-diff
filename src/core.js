export const analyze = function(raw) {
      const items = [], state = {};
      String(raw || "").split(/\r?\n/).forEach((line, idx) => {
        const m = line.match(/^([+-])\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/);
        if (!m) return;
        const [, sign, key, val] = m, where = "line " + (idx + 1);
        if (!state[key]) state[key] = {};
        state[key][sign === "+" ? "after" : "before"] = val;
      });
      let added = 0, removed = 0, changed = 0;
      Object.keys(state).forEach(k => {
        const s = state[k], hasBefore = "before" in s, hasAfter = "after" in s;
        const mask = v => /KEY|SECRET|TOKEN|PASS/i.test(k) ? v.slice(0, 4) + "…(" + v.length + ")" : v.slice(0, 50);
        if (!hasBefore) { added++; items.push({id:"KEY_ADDED", level:"info", where:k, message:"New key = " + mask(s.after)}); }
        else if (!hasAfter) { removed++; items.push({id:"KEY_REMOVED", level:"high", where:k, message:"Key removed (was " + mask(s.before) + ")"}); }
        else if (s.before !== s.after) { changed++; items.push({id:"KEY_CHANGED", level:"warn", where:k, message:"Changed " + mask(s.before) + " → " + mask(s.after)}); }
      });
      return {
        tool: "config-diff",
        summary: Object.keys(state).length + " keys compared: " + added + " added, " + removed + " removed, " + changed + " changed.",
        metrics: {keys:Object.keys(state).length, added, removed, changed, findings:items.length},
        items
      };
    };
export function formatText(r){
  const lines = ["=== Config Diff ===", r.summary || "", ""];
  if (r.metrics) lines.push("Metrics: " + Object.entries(r.metrics).filter(([,v]) => typeof v !== "object").map(([k,v]) => k + "=" + v).join(", "));
  const items = Array.isArray(r.items) ? r.items : [];
  lines.push("", "Findings (" + items.length + "):");
  items.forEach((f, i) => lines.push((i + 1) + "). [" + (f.level || "info") + "] " + (f.where || "-") + " " + (f.id || "") + ": " + (f.message || "")));
  return lines.join("\n");
}
export function formatJson(r){ return JSON.stringify(r, null, 2); }
