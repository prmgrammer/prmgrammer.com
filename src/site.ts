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
};
