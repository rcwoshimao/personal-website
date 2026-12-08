import { Fragment, useContext, useEffect, useRef, useState } from 'react';
import { VscError } from 'react-icons/vsc';
import Prompt from '../Prompt/Prompt';
import PrintLines from '../PrintLines/PrintLines';
import { runCommand, toResult } from './commands';
import { pastCommands, remember } from './commandHistory';
import { ShellContext } from './shellContext';
import Cmd, { RUN_EVENT } from './Cmd';
import { scrollTerminalToBottom, scrollTerminalToShow, resumeFollowing } from '../../services/terminalScroll';
import { prefersReducedMotion } from '../../services/motion';
import { recordCommand } from '../../services/visitor';

const MAX_INPUT = 100;

// Scrollback: only the newest commands stay on the page, so repeating one forever can't pile up output
const MAX_HISTORY = 30;
const keepRecent = (entries) => entries.slice(-MAX_HISTORY);

// Typing speed for a command that types itself (`initial`), and for a question rolling out
const TYPE_MS = 60;
const ROLL_MS = 20;

// A command's question, e.g. "are you a recruiter? y n". Before it's answered the choices are
// buttons with the selected one highlighted; afterwards it shows the picked choice.
// `rollOut` types the question out a letter at a time, showing the choices once it's done.
const Question = ({ question, choices, picked, selected, status, onPick, rollOut = false }) => {
  const [shown, setShown] = useState(rollOut ? 0 : question.length);
  useEffect(() => {
    if (shown >= question.length) return;
    const timer = setTimeout(() => setShown(shown + 1), ROLL_MS);
    return () => clearTimeout(timer);
  }, [shown, question]);
  const done = shown >= question.length;

  return (
    <div className="ide-line ide-prompt-line">
      {status === 'error' && <VscError className="ide-deco is-error" aria-label="failed" />}
      {question.slice(0, shown)}{done && ' '}
      {picked ? (
        <span className="shell-picked">{picked}</span>
      ) : (
        done && choices.map((choice, i) => (
          <button
            key={choice}
            type="button"
            tabIndex={-1}
            className={`shell-choice ${i === selected ? 'is-selected' : ''}`}
            onClick={() => onPick(choice)}
          >
            {choice}
          </button>
        ))
      )}
    </div>
  );
};

// The live prompt at the bottom of a terminal. Typed text is shown inside the
// prompt line; the real <input> is invisible and only captures keystrokes.
// On touch screens, tapping the prompt line opens the keyboard (a hint says so until then); the
// prompt isn't focused on arrival there, so the keyboard doesn't cover the page uninvited.
// `initial` is a command that types itself out on arrival, then runs.
const ShellInput = ({ path, initial }) => {
  // Commands get the UI actions plus the folder they run in (e.g. `ls` lists this folder)
  const ui = useContext(ShellContext);
  const shell = { ...ui, path };
  const [isTouch] = useState(() => window.matchMedia('(pointer: coarse)').matches);
  const [animate] = useState(() => !prefersReducedMotion());
  const [value, setValue] = useState('');
  const [focused, setFocused] = useState(false);
  // How much of `initial` has typed itself so far; without animation it runs straight away
  const [autoTyped, setAutoTyped] = useState(initial && animate ? 0 : (initial ?? '').length);
  const autoTyping = !!initial && autoTyped < initial.length;
  const [history, setHistory] = useState(() =>
    initial && !animate ? [{ input: initial, result: runCommand(initial, shell) }] : []
  );
  const [selected, setSelected] = useState(0);
  // Position in pastCommands() while browsing with the arrow keys (null when not), and the
  // half-typed command to return to
  const [browsing, setBrowsing] = useState(null);
  const [draft, setDraft] = useState('');
  const inputRef = useRef(null);

  // Ready to type on arrival, without jumping the page down to the prompt (not on touch screens: see above)
  useEffect(() => {
    if (!isTouch) inputRef.current?.focus({ preventScroll: true });
  }, []);

  // Type `initial` a letter at a time, then run it as if Enter was pressed
  useEffect(() => {
    if (!autoTyping) return;
    const timer = setTimeout(() => {
      const next = autoTyped + 1;
      setAutoTyped(next);
      if (next === initial.length) setHistory([{ input: initial, result: runCommand(initial, shell) }]);
    }, autoTyped === 0 ? 300 : TYPE_MS);
    return () => clearTimeout(timer);
  }, [autoTyped, autoTyping]);

  // Keep the live prompt in view as output piles up
  useEffect(() => {
    if (history.length) scrollTerminalToBottom(inputRef.current);
  }, [history]);

  // The last command's question, while it waits for an answer
  const last = history[history.length - 1];
  const pending = last?.result?.ask && !last.answer ? last.result.ask : null;

  const answer = (choice) => {
    const result = toResult(pending.answer(choice));
    setHistory([...history.slice(0, -1), { ...last, answer: { choice, result } }]);
    setSelected(0);
    resumeFollowing();
    if (!isTouch) inputRef.current?.focus({ preventScroll: true });
  };

  // Answers print line by line; keep up with them, then run the result's `after` action once
  const afterPrinted = (result, complete) => {
    scrollTerminalToBottom(inputRef.current);
    if (!complete || result.afterDone) return;
    result.afterDone = true;
    result.after?.();
  };

  // While a question is open: Tab / arrows move between choices, Enter picks, or type a choice's letter
  const handleAnswerKey = (e) => {
    const { choices } = pending;
    const key = e.key.toLowerCase();
    if (e.key === 'Tab' || e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      const step = e.key === 'ArrowLeft' || e.shiftKey ? -1 : 1;
      setSelected((s) => (s + step + choices.length) % choices.length);
    } else if (e.key === 'Enter') {
      answer(choices[selected]);
    } else if (choices.includes(key)) {
      e.preventDefault();
      answer(key);
    }
  };

  // Up / Down step through earlier commands, like a real shell. Going below the newest one
  // brings back whatever was being typed before browsing started.
  const browseHistory = (e) => {
    const past = pastCommands();
    if (!past.length) return;
    e.preventDefault(); // keep the caret where it is
    if (e.key === 'ArrowUp') {
      const i = browsing === null ? past.length - 1 : Math.max(0, browsing - 1);
      if (browsing === null) setDraft(value);
      setBrowsing(i);
      setValue(past[i]);
    } else if (browsing !== null) {
      const i = browsing + 1;
      setBrowsing(i < past.length ? i : null);
      setValue(i < past.length ? past[i] : draft);
    }
  };

  // Runs a line of input, as Enter does
  const submit = (input) => {
    resumeFollowing();
    const command = input.trim();
    if (command) { remember(command); recordCommand(); }
    const result = command ? runCommand(command, shell) : null;
    setHistory(result?.clear ? [] : keepRecent([...history, { input, result }]));
    setValue('');
    setBrowsing(null);
  };

  const handleKeyDown = (e) => {
    if (autoTyping) return e.preventDefault(); // the prompt is busy typing itself
    if (pending) return handleAnswerKey(e);
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') return browseHistory(e);
    if (e.key === 'Enter') submit(value);
  };

  // A clicked command chip (Cmd) runs here, unless the prompt is busy typing itself or waiting for an answer
  const submitRef = useRef(submit);
  submitRef.current = autoTyping || pending ? null : submit;
  useEffect(() => {
    const run = (e) => {
      if (!submitRef.current) return;
      submitRef.current(e.detail);
      if (!isTouch) inputRef.current?.focus({ preventScroll: true });
    };
    window.addEventListener(RUN_EVENT, run);
    return () => window.removeEventListener(RUN_EVENT, run);
  }, []);

  // The live line: the command typing itself, an open question, or the prompt with what's typed so far
  // (on touch screens, a hint to tap it while it's empty and the keyboard is closed)
  const liveLine = autoTyping ? (
    <Prompt path={path}>{initial.slice(0, autoTyped)}</Prompt>
  ) : pending ? (
    <Question {...pending} selected={selected} onPick={answer} rollOut={animate} />
  ) : isTouch && !focused && !value ? (
    <Prompt path={path} cursor={false}><span className="term-comment shell-tap-hint">tap here to type a command</span></Prompt>
  ) : (
    <Prompt path={path}>{value}</Prompt>
  );

  return (
    <>
      {/* Until the first command, a hint right above the prompt, so nobody misses that it's a real shell */}
      {!history.length && !autoTyping && (
        <div className="ide-line shell-hint">
          <span className="shell-hint-label">✦ this is a real terminal! type a command, or click one:</span>{' '}
          <Cmd>help</Cmd> <Cmd>ls</Cmd> <Cmd>whoami</Cmd> <Cmd>miao</Cmd>
        </div>
      )}
      {history.map(({ input, result, answer: answered }, i) => (
        <Fragment key={i}>
          <Prompt path={path} cursor={false} status={result && (result.error ? 'error' : 'ok')}>
            {input}
          </Prompt>
          {result?.lines.map((line, j) => (
            <div key={j} className="ide-line">{line}</div>
          ))}
          {answered && (
            <>
              <Question {...result.ask} picked={answered.choice} status={answered.result.error ? 'error' : 'ok'} />
              <PrintLines
                lines={answered.result.lines}
                interval={120}
                lineClassName={`ide-line ${answered.result.error ? 'is-error' : ''}`}
                onProgress={(_, complete) => afterPrinted(answered.result, complete)}
              />
            </>
          )}
        </Fragment>
      ))}

      <label className="shell-input">
        {liveLine}
        <input
          ref={inputRef}
          className="shell-field"
          value={value}
          onChange={(e) => {
            if (pending || autoTyping) return;
            setValue(e.target.value);
            setBrowsing(null); // editing a recalled command makes it the new draft
          }}
          onKeyDown={handleKeyDown}
          onFocus={() => {
            setFocused(true);
            // Once the phone's keyboard has slid up, bring the prompt back into view above it
            // (only the terminal scrolls: scrolling the page is what leaves a gap above the keyboard)
            if (isTouch) setTimeout(() => scrollTerminalToShow(inputRef.current), 300);
          }}
          onBlur={() => setFocused(false)}
          maxLength={MAX_INPUT}
          autoComplete="off"
          autoCapitalize="off"
          autoCorrect="off"
          enterKeyHint="go"
          spellCheck={false}
          aria-label="terminal input"
        />
      </label>
    </>
  );
};

export default ShellInput;
