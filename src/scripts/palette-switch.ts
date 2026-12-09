// Wires up the palette switches on the page (see PaletteSwitch.astro): the
// Coffee and Matrix groups, and the caps that turn Matrix on and off.
import { isPalette } from './palette';
import { getPalette, isHinting, setPalette, stopHint, subscribePalette } from './theme';

const groups = [...document.querySelectorAll<HTMLElement>('[data-palette-switch]')];
const caps = [...document.querySelectorAll<HTMLButtonElement>('[data-palette-cap]')];

const render = () => {
  const current = getPalette() ?? 'coffee';
  for (const group of groups) {
    for (const button of group.querySelectorAll<HTMLButtonElement>('button')) {
      button.setAttribute('aria-pressed', String(button.dataset.paletteValue === current));
    }
  }
  for (const cap of caps) cap.setAttribute('aria-pressed', String(current === 'matrix'));
  for (const el of [...groups, ...caps]) el.toggleAttribute('data-hint', isHinting());
};
render();
subscribePalette(render);

for (const el of [...groups, ...caps]) {
  // Hover for a mouse; focus for a keyboard; a tap fires pointerenter too.
  el.addEventListener('pointerenter', stopHint);
  el.addEventListener('focusin', stopHint);
}

for (const group of groups) {
  group.addEventListener('click', (event) => {
    const button = (event.target as Element).closest('button');
    const value = button?.dataset.paletteValue;
    if (button && isPalette(value)) setPalette(value, button);
  });
}

for (const cap of caps) {
  cap.addEventListener('click', () => {
    setPalette(getPalette() === 'matrix' ? 'coffee' : 'matrix', cap);
  });
}
