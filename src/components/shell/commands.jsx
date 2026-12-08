// Every terminal command lives here.
//
// Each command is its own entry:
//   NAME: {
//     description: 'shown in HELP',
//     run: (args, shell) => ['line 1', 'line 2'],   // returns the lines to print
//   },
//
// To print an error (red mark next to the command), return fail('line 1', ...) instead.
// To ask a question first, return ask(question, ['y', 'n'], (choice) => lines) instead.
// An answer can also return { lines, after: () => ... } to do something once its lines finish printing.
// Add `hidden: true` to show the command as *** with description ??? in HELP.
//
// `args` is everything typed after the command name, split on spaces
// (e.g. "theme pink" -> run(['pink'])). Names are matched ignoring case.
// `shell` holds UI actions from shellContext.js (e.g. shell.open('projects')).

import ExtLink from '../ExtLink/ExtLink';
import Cmd from './Cmd';
import { projectsData } from '../../data/personal-data';
import { SITE, NODES } from '../../data/site';
import { tagSlug } from '../../services/tags';
import { BLOG_URL } from '../../services/blog';
import { credits } from '../../data/credits';
import { nextWhoami, isOwner, setOwner } from '../../services/visitor';
import alienCat from '../../experiences/home/art/alien-cat.txt?raw';

// Braille art for MIAO, one entry per line
const ALIEN_CAT = alienCat.replace(/\n+$/, '').split('\n');

// Marks a command's output as an error
export const fail = (...lines) => ({ error: true, lines });

// Asks a question; the shell waits for one of `choices`, then prints answer(choice)
export const ask = (question, choices, answer) => ({ lines: [], ask: { question, choices, answer } });

// Turns what a command returns (a list of lines, fail(...) or ask(...)) into { lines, error, ask? }
export const toResult = (result) => (Array.isArray(result) ? { lines: result, error: false } : { lines: [], error: false, ...result });

const ART_PORTFOLIO = 'https://rcwoshimao.xyz/';

const openTab = (url) => {
  const tab = window.open(url, '_blank');
  if (tab) tab.opener = null;
};

// Opened after the banner prints. Browsers may block a tab opened this late after the
// key press; the printed link is the fallback.
const openPortfolio = () => openTab(ART_PORTFOLIO);

const termLink = (url) => <ExtLink href={url}>{url}</ExtLink>;

const ACCESS_DENIED = [
  'Exception in thread "main" java.lang.SecurityException: access denied',
  '    ◤◢◤◢◤╭(°A°`)╮◢◤◢◤◢',
  '    at dev.jiayingchen.security.AccessGuard.check(AccessGuard.java:42)',
  '    at dev.jiayingchen.security.AccessGuard.require(AccessGuard.java:27)',
  '    at dev.jiayingchen.shell.commands.Discombobulate.run(Discombobulate.java:17)',
  '    at dev.jiayingchen.shell.CommandRunner.execute(CommandRunner.java:88)',
  '    at dev.jiayingchen.shell.CommandRunner.lambda$dispatch$0(CommandRunner.java:61)',
  '    at java.base/java.util.Optional.ifPresent(Optional.java:178)',
  '    at dev.jiayingchen.shell.Terminal.handleInput(Terminal.java:213)',
  '    at dev.jiayingchen.shell.Terminal.lambda$start$1(Terminal.java:96)',
  '    at java.base/java.lang.Thread.run(Thread.java:1583)',
  'Caused by: dev.jiayingchen.security.RecruiterDetectedException: user answered "y" to "are you a recruiter?"',
  '    at dev.jiayingchen.security.RecruiterFilter.screen(RecruiterFilter.java:7)',
  '    at dev.jiayingchen.security.AccessGuard.check(AccessGuard.java:39)',
  '    ... 9 more',
];

// Printed one block per line
const HIGH_ENERGY = '◢◤◢◤◢◤◢◤◢◤◢◤ ◢◤◢◤◢◤前方高能！前方高能！◢◤◢◤◢◤ ◢◤◢◤◢◤◢◤◢◤◢◤◢◤◢◤◢◤◢◤◢◤◢◤ ◢◤◢◤◢◤挡住屏幕◢◤◢◤◢◤ ◢◤◢◤◢◤◢◤◢◤◢◤◢◤◢◤ ◢◤◢◤◢'.split(' ');

// Places `cd` can go, mapped to the page they open: every top-level page of the site map
// (cd home, cd projects, ...), plus a few aliases
const CD_TARGETS = {
  ...Object.fromEntries(SITE.children.filter((n) => n.page).map(({ id }) => [id, id])),
  '~': 'home',
  blogs: 'blog',
};

// Files in the explorer (by name, and by path inside their folder), so `cd` into one says "not a directory"
const FILES = new Set();
const addFiles = (folder) => folder.children.forEach((node) => {
  if (node.children) return addFiles(node);
  FILES.add(node.label);
  if (folder !== SITE) FILES.add(`${folder.id}/${node.label}`);
});
addFiles(SITE);

// What `ls` prints in a folder with nothing in it; each repeat gets a little more exasperated
const EMPTY_LS = [
  ['nothing to list. this folder is empty ¯\\_(ツ)_/¯', <>try: <Cmd>cd projects</Cmd></>],
  ['still empty.'],
  ["i promise it's empty."],
  ['(╯°□°)╯︵ ┻━┻  there is nothing here'],
  ['┬─┬ノ( º _ ºノ)  ok i put the table back. still empty though'],
];
let emptyLsCount = 0;

// `ls` in any other folder: its files as clickable names, opening a tab, a link, or a section of home
const listFolder = (folder, shell) => [
  <div className="ls-grid">
    {folder.children.map(({ id, label, page, href, section }) => (page || section ? (
      <button key={id} type="button" className="term-link ls-file"
        onClick={() => (section ? shell.jumpTo(section) : shell.open(id))}>
        {label}
      </button>
    ) : (
      <ExtLink key={id} href={href} title={label}>{label}</ExtLink>
    )))}
  </div>,
];

// `ls` in projects: every project as a clickable file name, optionally filtered by --tag=<tag>
const listProjects = (args) => {
  const tagArg = args.find((a) => a.startsWith('--tag='));
  const tag = tagArg?.slice('--tag='.length).toLowerCase();
  const projects = tag
    ? projectsData.filter(({ keywords = [] }) => keywords.some((k) => tagSlug(k) === tag))
    : projectsData;
  if (!projects.length) return fail(`ls: no projects tagged '${tag}'`);
  return [
    <div className="ls-grid">
      {projects.map(({ name, link }) => (
        <ExtLink key={name} href={link} title={`${tagSlug(name)}.exe`}>
          {tagSlug(name)}.exe
        </ExtLink>
      ))}
    </div>,
    `${projects.length} item${projects.length === 1 ? '' : 's'}`,
  ];
};

export const COMMANDS = {
  HELP: {
    description: 'list available commands',
    // Every command as a chip that runs it when clicked, its description lined up beside it
    run: () => {
      const width = Math.max(...Object.keys(COMMANDS).map((name) => name.length));
      return [
        ...Object.entries(COMMANDS).map(([name, { description = '', hidden }]) => (hidden ? (
          <span>{`${'*'.repeat(name.length).padEnd(width + 2)}???`}</span>
        ) : (
          <span><Cmd>{name.toLowerCase()}</Cmd>{' '.repeat(width + 2 - name.length)}{description}</span>
        ))),
        <span className="term-comment">(click a command to run it, or type it)</span>,
      ];
    },
  },

  CD: {
    description: 'go to a folder: home, projects, blog, misc',
    run: (args, shell) => {
      // "cd" alone goes home; "~/", a leading "./" and trailing "/" are ignored
      const target = (args[0] ?? '~').toLowerCase().replace(/^(~|\.)\//, '').replace(/\/$/, '');
      const page = CD_TARGETS[target];
      if (FILES.has(target)) return fail(`cd: not a directory: ${args[0]}`);
      if (!page) return fail(`cd: no such file or directory: ${args[0]}`);
      shell.open(page);
      return [];
    },
  },

  LS: {
    description: 'list what is in this folder (in projects: ls --tag=<tag>)',
    run: (args, shell) => {
      if (shell.path === 'projects') return listProjects(args);
      const folder = NODES[shell.path || 'root']; // no path: the root, where credits.txt is
      if (folder?.children) return listFolder(folder, shell);
      const lines = EMPTY_LS[Math.min(emptyLsCount, EMPTY_LS.length - 1)];
      emptyLsCount++;
      return lines;
    },
  },

  CLEAR: {
    description: 'clear the commands typed so far',
    run: () => ({ lines: [], clear: true }),
  },

  DISCOMBOBULATE: {
    description: 'open my art portfolio',
    hidden: true,
    run: () =>
      ask('are you a recruiter?', ['y', 'n'], (choice) => {
        if (choice === 'y') return fail(...ACCESS_DENIED);
        return {
          lines: [
            ...HIGH_ENERGY,
            '',
            <>opening {termLink(ART_PORTFOLIO)} ...</>,
          ],
          after: openPortfolio,
        };
      }),
  },

  BLOG: {
    description: 'open my blog (asks first)',
    run: () =>
      ask(`open ${new URL(BLOG_URL).host} in a new tab?`, ['y', 'n'], (choice) => {
        if (choice === 'n') return [<>ok, staying here. type <Cmd>blog</Cmd> if you change your mind</>];
        // Opened right away, while the answer still counts as a click/key press, so it isn't blocked
        openTab(BLOG_URL);
        return [<>opening {termLink(BLOG_URL)} ...</>];
      }),
  },

  REWIND: {
    description: 'revisit an older design of my personal website',
    hidden: false,
    run: () =>
      ask('travel back to the old version of this site?', ['y', 'n'], (choice) => {
        if (choice === 'n') return ['ok, staying in the present'];
        return {
          lines: [
            '$ git checkout v1',
            'HEAD is now at ef865ad finished adding new project',
            '◀◀ rewinding ...',
          ],
          // Same tab, so the browser's back button returns here
          after: () => window.location.assign('/v1/'),
        };
      }),
  },

  CREDITS: {
    description: 'who made the art on this site',
    run: (args, shell) => [
      ...credits.flatMap(({ title, items }, i) => [
        ...(i ? [''] : []),
        <span className="term-comment"># {title}</span>,
        ...items.map(({ name, href, note }) => (
          <span>
            {href ? <ExtLink href={href} className="credit-name">→ {name}</ExtLink> : <span className="credit-name">→ {name}</span>}
            {note && <span className="credit-note"> {note}</span>}
          </span>
        )),
      ]),
      '',
      <button type="button" className="term-link" onClick={() => shell.open('credits')}>→ open credits.txt</button>,
    ],
  },

  MIAO: {
    description: 'miao',
    // The alien cat, printed one line at a time
    run: () => ALIEN_CAT.map((line) => <span className="term-art">{line}</span>),
  },

  // Prints "guest" like a real terminal, then one thing the browser gives away about them; each run
  // reveals the next, and after the last it starts over (all read in their browser; see
  // services/visitor.js). On Rebecca's own browsers it knows it's her.
  WHOAMI: {
    description: 'who am i',
    run: () => {
      const owner = isOwner();
      const { lines, first, last } = nextWhoami();
      const comment = (text) => <span className="term-comment">{text}</span>;
      if (last) {
        return [
          owner ? 'rebecca' : 'guest',
          'that\'s everything I know about you.',
          '...for now 👀',
          comment(<>(just a reminder: none of it was saved or sent anywhere. thanks for playing along! type <Cmd>whoami</Cmd> to start over)</>),
        ];
      }
      return [
        owner ? 'rebecca' : 'guest',
        ...lines,
        // The first fact each round comes with a reassurance, so nobody wonders if they're tracked
        ...(first ? [comment('(don\'t worry, this is just for fun! it\'s only what your browser already tells every website,'),
          comment(' worked out right here on your device. nothing is saved, sent, or tracked. promise ✦)')] : []),
        comment(<>(type <Cmd>whoami</Cmd> again. I know more)</>),
      ];
    },
  },

  // Marks this browser as Rebecca's, so WHOAMI greets her ("iamrebecca forget" undoes it). It's kept
  // in this browser only, so run it once on each browser she uses.
  IAMREBECCA: {
    description: 'tell the site who you are',
    hidden: true,
    run: ([arg]) => {
      if (arg?.toLowerCase() === 'forget') {
        setOwner(false);
        return ['ok, this browser is a guest again'];
      }
      setOwner(true);
      return [<>hi rebecca! I'll remember you on this browser. try: <Cmd>whoami</Cmd></>, '(to undo: iamrebecca forget)'];
    },
  },

  WHOAREYOU: {
    description: 'who are you',
    run: () => ['NYA'],
  },
};

// Printed when nothing matches
export const fallback = (name) =>
  fail(<>Could not recognize command: {name}. Type <Cmd>help</Cmd> for a list of allowed commands</>);

// Finds the command for a line of input and runs it; returns { lines, error, ask? }
export const runCommand = (input, shell) => {
  const [name, ...args] = input.trim().split(/\s+/);
  const key = Object.keys(COMMANDS).find((k) => k.toLowerCase() === name.toLowerCase());
  return toResult(key ? COMMANDS[key].run(args, shell) : fallback(name));
};
