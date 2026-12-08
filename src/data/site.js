import { projectsData } from './personal-data';
import { tagSlug } from '../services/tags';

// Every page and file of the site, as the explorer shows it. The explorer, the tabs, and the
// shell's `cd` and `ls` all read from here, so a new page only needs adding once.
//
//   id        doubles as its path (e.g. misc/ucsd-courses)
//   label     the name shown in the explorer and on its tab
//   page      it opens as a tab (pages are listed in App.jsx)
//   href      a plain link instead, opened in a new browser tab
//   section   a section of home instead: opens home and scrolls to it (the element with id home-<section>)
//   children  makes it a folder
export const SITE = {
  id: 'root', label: 'jiayingchen.dev', children: [
    {
      // Home is busy, so its sections are listed under it, each a shortcut to that part of the page.
      // Named as scripts: each one "prints" its part of home.
      id: 'home', label: 'home/', page: true, children: [
        ['whoami', 'whoami'],
        ['featured', 'featured-projects'],
        ['teaching', 'teaching-experience'],
        ['github', 'github-contributions'],
        ['stack', 'tech-stack'],
        ['blog', 'recent-blog-posts'],
      ].map(([section, name]) => ({ id: `home/${section}`, label: `${name}.sh`, section })),
    },
    {
      id: 'projects', label: 'projects/', page: true,
      children: projectsData.map(({ name, link }) => ({
        id: `projects/${tagSlug(name)}`, label: `${tagSlug(name)}.exe`, href: link,
      })),
    },
    {
      id: 'misc', label: 'misc/', page: true, children: [
        { id: 'misc/ucsd-courses', label: 'ucsd-courses.md', page: true },
        { id: 'misc/tech-resources', label: 'tech-resources.md', page: true },
      ],
    },
    { id: 'blog', label: 'blog.md', page: true },
    { id: 'credits', label: 'credits.txt', page: true },
  ],
};

// Every node by id
export const NODES = {};
const index = (node) => {
  NODES[node.id] = node;
  node.children?.forEach(index);
};
index(SITE);
