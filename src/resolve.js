// DTCG 2025.10 resolver. Flattens token groups, resolves {alias}
// references recursively, applies theme overrides, detects cycles and
// broken references. No dependencies.

const META_KEYS = new Set(["$type", "$value", "$description", "$deprecated", "$extensions"]);

function isToken(obj) {
  return obj && typeof obj === "object" && !Array.isArray(obj) && "$value" in obj;
}

// Walk a DTCG document and return a flat map: "color.brand.500" -> token.
export function flattenTokens(doc) {
  const out = {};
  function walk(node, path) {
    if (!node || typeof node !== "object") return;
    if (isToken(node)) {
      out[path.join(".")] = {
        name: path.join("."),
        type: node.$type || null,
        value: node.$value,
        description: node.$description || null,
        deprecated: node.$deprecated === true,
        extensions: node.$extensions || null,
      };
      return;
    }
    for (const [key, child] of Object.entries(node)) {
      if (key.startsWith("$")) continue;
      walk(child, [...path, key]);
    }
  }
  walk(doc, []);
  return out;
}

const REF_RE = /\{([^{}]+)\}/g;

function findRefs(value) {
  if (typeof value !== "string") return [];
  return [...value.matchAll(REF_RE)].map((m) => m[1].trim());
}

// Resolve one token value, following aliases. Throws on cycles and
// missing targets, with a path that names the chain.
export function resolveValue(name, flat, stack = []) {
  const token = flat[name];
  if (!token) throw new Error(`Broken reference: {${name}} does not exist`);
  if (stack.includes(name)) {
    throw new Error(`Alias cycle: ${[...stack, name].join(" -> ")}`);
  }
  const value = token.value;
  if (typeof value !== "string" || !value.includes("{")) return value;
  let out = value;
  for (const ref of findRefs(value)) {
    const resolved = resolveValue(ref, flat, [...stack, name]);
    out = out.replaceAll(`{${ref}}`, String(resolved));
  }
  return out;
}

// Resolve every token. Returns { tokens, errors } so callers can report
// all broken aliases at once instead of stopping at the first one.
export function resolveTokens(doc) {
  const flat = flattenTokens(doc);
  const tokens = {};
  const errors = [];
  for (const name of Object.keys(flat)) {
    try {
      tokens[name] = { ...flat[name], resolved: resolveValue(name, flat) };
    } catch (err) {
      errors.push({ token: name, message: err.message });
      tokens[name] = { ...flat[name], resolved: flat[name].value, error: err.message };
    }
  }
  return { errors, flat, tokens };
}

export function getThemes(doc) {
  const themes = doc.$themes;
  if (Array.isArray(themes) && themes.length) return themes;
  return [{ name: "light", overrides: {} }];
}

// A theme is a name plus an overrides map: token path -> new $value.
// Overrides may themselves be aliases, and are resolved against the
// base tokens plus earlier overrides in the same theme.
export function applyTheme(baseTokens, theme) {
  const flat = {};
  for (const [name, tok] of Object.entries(baseTokens)) {
    flat[name] = { ...tok, value: tok.resolved };
  }
  const overrides = theme.overrides || {};
  for (const [name, value] of Object.entries(overrides)) {
    if (flat[name]) flat[name] = { ...flat[name], value };
    else flat[name] = { deprecated: false, extensions: null, name, resolved: value, type: null, value };
  }
  const out = {};
  const errors = [];
  for (const name of Object.keys(flat)) {
    try {
      out[name] = { ...flat[name], resolved: resolveValue(name, flat) };
    } catch (err) {
      errors.push({ theme: theme.name, token: name, message: err.message });
      out[name] = { ...flat[name], resolved: flat[name].value, error: err.message };
    }
  }
  return { errors, tokens: out };
}

export function loadTokens(input) {
  const doc = typeof input === "string" ? JSON.parse(input) : input;
  if (!doc || typeof doc !== "object") throw new Error("tokens.json must be a JSON object");
  return doc;
}
