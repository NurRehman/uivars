// Tiny theme runtime. No dependencies, no framework. Paste the snippet
// in <head> so the theme is set before first paint, or load theme.js.

// Reads localStorage, then prefers-color-scheme, then prefers-contrast.
// Sets data-theme and data-brand on <html>. Works per section too:
// any element with data-brand re-skins just that subtree.

export function themeSnippet() {
  return `// uivars theme runtime. 0 dependencies.
(function () {
  var stored = null;
  try { stored = localStorage.getItem("uivars-theme"); } catch (e) {}
  var theme = stored || (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
  if (window.matchMedia("(prefers-contrast: more)").matches) {
    document.documentElement.setAttribute("data-contrast", "more");
  }
  document.documentElement.setAttribute("data-theme", theme);
  window.setUivarsTheme = function (next) {
    document.documentElement.setAttribute("data-theme", next);
    try { localStorage.setItem("uivars-theme", next); } catch (e) {}
  };
  window.setUivarsBrand = function (brand) {
    document.documentElement.setAttribute("data-brand", brand);
    try { localStorage.setItem("uivars-brand", brand); } catch (e) {}
  };
})();
`;
}
