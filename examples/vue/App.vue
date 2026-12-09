<template>
  <div class="page" :data-theme="theme">
    <div class="card">
      <h1>uivars in Vue</h1>
      <p>Every color here is a semantic token. Switch the theme and the whole card follows.</p>
      <button @click="theme = theme === 'light' ? 'dark' : 'light'">
        Switch to {{ theme === 'light' ? 'dark' : 'light' }}
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref } from "vue";
import "../dist/tokens.css";

const theme = ref("light");
</script>

<style scoped>
.page {
  background: var(--color-bg);
  color: var(--color-fg);
  font-family: var(--font-family-sans);
  min-height: 100vh;
  padding: var(--spacing-xl);
}
.card {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  max-width: 560px;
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
</style>
