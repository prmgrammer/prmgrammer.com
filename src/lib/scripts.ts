import { getCollection, type CollectionEntry } from 'astro:content';

export type Script = CollectionEntry<'scripts'>;

/** Every script, by name. Drafts show in `astro dev` and are left out of the build. */
export async function getScripts(): Promise<Script[]> {
  const scripts = await getCollection('scripts', ({ data }) => import.meta.env.DEV || !data.draft);
  return scripts.sort((a, b) => a.data.name.localeCompare(b.data.name));
}

export function scriptUrl(script: Script): string {
  return `/scripts/${script.id}/`;
}
