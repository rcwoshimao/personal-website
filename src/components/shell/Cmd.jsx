// A command name in text, e.g. "type <Cmd>help</Cmd>": a bright chip that stands out from the
// output around it, and that runs the command when clicked, as if it had been typed (no keyboard
// needed on phones). The terminal's live prompt (ShellInput) does the running.
export const RUN_EVENT = 'shell:run';

export const runInShell = (command) => window.dispatchEvent(new CustomEvent(RUN_EVENT, { detail: command }));

const Cmd = ({ children, run = children }) => (
  <button
    type="button"
    className="term-cmd"
    title={`run: ${run}`}
    onClick={(e) => {
      // Not the terminal's own click, which would focus the prompt
      e.stopPropagation();
      runInShell(run);
    }}
  >
    {children}
  </button>
);

export default Cmd;
