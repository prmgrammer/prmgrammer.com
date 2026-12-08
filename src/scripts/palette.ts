// The site's palettes: coffee, and matrix, the secret in the first Torreo post.
// Torreo handles light and dark; the palette is a second setting on top of it,
// in data-palette on <html>. Shared by the head script (inlined at build time)
// and the palette controller in theme.ts.

export const PALETTES = ['coffee', 'matrix'] as const;
export type Palette = (typeof PALETTES)[number];

/**
 * localStorage key. Nothing saved means the secret hasn't been found, and the
 * page has no data-palette (coffee, with the palette switch hidden). Once it's
 * found, the saved value is the reader's palette.
 */
export const PALETTE_KEY = 'palette';

/** localStorage key, set while the palette switch should draw the eye. */
export const HINT_KEY = 'palette-hint';

export const isPalette = (value: unknown): value is Palette => PALETTES.includes(value as Palette);

/**
 * Inline in <head>, before the stylesheets: restores a found palette before the
 * first paint, so a matrix page never flashes coffee.
 */
export const paletteHeadScript =
  `try{var p=localStorage.getItem(${JSON.stringify(PALETTE_KEY)});` +
  `if(${PALETTES.map((p) => `p===${JSON.stringify(p)}`).join('||')})document.documentElement.dataset.palette=p}catch(e){}`;
