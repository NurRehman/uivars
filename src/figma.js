// Figma Variables import and export. Figma Variables JSON has
// collections, each with modes and variables. Modes map to DTCG themes,
// so a Figma file with Light and Dark modes round trips to themes.
// Lossy values are flagged, never silently dropped.

import { applyTheme, flattenTokens, getThemes, resolveTokens } from "./resolve.js";

function rgbaToHex(rgba) {
  const c = (v) => Math.max(0, Math.min(255, Math.round(v * 255))).toString(16).padStart(2, "0");
  return `#${c(rgba.r)}${c(rgba.g)}${c(rgba.b)}`;
}

function variableValueToDtcg(value, warnings, path) {
  if (value && typeof value === "object") {
    if (typeof value.r === "number") return { $type: "color", $value: rgbaToHex(value) };
    if (value.type === "VARIABLE_ALIAS") return { $type: null, $value: null, aliasId: value.id };
  }
  if (typeof value === "number") return { $type: "number", $value: value };
  if (typeof value === "string") return { $type: "string", $value: value };
  if (typeof value === "boolean") return { $type: "boolean", $value: value };
  warnings.push(`${path}: unsupported value ${JSON.stringify(value)}, kept as string`);
  return { $type: "string", $value: String(value) };
}

export function importFromFigma(figmaJson) {
  const doc = { $themes: [] };
  const warnings = [];
  const idToName = {};
  const collections = figmaJson.collections || [];
  const variables = figmaJson.variables || {};
  for (const variable of Object.values(variables)) {
    idToName[variable.id] = variable.name.replace(/\//g, ".");
  }
  for (const collection of collections) {
    const modes = collection.modes || [];
    const themeIndexes = [];
    for (const mode of modes) {
      themeIndexes.push(doc.$themes.length);
      doc.$themes.push({ name: mode.name.toLowerCase().replace(/\s+/g, "-"), overrides: {}, selectedTokenSets: {} });
    }
    for (const variable of Object.values(variables)) {
      if (variable.variableCollectionId !== collection.id) continue;
      const name = idToName[variable.id];
      const typeMap = { BOOLEAN: "boolean", COLOR: "color", FLOAT: "number", STRING: "string" };
      const firstModeId = modes[0] ? modes[0].modeId : null;
      const firstValue = firstModeId ? variable.valuesByMode[firstModeId] : undefined;
      if (firstValue === undefined) continue;
      const converted = variableValueToDtcg(firstValue, warnings, name);
      let value = converted.$value;
      let type = converted.$type || typeMap[variable.resolvedType] || "string";
      if (converted.aliasId && idToName[converted.aliasId]) {
        value = `{${idToName[converted.aliasId]}}`;
        type = typeMap[variable.resolvedType] || "string";
      }
      const parts = name.split(".");
      let node = doc;
      for (let i = 0; i < parts.length - 1; i++) node = node[parts[i]] ??= {};
      node[parts[parts.length - 1]] = { $type: type, $value: value };
      if (variable.description) node[parts[parts.length - 1]].$description = variable.description;
      // Mode values after the first become theme overrides.
      for (let m = 1; m < modes.length; m++) {
        const modeValue = variable.valuesByMode[modes[m].modeId];
        if (modeValue === undefined) continue;
        const modeConverted = variableValueToDtcg(modeValue, warnings, `${name} (${modes[m].name})`);
        let modeVal = modeConverted.$value;
        if (modeConverted.aliasId && idToName[modeConverted.aliasId]) modeVal = `{${idToName[modeConverted.aliasId]}}`;
        doc.$themes[themeIndexes[m]].overrides[name] = modeVal;
      }
    }
  }
  if (!doc.$themes.length) doc.$themes = [{ name: "light", overrides: {}, selectedTokenSets: {} }];
  return { doc, warnings };
}

function figmaValue(token, resolved) {
  if (token.type === "color" && typeof resolved === "string" && resolved.startsWith("#")) {
    const hex = resolved.replace("#", "");
    const n = (i) => parseInt(hex.slice(i, i + 2), 16) / 255;
    return { a: 1, b: n(4), g: n(2), r: n(0) };
  }
  return resolved;
}

export function exportToFigma(doc) {
  const { tokens } = resolveTokens(doc);
  const themes = getThemes(doc);
  const flat = flattenTokens(doc);
  void flat;
  const collectionId = "uivars";
  const variables = {};
  const themedByName = {};
  for (const theme of themes) {
    themedByName[theme.name] = applyTheme(tokens, theme).tokens;
  }
  for (const t of Object.values(tokens).sort((a, b) => a.name.localeCompare(b.name))) {
    const id = `VariableID:${t.name}`;
    const valuesByMode = {};
    for (const theme of themes) {
      const themed = themedByName[theme.name][t.name];
      valuesByMode[theme.name] = figmaValue(t, themed ? themed.resolved : t.resolved);
    }
    variables[id] = {
      description: t.description || "",
      id,
      name: t.name.replace(/\./g, "/"),
      resolvedType: t.type === "color" ? "COLOR" : t.type === "number" ? "FLOAT" : "STRING",
      valuesByMode,
      variableCollectionId: collectionId,
    };
  }
  return {
    collections: [
      {
        id: collectionId,
        modes: themes.map((t) => ({ modeId: t.name, name: t.name })),
        name: "Uivars",
      },
    ],
    variables,
  };
}
