// React example. Semantic tokens only. No hardcoded hex anywhere.
// Import the generated tokens.css once at the app root, then use the
// CSS variables. Dark mode is a data-theme flip, not a component change.

import { useState } from "react";
import "../dist/tokens.css";

export default function App() {
  const [theme, setTheme] = useState("light");
  return (
    <div
      data-theme={theme}
      style={{
        background: "var(--color-bg)",
        color: "var(--color-fg)",
        fontFamily: "var(--font-family-sans)",
        minHeight: "100vh",
        padding: "var(--spacing-xl)",
      }}
    >
      <div
        style={{
          background: "var(--color-surface)",
          border: "1px solid var(--color-border)",
          borderRadius: "var(--radius-lg)",
          maxWidth: 560,
          padding: "var(--spacing-lg)",
        }}
      >
        <h1 style={{ fontSize: "var(--font-size-xl)" }}>uivars in React</h1>
        <p style={{ color: "var(--color-fg-muted)" }}>
          Every color here is a semantic token. Switch the theme and the whole
          card follows, because the values live in tokens.css, not in this file.
        </p>
        <button
          onClick={() => setTheme(theme === "light" ? "dark" : "light")}
          style={{
            background: "var(--color-accent)",
            border: 0,
            borderRadius: "var(--radius-md)",
            color: "var(--color-accent-fg)",
            cursor: "pointer",
            padding: "var(--spacing-sm) var(--spacing-md)",
          }}
        >
          Switch to {theme === "light" ? "dark" : "light"}
        </button>
      </div>
    </div>
  );
}
