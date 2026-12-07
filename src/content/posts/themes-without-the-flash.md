---
title: "Light roast, dark roast: themes without the flash"
date: 2026-12-06
type: tutorial
series: torreo
summary: "Why static sites flash the wrong theme on load, the six lines that stop it, and the small library I built so I never write them again."
tags: [torreo, css, accessibility]
draft: true
---

Open a static site with your system in dark mode and you'll often see it: a white page for a split second, then the dark theme snaps in. The theme lives in a script that runs after the page has already been drawn.

## Why it happens

Most theme switchers wait for the page to load, read the reader's saved choice from localStorage, then set the theme. By then the browser has painted the default colours. On a fast connection it's a blink. On a slow phone it's a flashbang.

## The fix: decide before the first paint

A small script inline in the head runs before the browser draws anything. It reads the saved choice, falls back to the system setting, and marks the page before the first frame.

```html title="head.html"
<script>
  // Runs before first paint, so the right theme is there from the start.
  let saved = null;
  try { saved = localStorage.getItem('theme'); } catch {}
  const dark = saved ? saved === 'dark'
    : matchMedia('(prefers-color-scheme: dark)').matches;
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
</script>
```

> **Note:** Only store a choice the reader actually made. If they never touch the toggle, leave storage empty so the site keeps following their system, including when it switches to dark mode in the evening.

## Pour and drain

Switching themes doesn't have to be a hard cut. Torreo pours the dark roast in: a thin stream falls from the button you pressed, then the new colours fill the page from the bottom up behind a wavy surface. Switch back and it drains out through the bottom.

It's built on the View Transitions API, so the browser animates a snapshot of the page instead of repainting it frame by frame. Browsers without that API, and anyone with reduced motion turned on, get an instant switch.

## Try it on this page

The switch at the top of this page is Torreo. Auto follows your system setting. Light and Dark stick until you change them.

## What Torreo adds

- The head snippet, generated so it can't drift out of step with the toggle.
- A three-way toggle element with real buttons and pressed states for screen readers.
- Pour and drain transitions between themes, or your own.
- Live updates when the system theme changes while the page is open.
- Sync across open tabs, so switching in one updates the rest.
- The `color-scheme` property set for you, so scrollbars and form controls match.
