// Diff two tokens.json files. Lists added, removed, changed and renamed
// tokens, flags breaking changes, and suggests a semver bump.

import { flattenTokens, resolveTokens } from "./resolve.js";

function semverSuggestion(changes) {
  if (changes.breaking.length) return "major";
  if (changes.added.length || changes.changed.some((c) => c.kind === "added-alias")) return "minor";
  return "patch";
}

export function diffTokens(oldDoc, newDoc) {
  const oldFlat = flattenTokens(oldDoc);
  const newFlat = flattenTokens(newDoc);
  const oldResolved = resolveTokens(oldDoc).tokens;
  const newResolved = resolveTokens(newDoc).tokens;
  const added = [], removed = [], changed = [], breaking = [];
  for (const name of Object.keys(newFlat)) {
    if (!oldFlat[name]) added.push(name);
  }
  for (const name of Object.keys(oldFlat)) {
    if (!newFlat[name]) {
      removed.push(name);
      breaking.push({ change: `removed ${name}`, token: name });
    }
  }
  for (const name of Object.keys(newFlat)) {
    if (!oldFlat[name]) continue;
    const o = oldFlat[name], n = newFlat[name];
    if (o.type !== n.type) {
      changed.push({ kind: "type", token: name, from: o.type, to: n.type });
      breaking.push({ change: `type of ${name} changed ${o.type} -> ${n.type}`, token: name });
    } else if (String(oldResolved[name]?.resolved) !== String(newResolved[name]?.resolved)) {
      changed.push({ kind: "value", token: name, from: oldResolved[name]?.resolved, to: newResolved[name]?.resolved });
    }
    if (o.value !== n.value && String(o.value).includes("{") && String(n.value).includes("{")) {
      changed.push({ kind: "alias", token: name, from: o.value, to: n.value });
    }
  }
  // Renames: a removed token whose resolved value reappears under a new name.
  const renamed = [];
  for (const r of removed) {
    const oldVal = String(oldResolved[r]?.resolved);
    const match = added.find((a) => String(newResolved[a]?.resolved) === oldVal);
    if (match) renamed.push({ from: r, to: match });
  }
  const changes = { added, breaking, changed, removed, renamed };
  return { ...changes, semver: semverSuggestion(changes) };
}

export function formatDiff(result) {
  const lines = [`Suggested version bump: ${result.semver}`];
  const section = (title, items, fmt = (x) => x) => {
    lines.push("", `${title} (${items.length})`);
    for (const item of items) lines.push(`  ${fmt(item)}`);
  };
  section("Added", result.added);
  section("Removed", result.removed);
  section("Renamed", result.renamed, (r) => `${r.from} -> ${r.to}`);
  section("Changed", result.changed, (c) => `${c.token}: ${c.kind} ${JSON.stringify(c.from)} -> ${JSON.stringify(c.to)}`);
  section("Breaking", result.breaking, (b) => b.change);
  return lines.join("\n") + "\n";
}
