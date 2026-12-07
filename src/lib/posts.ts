import { getCollection, type CollectionEntry } from 'astro:content';

export type Post = CollectionEntry<'posts'>;
export type PostType = Post['data']['type'];

/**
 * Every post, newest first. Drafts show in `astro dev` so they can be previewed,
 * and are left out of the build.
 */
export async function getPosts(): Promise<Post[]> {
  const posts = await getCollection('posts', ({ data }) => import.meta.env.DEV || !data.draft);
  return posts.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}

export function postUrl(post: Post): string {
  return `/posts/${post.id}/`;
}

export const typeLabels: Record<PostType, string> = {
  post: 'Post',
  tutorial: 'Tutorial',
  devlog: 'Devlog',
};

const WORDS_PER_MINUTE = 220;

/** Reading time in whole minutes, from the post's source. */
export function readingMinutes(post: Post): number {
  const text = (post.body ?? '')
    .replace(/\{\/\*[\s\S]*?\*\/\}/g, ' ') // MDX comments
    .replace(/<!--[\s\S]*?-->/g, ' ') // HTML comments
    .replace(/^\s*(import|export)\s.*$/gm, ' ') // MDX imports and exports
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1') // links and images: keep the text
    .replace(/[#>*_`~|-]+/g, ' '); // Markdown punctuation
  const words = text.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / WORDS_PER_MINUTE));
}

/** Dates are written as plain days in frontmatter, so format them in UTC. */
export function formatDate(date: Date, { year = true } = {}): string {
  return date.toLocaleDateString('en-US', {
    timeZone: 'UTC',
    month: 'long',
    day: 'numeric',
    ...(year && { year: 'numeric' }),
  });
}

/** "December 6" for this year, "December 6, 2025" for earlier ones. */
export function formatShortDate(date: Date): string {
  return formatDate(date, { year: date.getUTCFullYear() !== new Date().getUTCFullYear() });
}

export function tagUrl(tag: string): string {
  return `/tags/${tag}/`;
}

export function seriesUrl(id: string): string {
  return `/series/${id}/`;
}
