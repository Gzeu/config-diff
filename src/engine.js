/* Deterministic ingest -> normalize -> analyze -> score pipeline. Pure ESM. */
import { TOOL, VERSION, scoreReport, rulesFromFindings } from './rules.js';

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

export function normalizeInput(raw, opts){
  let text = String(raw == null ? '' : raw).replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
  const maxLines = Math.max(1, Number(opts && opts.maxLines) || 100000);
  const lines = text.split('\n');
  const truncated = lines.length > maxLines;
  return { text: truncated ? lines.slice(0, maxLines).join('\n') : text, truncated: truncated };
}

export function checksum(text){
  let h = 2166136261;
  const s = String(text || '');
  for (let i = 0; i < s.length; i++){ h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return (h >>> 0).toString(16).padStart(8, '0');
}

export function ingest(raw, opts){
  const norm = normalizeInput(raw, opts);
  const bytes = new TextEncoder().encode(norm.text).length;
  return { text: norm.text, bytes: bytes, lines: norm.text ? norm.text.split('\n').length : 0, checksum: checksum(norm.text), truncated: norm.truncated };
}

export function analyzeDocument(raw, opts){
  const input = ingest(raw, opts);
  const parsed = analyze(input.text, opts) || { summary: '', metrics: {}, items: [] };
  const sc = scoreReport(parsed);
  const items = Array.isArray(parsed.items) ? parsed.items : [];
  return {
    tool: TOOL,
    version: VERSION,
    summary: parsed.summary || '',
    metrics: Object.assign({}, parsed.metrics || {}, {
      bytes: input.bytes, lines: input.lines, checksum: input.checksum,
      findings: items.length, score: sc.score, grade: sc.grade,
      high: sc.counts.high, warn: sc.counts.warn, info: sc.counts.info
    }),
    score: sc.score,
    grade: sc.grade,
    counts: sc.counts,
    items: items,
    rules: rulesFromFindings(parsed)
  };
}
