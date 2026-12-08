// Column rain: a custom Torreo transition, and the secret in the first Torreo
// post. It uses only Torreo's public TransitionFunction API.
//
// To the darker theme, the new theme rains down the page in columns, starting
// at the button you pressed and spreading out. To the lighter theme it runs in
// reverse: the dark columns pull back up and uncover the light page. Glyphs run
// along the edge of each dark column as it moves.
import type { TransitionContext, TransitionFunction } from 'torreo';

/** Target column width in CSS pixels; the count adapts to the viewport. */
const COLUMN_PX = 28;
const MIN_COLUMNS = 12;
const MAX_COLUMNS = 72;
const RAIN_MS = 1400;
const REWIND_MS = 1100;
/** Fraction of the run that the column farthest from the button waits. */
const SPREAD = 0.3;
/** Extra random wait per column, as a fraction of the run. */
const JITTER = 0.2;
/** Shortest and longest time one column takes to cross the page. */
const FALL_MIN = 0.3;
const FALL_MAX = 0.5;
/** Above 1 the columns speed up as they fall, like something with weight. */
const GRAVITY = 1.5;
const SAMPLES = 60;
// Just outside the box, so edges that sit there are never seen.
const OUTSIDE_LEFT = -1;
const OUTSIDE_RIGHT = 101;
const OUTSIDE_TOP = -1;
const OUTSIDE_BOTTOM = 101;

/** Glyphs in a column's trail, counting the bright one at its edge. */
const TRAIL = 9;
/** How often the bright glyph changes, in ms. Slow enough to stay far from a flash. */
const HEAD_MS = 90;
/** How often a trail glyph may change, in ms. */
const TRAIL_MS = 450;
/** The last part of a column's run, during which its glyphs fade out. */
const FADE = 0.2;
const GLYPHS = '0123456789ABCDEF{}[]()<>=+*/;:$#&|!?';
/** The glyph layer's view transition name. It has to be unique on the page. */
const LAYER = 'torreo-rain';

const SNAPSHOTS = '::view-transition-old(root),::view-transition-new(root){animation:none;mix-blend-mode:normal}';
const OLD_ON_TOP = '::view-transition-old(root){z-index:1}';
// The glyph layer is its own snapshot group, above the page. Only its live new
// view is shown, and nothing animates it but the drawing.
const LAYER_STYLES =
  `::view-transition-group(${LAYER}){animation:none}` +
  `::view-transition-old(${LAYER}){display:none}` +
  `::view-transition-new(${LAYER}){animation:none;mix-blend-mode:normal}`;

export interface Column {
  /** When the column starts, as a fraction of the run. */
  delay: number;
  /** How long it takes to cross the page, as a fraction of the run. */
  fall: number;
}

const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));
const pct = (n: number) => `${n.toFixed(2)}%`;

/**
 * One timing per column. Columns nearer `origin` (a percent of the width) start
 * sooner. Every column finishes by the end of the run: delay + fall <= 1.
 */
export function columns(count: number, origin: number, random: () => number = Math.random): Column[] {
  return Array.from({ length: count }, (_, i) => {
    const centre = ((i + 0.5) / count) * 100;
    const delay = (Math.abs(centre - origin) / 100) * SPREAD + random() * JITTER;
    const fall = FALL_MIN + random() * (FALL_MAX - FALL_MIN);
    return { delay, fall };
  });
}

/** How far a column has got at time `t` (0 to 1 over the run), from 0 to 1. */
export function progress(column: Column, t: number): number {
  return clamp((t - column.delay) / column.fall, 0, 1) ** GRAVITY;
}

/** Where a dark column's lower edge is, in percent of the height. */
export function edge(column: Column, t: number, rewind: boolean): number {
  const span = OUTSIDE_BOTTOM - OUTSIDE_TOP;
  const p = progress(column, t);
  return rewind ? OUTSIDE_BOTTOM - span * p : OUTSIDE_TOP + span * p;
}

/**
 * A comb hanging from the top: column i covers the top of the page down to
 * `bottoms[i]` percent. It's one outline with a stepped lower edge, so the
 * point count stays fixed (the browser can interpolate between frames) and no
 * edge doubles back on itself. Columns at the top have zero height and sit just
 * outside the box.
 */
export function comb(bottoms: readonly number[]): string {
  const n = bottoms.length;
  const x = (i: number) => (i === 0 ? OUTSIDE_LEFT : i === n ? OUTSIDE_RIGHT : (i / n) * 100);
  const points: [number, number][] = [[OUTSIDE_LEFT, OUTSIDE_TOP]];
  bottoms.forEach((y, i) => points.push([x(i), y], [x(i + 1), y]));
  points.push([OUTSIDE_RIGHT, OUTSIDE_TOP]);
  return `polygon(${points.map(([a, b]) => `${pct(a)} ${pct(b)}`).join(', ')})`;
}

/** Keyframes for the snapshot on top. `rewind` runs the columns from the bottom back up. */
export function frames(cols: readonly Column[], rewind: boolean): Keyframe[] {
  const result: Keyframe[] = [];
  for (let i = 0; i <= SAMPLES; i++) {
    const offset = i / SAMPLES;
    result.push({ offset, clipPath: comb(cols.map((c) => edge(c, offset, rewind))) });
  }
  return result;
}

/** A glyph that stays put for `ms`, then may change. Same inputs, same glyph. */
function glyph(column: number, row: number, now: number, ms: number): string {
  let h = Math.imul(column + 1, 73856093) ^ Math.imul(row + 1, 19349663) ^ Math.imul(Math.floor(now / ms) + column, 83492791);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return GLYPHS[((h ^ (h >>> 16)) >>> 0) % GLYPHS.length]!;
}

interface Palette {
  head: string;
  trail: string;
  font: string;
}

/** The current theme's colors, read from the page's tokens. */
function palette(): Palette {
  const style = getComputedStyle(document.documentElement);
  const read = (name: string, fallback: string) => style.getPropertyValue(name).trim() || fallback;
  return {
    head: read('--text', '#f2e8dc'),
    trail: read('--brand', '#86c7a4'),
    font: read('--font-mono', 'ui-monospace, monospace'),
  };
}

/**
 * Glyphs along the edge of each dark column, drawn on a canvas that's its own
 * view transition group, above both snapshots. Its new view is live, so it
 * updates as the canvas is redrawn.
 */
function glyphLayer(
  context: TransitionContext,
  cols: readonly Column[],
  rewind: boolean,
  colors: () => Palette,
): (animation: Animation, duration: number) => void {
  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.cssText = `position:fixed;inset:0;width:100%;height:100%;pointer-events:none;view-transition-name:${LAYER}`;
  // In the page before the old snapshot is taken, so it's a group in both.
  document.body.append(canvas);
  context.addStyles(LAYER_STYLES);
  let frame = 0;
  context.signal.addEventListener(
    'abort',
    () => {
      cancelAnimationFrame(frame);
      canvas.remove();
    },
    { once: true },
  );

  return (animation, duration) => {
    const draw = canvas.getContext('2d');
    if (!draw) return;
    const { head, trail, font } = colors();
    const scale = window.devicePixelRatio || 1;
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    draw.scale(scale, scale);
    const cell = width / cols.length;
    draw.font = `700 ${Math.round(cell * 0.75)}px ${font}`;
    draw.textAlign = 'center';
    draw.textBaseline = 'middle';

    const render = () => {
      if (context.signal.aborted) return;
      const t = clamp(Number(animation.currentTime ?? 0) / duration, 0, 1);
      const now = performance.now();
      draw.clearRect(0, 0, width, height);
      cols.forEach((column, i) => {
        const p = (t - column.delay) / column.fall;
        if (p <= 0 || p >= 1) return;
        const fade = Math.min(1, (1 - p) / FADE);
        const bottom = (edge(column, t, rewind) / 100) * height;
        // The bright glyph sits in the last whole cell above the edge, inside the dark column.
        const last = Math.floor(bottom / cell) - 1;
        const x = (i + 0.5) * cell;
        for (let k = 0; k < TRAIL; k++) {
          const row = last - k;
          if (row < 0) break;
          if (row * cell > height) continue;
          draw.globalAlpha = fade * (k === 0 ? 1 : 0.85 * (1 - k / TRAIL));
          draw.fillStyle = k === 0 ? head : trail;
          draw.fillText(glyph(i, row, now, k === 0 ? HEAD_MS : TRAIL_MS), x, (row + 0.5) * cell);
        }
      });
      if (t < 1) frame = requestAnimationFrame(render);
      else draw.clearRect(0, 0, width, height);
    };
    render();
  };
}

/** Rain: see the top of this file. */
export const rain: TransitionFunction = (context) => {
  const falling = context.darker;
  // Rain: the new theme on top, growing down. Rewind: the old theme on top, pulling up.
  context.addStyles(falling ? SNAPSHOTS : SNAPSHOTS + OLD_ON_TOP);
  const width = window.innerWidth || 1;
  const origin = context.origin ? clamp((context.origin.x / width) * 100, 0, 100) : 50;
  const count = clamp(Math.round(width / COLUMN_PX), MIN_COLUMNS, MAX_COLUMNS);
  const cols = columns(count, origin);
  const duration = falling ? RAIN_MS : REWIND_MS;

  // The glyphs take the dark theme's colors. The page still shows the old theme
  // now, and the new one once the snapshots are ready.
  const before = falling ? null : palette();
  const startGlyphs = glyphLayer(context, cols, !falling, () => before ?? palette());

  void context.ready.then(() => {
    if (context.signal.aborted) return;
    const animation = document.documentElement.animate(frames(cols, !falling), {
      duration,
      easing: 'linear',
      fill: 'both',
      pseudoElement: falling ? '::view-transition-new(root)' : '::view-transition-old(root)',
    });
    context.signal.addEventListener('abort', () => animation.cancel(), { once: true });
    startGlyphs(animation, duration);
  });
};
