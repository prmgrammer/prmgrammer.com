export const site = {
  title: 'prmgrammer',
  url: 'https://prmgrammer.com',
  author: 'Paul McIntosh',
  description:
    'Field notes from Paul McIntosh. Web systems by day; Linux, games and side projects after hours.',
  /** The brand color: 'green' or 'blue'. Both are defined in src/styles/tokens.css. */
  brand: 'green' as 'green' | 'blue',
  nav: [
    { label: 'Posts', href: '/posts/' },
    { label: 'Devlogs', href: '/devlogs/' },
    { label: 'Tutorials', href: '/tutorials/' },
    { label: 'Scripts', href: '/scripts/' },
    { label: 'About', href: 'https://pmcintosh.com' },
  ],
  links: {
    portfolio: 'https://pmcintosh.com',
    github: 'https://github.com/prmgrammer',
    rss: '/rss.xml',
  },
  /** Where reader questions go. Shown at the end of every post. */
  email: 'mail@pmcintosh.com',
};

/**
 * Projects with their own series of posts. A post joins one through `series` in
 * its frontmatter, using the key here. Each gets a page at /series/<key>/, and
 * the home page lists them under Devlogs.
 */
export const series = {
  nitor: {
    title: 'Nitor',
    summary: 'Neon text and frame effects that stay under the flash limit.',
  },
  torreo: {
    title: 'Torreo',
    summary: 'Light and dark themes with no flash on load, and a pour-in switch between them.',
  },
  'pmcintosh-com': {
    title: 'pmcintosh.com',
    summary: 'Rebuilding my portfolio after seven years.',
  },
  gyroll: {
    title: 'Gyroll',
    summary: 'A Godot game on its way to Steam under Procompile.',
  },
} satisfies Record<string, { title: string; summary: string }>;

export type SeriesId = keyof typeof series;
export const seriesIds = Object.keys(series) as [SeriesId, ...SeriesId[]];

/** The scripts listed on the home page. */
export const scripts = [
  {
    name: 'exclude.sh',
    summary: 'Keep private files out of public submodules without touching their .gitignore.',
  },
  {
    name: 'sync-workspace.sh',
    summary: 'Pull a workspace and put every submodule back on main, ready to work.',
  },
];
