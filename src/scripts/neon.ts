// Neon signs for the matrix palette. Any element with data-neon becomes a Nitor
// sign while the matrix palette is on, and goes back to plain text when it's off.
// Colors come from --neon-* in tokens.css, so they follow light and dark.
//
// The palette changes inside a view transition, so watch data-palette rather
// than the palette state: the sign lights once the new palette is on the page.
import { neonText, type NeonTextController } from 'glyph-nitor';

const root = document.documentElement;
const signs = new Map<HTMLElement, NeonTextController>();

function sync(): void {
  const matrix = root.dataset.palette === 'matrix';
  for (const el of document.querySelectorAll<HTMLElement>('[data-neon]')) {
    const sign = signs.get(el);
    if (matrix && !sign) {
      const created = neonText(el, {
        color: 'var(--neon-glow)',
        litColor: 'var(--neon-lit)',
        offColor: 'var(--neon-off)',
      });
      signs.set(el, created);
      void created.ignite();
    } else if (!matrix && sign) {
      sign.destroy();
      signs.delete(el);
    }
  }
}

new MutationObserver(sync).observe(root, { attributes: true, attributeFilter: ['data-palette'] });
sync();
