/**
 * A Shiki transformer that puts every code block in a figure, with the
 * filename from the fence as its caption:
 *
 *   ```ts title="flicker.ts"
 *
 * becomes
 *
 *   <figure class="code">
 *     <figcaption>flicker.ts</figcaption>
 *     <pre>…</pre>
 *   </figure>
 *
 * The Copy button is added in the browser (see Prose.astro), so it only
 * appears when it can work.
 */
export function codeFigure() {
  return {
    name: 'code-figure',
    root(root) {
      const title = titleFrom(this.options.meta?.__raw);
      const caption = title && {
        type: 'element',
        tagName: 'figcaption',
        properties: {},
        children: [{ type: 'text', value: title }],
      };
      return {
        type: 'root',
        children: [
          {
            type: 'element',
            tagName: 'figure',
            properties: { className: ['code'] },
            children: caption ? [caption, ...root.children] : root.children,
          },
        ],
      };
    },
  };
}

/** Reads title="…" or title='…' from a code fence's meta string. */
function titleFrom(meta = '') {
  return /(?:^|\s)title=(?:"([^"]*)"|'([^']*)')/.exec(meta)?.slice(1).find(Boolean);
}
