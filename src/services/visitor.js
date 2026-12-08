// What the WHOAMI command "knows" about whoever is visiting: only what their browser already tells
// every page (device, graphics chip, battery, local time, time zone, screen, dark mode, privacy
// settings, the page that linked here), what they've done on this site since it loaded (time spent,
// tab switches, commands typed, tabs opened), plus a visit count and an "owner" flag kept in their
// own browser's storage. Nothing is sent anywhere or kept anywhere else. It's a joke, not tracking.
//
// The owner flag is how the site recognizes Rebecca: running the hidden IAMREBECCA command marks
// that browser as hers. Anyone who reads the site's code could do the same, which is fine, since
// all it changes is what WHOAMI says.

import { createElement, Fragment } from 'react';
import Cmd from '../components/shell/Cmd';

const VISITS_KEY = 'visits';
const OWNER_KEY = 'owner';
const COUNTED_KEY = 'visit-counted'; // in sessionStorage, so a visit is counted once per tab

// Storage can be off (private windows, blocked cookies); then nothing is remembered
const read = (store, key) => { try { return store.getItem(key); } catch { return null; } };
const write = (store, key, value) => { try { store.setItem(key, value); } catch { /* not kept */ } };
const remove = (store, key) => { try { store.removeItem(key); } catch { /* nothing kept */ } };

// What they've done here since the site loaded (forgotten when the page closes)
const session = { tabSwitches: 0, commands: 0, tabs: new Set(), battery: null };

// Called once when the site loads: counts this visit (once per tab) and starts noticing tab
// switches and the battery level
export const startVisit = () => {
  if (!read(sessionStorage, COUNTED_KEY)) {
    write(sessionStorage, COUNTED_KEY, '1');
    write(localStorage, VISITS_KEY, String(visitCount() + 1));
  }
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') session.tabSwitches += 1;
  });
  // Only some browsers (Chrome, Edge) share the battery; elsewhere WHOAMI just skips it
  navigator.getBattery?.().then((battery) => { session.battery = battery; }).catch(() => {});
};

// Called by the shell and the tabs, for WHOAMI to report
export const recordCommand = () => { session.commands += 1; };
export const recordTab = (id) => { if (id !== 'home') session.tabs.add(id); };

export const visitCount = () => Number(read(localStorage, VISITS_KEY)) || 0;

export const isOwner = () => read(localStorage, OWNER_KEY) === 'rebecca';
export const setOwner = (on) => (on ? write(localStorage, OWNER_KEY, 'rebecca') : remove(localStorage, OWNER_KEY));

// "a Mac", "an iPhone"... and the browser, from the user agent string
const deviceOf = (ua) => {
  if (/iPhone/.test(ua)) return 'an iPhone';
  if (/iPad/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) return 'an iPad';
  if (/Android/.test(ua)) return /Mobile/.test(ua) ? 'an Android phone' : 'an Android tablet';
  if (/CrOS/.test(ua)) return 'a Chromebook';
  if (/Macintosh|Mac OS X/.test(ua)) return 'a Mac';
  if (/Windows/.test(ua)) return 'a Windows PC';
  if (/Linux/.test(ua)) return 'a Linux machine (respect)';
  return 'a mystery device';
};
const browserOf = (ua) => {
  if (/Edg\//.test(ua)) return 'Edge';
  if (/OPR\/|Opera/.test(ua)) return 'Opera';
  if (/Firefox|FxiOS/.test(ua)) return 'Firefox';
  if (/Chrome|CriOS/.test(ua)) return 'Chrome';
  if (/Safari/.test(ua)) return 'Safari';
  return 'a browser I don\'t recognize';
};

// The city in the time zone's name, e.g. "America/Los_Angeles" -> "Los Angeles"
const zoneCity = () => {
  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
  return zone.includes('/') ? zone.split('/').pop().replace(/_/g, ' ') : '';
};

// The graphics chip's name, if the browser shares it, e.g. "Apple M2" or "NVIDIA GeForce RTX 4070"
let gpu;
const gpuName = () => {
  if (gpu !== undefined) return gpu;
  gpu = null;
  try {
    const gl = document.createElement('canvas').getContext('webgl');
    const info = gl?.getExtension('WEBGL_debug_renderer_info');
    const raw = info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : '';
    // Browsers wrap it, e.g. "ANGLE (Apple, ANGLE Metal Renderer: Apple M2, Unspecified Version)"
    const name = raw
      .replace(/^ANGLE \(/, '').replace(/\)$/, '')
      .split(',').map((part) => part.trim())
      .filter((part) => /Apple M|GeForce|RTX|GTX|Radeon|Intel|Iris|Adreno|Mali/i.test(part))
      .sort((a, b) => b.length - a.length)[0]; // the most detailed part, e.g. not just "Intel"
    if (name) {
      gpu = name.replace(/^ANGLE Metal Renderer: /, '').replace(/\s*\(0x[0-9a-f]+\)/i, '')
        .replace(/Direct3D.*$/, '').replace(/\((R|TM)\)/gi, '').replace(/\s+/g, ' ').trim();
    }
  } catch { /* not shared */ }
  return gpu;
};

const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
const ordinal = (n) => {
  const tail = n % 100 >= 11 && n % 100 <= 13 ? 'th' : { 1: 'st', 2: 'nd', 3: 'rd' }[n % 10] ?? 'th';
  return `${n}${tail}`;
};

// The facts WHOAMI reveals, one per run, in this order. Each returns its lines, or null when the
// browser doesn't share that (then it's skipped). `owner` is true on Rebecca's own browsers.
const FACTS = [
  // How many times they've been here
  (owner) => {
    const visits = visitCount();
    if (owner) return [`you've opened this site ${plural(visits, 'time')} on this browser.`, 'yes, I counted. no, I won\'t tell anyone'];
    if (visits > 1) return [`this is your ${ordinal(visits)} visit.`, visits > 4 ? 'at this point you should just bookmark me' : 'we should stop meeting like this'];
    return ['first time here? welcome!', createElement(Fragment, null, 'make yourself at home. type ', createElement(Cmd, null, 'help'), ' to look around')];
  },

  // Their device and browser
  () => {
    const ua = navigator.userAgent;
    const device = deviceOf(ua), browser = browserOf(ua);
    const quip = {
      Safari: /Mac|iPhone|iPad/.test(device) ? 'a true apple loyalist' : 'interesting choice',
      Chrome: 'you and 65% of the internet',
      Firefox: 'a person of principle',
      Edge: '...on purpose?',
      Opera: 'opera?? in this economy?',
    }[browser] ?? 'never heard of it, and I\'m a website';
    return [`you're on ${device}, using ${browser}.`, quip];
  },

  // Their graphics chip
  () => {
    const name = gpuName();
    if (!name) return null;
    if (/RTX|GTX|Radeon RX/i.test(name)) return [`your graphics card is an ${name}.`, 'gamer spotted. what are you playing after this?'];
    if (/Apple M/i.test(name)) return [`you're running on an ${name} chip.`, 'your laptop is probably faster than the server hosting this site'];
    return [`your graphics chip: ${name}.`, 'it\'s doing its best, and that\'s all we can ask'];
  },

  // Their battery
  () => {
    const b = session.battery;
    if (!b) return null;
    const pct = Math.round(b.level * 100);
    if (b.charging) return [`you're at ${pct}% battery, and charging.`, 'responsible. I like that'];
    if (pct <= 20) return [`you're at ${pct}% battery.`, 'plug in before you finish reading my resume'];
    if (pct >= 80) return [`you're at ${pct}% battery.`, 'fully charged and ready to hire'];
    return [`you're at ${pct}% battery.`, 'plenty left for scrolling through my projects'];
  },

  // Their local time
  (owner) => {
    const now = new Date();
    const time = now.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
    const day = now.toLocaleDateString([], { weekday: 'long' });
    const city = zoneCity();
    const hour = now.getHours();
    const weekend = now.getDay() === 0 || now.getDay() === 6;
    const quip = hour < 5 ? (owner ? 'you should be asleep, not fiddling with your website' : 'go to sleep. my projects will still be here tomorrow')
      : hour < 9 ? 'early bird, huh. coffee first?'
      : weekend ? `browsing portfolios on a ${day.toLowerCase()}? dedication`
      : hour < 12 ? 'good morning!'
      : hour < 14 ? 'lunch break browsing? no judgment'
      : hour < 18 ? 'shouldn\'t you be working? (unless this IS your work. hi recruiter)'
      : hour < 22 ? 'evening scroll. cozy'
      : owner ? 'late night website tweaking again?' : 'up late, huh';
    return [`it's ${time} on a ${day}${city ? ` in ${city}` : ''}.`, quip];
  },

  // Where they came from
  (owner) => {
    if (owner) return null;
    let host = '';
    try { host = new URL(document.referrer).hostname; } catch { return null; }
    if (!host || host === window.location.hostname) return null;
    if (/linkedin\.|joinhandshake\./.test(host)) {
      return [`you came here from ${/linkedin/.test(host) ? 'linkedin' : 'handshake'}.`, 'hi recruiter 👋 (I\'ll act professional now)'];
    }
    if (/github\./.test(host)) return ['you came here from github.', 'checking my commits? they\'re mostly "fix typo"'];
    if (/google\./.test(host)) return ['you googled me.', 'flattered, honestly'];
    return [`you came here from ${host.replace(/^www\./, '')}.`, 'thanks for clicking through!'];
  },

  // Dark mode or light mode
  () => (window.matchMedia?.('(prefers-color-scheme: dark)').matches
    ? ['you use dark mode.', 'good taste. this site would\'ve blinded you otherwise']
    : ['you use light mode.', '...on a terminal-themed website. bold']),

  // Their screen
  () => {
    const retina = window.devicePixelRatio >= 2;
    const cores = navigator.hardwareConcurrency;
    return [
      `your screen is ${window.screen.width}×${window.screen.height}${retina ? ', a fancy retina one' : ''}.`,
      cores ? `and ${plural(cores, 'cpu core')}, all of them looking at my website right now` : 'perfect for looking at my website',
    ];
  },

  // Their privacy settings (Global Privacy Control, or the older "do not track")
  () => (navigator.globalPrivacyControl || navigator.doNotTrack === '1'
    ? ['you asked websites not to track you.', 'I respect that... mostly 👀']
    : null),

  // What they've done here since the site loaded
  () => {
    const minutes = Math.floor(performance.now() / 60000);
    const lines = [minutes < 1 ? 'you\'ve been here less than a minute.' : `you've been here ${plural(minutes, 'minute')}.`];
    if (session.tabSwitches) lines.push(`you switched away and came back ${plural(session.tabSwitches, 'time')}. distracted?`);
    if (session.commands > 1) lines.push(`you've typed ${plural(session.commands, 'command')}. you're a natural`);
    if (session.tabs.size) lines.push(`you've opened ${plural(session.tabs.size, 'tab')} here. thorough`);
    if (lines.length === 1) lines.push('and you\'re already asking who you are. deep');
    return lines;
  },
];

// Which fact the next WHOAMI reveals (starts over when the page reloads), and whether one has been
// told yet this time round
let nextFact = 0;
let toldOne = false;

// The next fact for WHOAMI, as { lines, first, last }: `first` for the first fact of each round
// (when WHOAMI explains that this is all harmless); once every fact has been told it returns
// { lines: null, last: true } and the next call starts over from the first
export const nextWhoami = () => {
  const owner = isOwner();
  while (nextFact < FACTS.length) {
    const lines = FACTS[nextFact++](owner);
    if (lines) {
      const first = !toldOne;
      toldOne = true;
      return { lines, first, last: false };
    }
  }
  nextFact = 0;
  toldOne = false;
  return { lines: null, first: false, last: true };
};
