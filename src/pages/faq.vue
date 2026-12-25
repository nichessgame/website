<template>
  <main class="page-shell">
    <header class="page-header">
      <h1 class="page-title">Frequently Asked Questions</h1>
    </header>

    <section class="content-stack" aria-label="Frequently asked questions">
      <details class="faq-item site-panel">
        <summary>What is the point of this? Chess is better.</summary>
        <p>
            Nichess is a superset of chess—it has everything chess has and more. It's only a matter of time before a Nichess variant is made that's better than chess.
        </p>
      </details>

      <details class="faq-item site-panel">
        <summary>I don't like X. You should add Y.</summary>
        <p>
            Unfortunately, even a small change requires retraining the AI from scratch. We appreciate the suggestions, but don't expect frequent changes once a variant is released.
        </p>
      </details>

      <details class="faq-item site-panel">
        <summary>I made a Nichess variant / I have ideas how to improve Nichess.</summary>
        <p>
            Great. Send your ideas to contact@nichess.org.
        </p>
      </details>

      <details class="faq-item site-panel">
        <summary>How can I help?</summary>
        <p>
            Pick something and make it better.
        </p>
      </details>

      <details class="faq-item site-panel">
        <summary>Why is the AI playing better/worse on my desktop PC than on my smartphone?</summary>
        <p>
            The AI is running locally, on your device. Its skill level depends on your hardware and software. If the performance is poor, try a different browser or a device. Chromium-based browsers (Chrome, Brave, Edge etc.) tend to perform a bit better than Firefox.
        </p>
      </details>

      <details class="faq-item site-panel">
        <summary>I started a game and nothing is happening.</summary>
        <p>
            Sometimes it can take a while to download the AI model. Make sure you have a good internet connection.
        </p>
      </details>

      <details class="faq-item site-panel">
        <summary>I made a mistake. Can I take back a move?</summary>
        <p>
            Yes. When playing against the AI, use the buttons below the board to go back to an earlier position and try a different move.
        </p>
      </details>


      <details class="faq-item site-panel">
        <summary>How do I report a bug?</summary>
        <p>
            Send an email to contact@nichess.org.
        </p>
      </details>
    </section>
  </main>
</template>

<script setup>
import { useHead } from '@unhead/vue'

useHead({
  title: 'Frequently Asked Questions',
  link: [
    { rel: 'canonical', href: 'https://www.nichess.org/faq' },
  ],
  meta: [
    { name: 'description', content: 'Frequently asked questions about Nichess.' },
    { property: 'og:title', content: 'Frequently Asked Questions' },
    { property: 'og:description', content: 'Frequently asked questions about Nichess.' },
    { property: 'og:url', content: 'https://www.nichess.org/faq' },
    { property: 'og:type', content: 'website' },
    { property: 'og:image', content: 'https://www.nichess.org/pwa-512x512.png' },
    { name: 'twitter:card', content: 'summary' },
    { name: 'twitter:title', content: 'FAQ' },
    { name: 'twitter:description', content: 'Frequently asked questions about Nichess.' },
  ],
})
</script>

<style scoped>
/*
 * The padding sits on the question instead of the panel, so the whole closed
 * panel is clickable, and on the answer below it.
 */
.faq-item {
  --faq-padding: clamp(14px, 2vw, 18px);
  padding: 0;
  transition: background-color 140ms ease, border-color 140ms ease;
}

.faq-item:hover,
.faq-item:focus-within {
  background: rgba(255, 255, 255, 0.04);
  border-color: rgba(255, 255, 255, 0.13);
}

summary {
  align-items: center;
  color: var(--site-text);
  cursor: pointer;
  display: flex;
  font-size: 0.98rem;
  font-weight: 500;
  gap: 14px;
  justify-content: space-between;
  line-height: 1.35;
  list-style: none;
  padding: var(--faq-padding);
}

summary::after {
  border-bottom: 2px solid var(--site-text-muted);
  border-right: 2px solid var(--site-text-muted);
  content: "";
  flex: 0 0 auto;
  height: 8px;
  margin-right: 2px;
  transform: rotate(45deg);
  transition: border-color 140ms ease, transform 140ms ease;
  width: 8px;
}

summary:hover::after,
summary:focus-visible::after,
.faq-item[open] summary::after {
  border-color: #ffffff;
}

.faq-item[open] summary {
  color: var(--site-text-strong);
}

.faq-item[open] summary::after {
  transform: rotate(225deg);
}

/* The focus ring goes around the whole panel, like the links on the Tools page */
summary:focus-visible {
  outline: none;
}

.faq-item:has(summary:focus-visible) {
  outline: 2px solid rgba(139, 181, 255, 0.55);
  outline-offset: 2px;
}

summary::-webkit-details-marker {
  display: none;
}

details p {
  color: var(--site-text);
  font-size: 0.92rem;
  line-height: 1.55;
  /* Keeps the 10px gap below the question */
  margin-top: calc(10px - var(--faq-padding));
  padding: 0 calc(var(--faq-padding) + 28px) var(--faq-padding) var(--faq-padding);
}
</style>
