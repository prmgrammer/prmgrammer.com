// The site's theme controller and palette. Torreo switches light and dark; the
// palette (coffee or matrix) is switched here, through Torreo's animate(), so
// both share one transition at a time.
//
// The palette you're switching to picks the transition: coffee pours and
// drains, matrix rains down and rewinds.
import { createTheme, pour } from 'torreo';
import { HINT_KEY, PALETTE_KEY, isPalette, type Palette } from './palette';
import { rain } from './rain';

const root = document.documentElement;

function readPalette(): Palette | null {
  try {
    const saved = localStorage.getItem(PALETTE_KEY);
    return isPalette(saved) ? saved : null;
  } catch {
    return null;
  }
}

function save(key: string, value: string | null): void {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
  } catch {
    // Storage can be full or blocked. The change still applies to this page.
  }
}

function readHint(): boolean {
  try {
    return localStorage.getItem(HINT_KEY) === '1';
  } catch {
    return false;
  }
}

/** The palette on the page, or null while the secret is still hidden. */
let palette: Palette | null = readPalette();
/** Whether the palette switch should draw the eye: from the unlock until it's hovered or focused. */
let hinting = readHint();
const listeners = new Set<(palette: Palette | null) => void>();

function notify(): void {
  for (const listener of [...listeners]) listener(palette);
}

export const theme = createTheme({
  transition: (context) => (palette === 'matrix' ? rain : pour)(context),
});

/** The current palette, or null if the reader hasn't found the secret. */
export function getPalette(): Palette | null {
  return palette;
}

/** True while the palette switch should draw the eye. */
export function isHinting(): boolean {
  return hinting && palette !== null;
}

/** The reader has found the palette switch: stop drawing the eye to it. */
export function stopHint(): void {
  if (!hinting) return;
  hinting = false;
  save(HINT_KEY, null);
  notify();
}

/** Call `listener` whenever the palette or the hint changes. Returns an unsubscribe function. */
export function subscribePalette(listener: (palette: Palette | null) => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

// Always the latest palette: a skipped transition may run this late.
function apply(): void {
  if (palette) root.dataset.palette = palette;
  else delete root.dataset.palette;
}

function update(next: Palette | null, trigger: Element | null, animate: boolean): void {
  if (next === palette) return;
  const from = palette ?? 'coffee';
  palette = next;
  if (!animate || from === (next ?? 'coffee')) apply();
  else if (next === 'matrix') theme.animate(apply, { trigger, transition: rain, darker: true });
  else theme.animate(apply, { trigger, transition: pour, darker: false });
  notify();
}

/**
 * Switch palette and save it. Into matrix the new palette rains down from
 * `trigger`; back to coffee the matrix drains away. The first switch unlocks
 * the palette switch, which then draws the eye until it's hovered or focused.
 */
export function setPalette(next: Palette, trigger: Element | null = null): void {
  if (palette === null) {
    hinting = true;
    save(HINT_KEY, '1');
  }
  save(PALETTE_KEY, next);
  update(next, trigger, true);
}

// Other tabs: follow along without animating, as Torreo does for the theme.
window.addEventListener('storage', (event) => {
  if (event.key === null || event.key === HINT_KEY) {
    hinting = readHint();
    notify();
  }
  if (event.key === null || event.key === PALETTE_KEY) update(readPalette(), null, false);
});

// The browser's UI color (theme-color) follows the page background, so it
// matches the palette and an explicit Light or Dark too. The meta tags in
// BaseLayout keep their system-based values for readers without JavaScript.
const themeColors = document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]');

function syncThemeColor(): void {
  const background = getComputedStyle(root).getPropertyValue('--bg').trim();
  if (background) for (const meta of themeColors) meta.content = background;
}

// Torreo sets data-theme inside its transition, after subscribers hear about it,
// so watch the attributes rather than the state.
new MutationObserver(syncThemeColor).observe(root, { attributes: true, attributeFilter: ['data-theme', 'data-palette'] });
syncThemeColor();
