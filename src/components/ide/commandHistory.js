// Commands the visitor has typed, newest last, shared by every terminal tab and kept in
// localStorage so they survive a reload. Storage can be blocked (private windows, strict
// settings); then history still works for the current visit, just isn't saved.
const KEY = 'shell-history';
const MAX = 50;

const load = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    return Array.isArray(saved) ? saved.filter((c) => typeof c === 'string').slice(-MAX) : [];
  } catch {
    return [];
  }
};

let commands = load();

export const pastCommands = () => commands;

// Records a command, skipping an exact repeat of the one before it (like bash's ignoredups)
export const remember = (command) => {
  if (commands[commands.length - 1] === command) return;
  commands = [...commands, command].slice(-MAX);
  try {
    localStorage.setItem(KEY, JSON.stringify(commands));
  } catch {
    // not saved; still in memory for this visit
  }
};
