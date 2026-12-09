# Angular usage

No full Angular app is scaffolded here. The point is small: import the
generated CSS once, use the variables in component styles, and let the
theme attribute do the rest.

## Setup

```ts
// angular.json, styles array
"styles": ["node_modules/uivars/dist/tokens.css", "src/styles.css"]
```

Or import it in your global stylesheet:

```css
@import "uivars/dist/tokens.css";
```

## Component

```ts
import { Component } from "@angular/core";

@Component({
  selector: "app-card",
  template: `
    <div class="card">
      <h1>uivars in Angular</h1>
      <p>Every color here is a semantic token.</p>
      <button (click)="toggle()">Switch theme</button>
    </div>
  `,
  styles: [`
    .card {
      background: var(--color-surface);
      border: 1px solid var(--color-border);
      border-radius: var(--radius-lg);
      padding: var(--spacing-lg);
    }
    h1 { font-size: var(--font-size-xl); }
    p { color: var(--color-fg-muted); }
    button {
      background: var(--color-accent);
      border: 0;
      border-radius: var(--radius-md);
      color: var(--color-accent-fg);
      cursor: pointer;
      padding: var(--spacing-sm) var(--spacing-md);
    }
  `],
})
export class CardComponent {
  toggle() {
    const el = document.documentElement;
    el.setAttribute("data-theme", el.getAttribute("data-theme") === "dark" ? "light" : "dark");
  }
}
```

Dark mode is a `data-theme` flip on `<html>`. No component logic changes.
Per-section theming works the same way: put `data-brand` on any element
and only that subtree re-skins.
