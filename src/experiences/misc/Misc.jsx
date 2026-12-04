import { useEffect, useRef, useState } from 'react';
import { usePlayOnce } from '../../services/usePlayOnce';
import { scrollTerminalToBottom } from '../../services/terminalScroll';
import Prompt from '../../components/Prompt/Prompt';
import ShellInput from '../../components/shell/ShellInput';
import SymbolBox, { BOX_ACCENTS } from '../../components/SymbolBox/SymbolBox';
import PrintLines from '../../components/PrintLines/PrintLines';
import { MONKEYTYPE_USER, MONKEYTYPE_URL, fetchMonkeytype, bestsFor, formatHours } from '../../services/monkeytype';
import { fetchSteam, formatPlaytime, formatLastPlayed } from '../../services/steam';
import './Misc.css';

const MT_COMMAND = `./monkeytype.exe --user ${MONKEYTYPE_USER}`;
const STEAM_COMMAND = './steam.exe --favorites --recent';

const topPercent = ({ rank, count }) => `top ${((rank / count) * 100).toFixed(2)}%`;

const summaryLines = (data) => {
  const { typingStats: stats, streak, maxStreak, allTimeLbs } = data;
  const ranks = Object.entries(allTimeLbs?.time ?? {})
    .filter(([, lb]) => lb.english)
    .map(([mode, lb]) => `${mode}s ${topPercent(lb.english)}`);
  return [
    <><span className="tile-key">tests</span> {stats.completedTests.toLocaleString()} completed</>,
    <><span className="tile-key">typing</span> {formatHours(stats.timeTyping)}</>,
    <><span className="tile-key">streak</span> {streak} days (best {maxStreak})</>,
    ...(ranks.length ? [<><span className="tile-key">rank</span> {ranks.join(' · ')}</>] : []),
    '',
    <a className="term-link" href={MONKEYTYPE_URL} target="_blank" rel="noopener noreferrer">→ full profile</a>,
  ];
};

// One personal best per line: mode, wpm, accuracy
const bestLines = (bests, unit) =>
  bests.map(({ mode, wpm, acc }) => (
    <span className="mt-row">
      <span className="mt-mode">{mode}{unit}</span>
      <span className="mt-wpm">{Math.round(wpm)} wpm</span>
      <span className="mt-acc">{Math.round(acc)}%</span>
    </span>
  ));

// One game per line: store banner, then name, hours, last played and achievements beside it
const gameLines = (games) =>
  games.map(({ name, image, url, total, lastPlayed, achievements }) => (
    <a className="steam-game" href={url} target="_blank" rel="noopener noreferrer">
      <img className="steam-cover" src={image} alt="" loading="lazy" onError={(e) => { e.currentTarget.style.visibility = 'hidden'; }} />
      <span className="steam-info">
        <span className="steam-name">{name}</span>
        <span><span className="tile-key">played</span> {formatPlaytime(total)}</span>
        {lastPlayed && <span><span className="tile-key">last</span> {formatLastPlayed(lastPlayed)}</span>}
        {achievements && <span><span className="tile-key">achieved</span> {achievements.done}/{achievements.total}</span>}
      </span>
    </a>
  ));

// Online status, above the recently played games
const SteamStatus = ({ status, playing }) => (
  <div className="ide-line">
    <span className={`steam-dot ${status === 'offline' ? '' : 'is-on'}`} aria-hidden="true">●</span>{' '}
    {playing ? <>playing <span className="steam-now">{playing}</span></> : status}
  </div>
);

const ProfileLink = ({ profile }) => (
  <div className="ide-line">
    <a className="term-link" href={profile} target="_blank" rel="noopener noreferrer">→ steam profile</a>
  </div>
);

const STEAM_ERROR = [<span className="mt-error">steam: could not load games, try again later</span>];

// Parts print in order: monkeytype summary, time, words; then the steam command types itself out,
// then favorites, recently played, and the prompt
const STEAM_STAGE = 3;
const LAST_STAGE = 6;

// A full-width steam box of game cards: the games once loaded (with optional lines above and
// below), the error, or a loading line until then
const SteamBox = ({ title, accent, steam, failed, games, above, below, animate, onProgress }) => (
  <SymbolBox className="tile tile-wide" accent={accent} footer="steam" title={<h2 className="pbox-title">{title}</h2>}>
    {steam ? (
      <>
        {above}
        <PrintLines lines={gameLines(games(steam))} interval={60} animate={animate} onProgress={onProgress}
          className="steam-grid" lineClassName="steam-cell" />
        {below}
      </>
    ) : failed ? (
      <PrintLines lines={STEAM_ERROR} animate={animate} onProgress={onProgress} />
    ) : (
      <div className="ide-line"><span className="boot-status">[..]</span> fetching games from steam</div>
    )}
  </SymbolBox>
);

const Misc = () => {
  const skip = usePlayOnce('misc');
  const [typed, setTyped] = useState(skip ? MT_COMMAND.length : 0);
  const [steamTyped, setSteamTyped] = useState(skip ? STEAM_COMMAND.length : 0);
  const [data, setData] = useState(null);
  const [failed, setFailed] = useState(false);
  const [steam, setSteam] = useState(null);
  const [steamFailed, setSteamFailed] = useState(false);
  const [stage, setStage] = useState(0);
  const [printed, setPrinted] = useState(0);
  const typing = typed < MT_COMMAND.length;

  const advance = (n) => (_, complete) => {
    setPrinted((p) => p + 1);
    if (complete) setStage((s) => Math.max(s, n + 1));
  };

  // Type the monkeytype command one character at a time
  useEffect(() => {
    if (!typing) return;
    const id = setTimeout(() => setTyped(typed + 1), typed === 0 ? 80 : 12);
    return () => clearTimeout(id);
  }, [typed, typing]);

  // Start fetching right away so the stats are usually ready once typing ends
  useEffect(() => {
    let live = true;
    fetchMonkeytype()
      .then((d) => live && setData(d))
      .catch(() => live && setFailed(true));
    fetchSteam()
      .then((d) => live && setSteam(d))
      .catch(() => live && setSteamFailed(true));
    return () => { live = false; };
  }, []);

  const ready = !typing && data;
  const shownStage = skip ? LAST_STAGE : stage;

  // If monkeytype fails, carry on to steam
  useEffect(() => {
    if (!typing && failed) setStage((s) => Math.max(s, STEAM_STAGE));
  }, [typing, failed]);

  // Then type the steam command, and show its boxes once it's typed
  const steamTyping = steamTyped < STEAM_COMMAND.length;
  useEffect(() => {
    if (shownStage < STEAM_STAGE || !steamTyping) return;
    const id = setTimeout(() => setSteamTyped(steamTyped + 1), steamTyped === 0 ? 120 : 12);
    return () => clearTimeout(id);
  }, [shownStage, steamTyped, steamTyping]);
  const steamStage = shownStage >= STEAM_STAGE && !steamTyping ? Math.max(shownStage, STEAM_STAGE + 1) : shownStage;

  const endRef = useRef(null);
  useEffect(() => {
    scrollTerminalToBottom(endRef.current);
  }, [typed, steamTyped, ready, failed, stage, printed, steam, steamFailed]);

  const status = typing ? undefined : failed ? 'error' : ready ? 'ok' : undefined;
  const steamStatus = steamTyping ? undefined : steamFailed ? 'error' : steam ? 'ok' : undefined;

  return (
    <>
      <Prompt path="misc" cursor={typing} status={status}>
        {MT_COMMAND.slice(0, typed)}
      </Prompt>

      {!typing && !data && !failed && (
        <div className="ide-line"><span className="boot-status">[..]</span> fetching profile from api.monkeytype.com</div>
      )}

      {!typing && failed && (
        <div className="ide-line mt-error">monkeytype: could not reach api.monkeytype.com, try again later</div>
      )}

      {ready && (
        <div className="tiles mt-tiles">
          <SymbolBox className="tile mt-summary" accent={BOX_ACCENTS[3]} title={<h2 className="pbox-title">monkeytype</h2>}>
            <PrintLines lines={summaryLines(data)} animate={!skip} onProgress={advance(0)} />
          </SymbolBox>

          {shownStage >= 1 && (
            <SymbolBox className="tile" accent={BOX_ACCENTS[4]} footer="english" title={<h2 className="pbox-title">time</h2>}>
              <PrintLines lines={bestLines(bestsFor(data.personalBests?.time), 's')} interval={120} animate={!skip} onProgress={advance(1)} />
            </SymbolBox>
          )}

          {shownStage >= 2 && (
            <SymbolBox className="tile" accent={BOX_ACCENTS[5]} footer="english" title={<h2 className="pbox-title">words</h2>}>
              <PrintLines lines={bestLines(bestsFor(data.personalBests?.words), 'w')} interval={120} animate={!skip} onProgress={advance(2)} />
            </SymbolBox>
          )}
        </div>
      )}

      {shownStage >= STEAM_STAGE && (
        <Prompt path="misc" cursor={steamTyping} status={steamStatus}>
          {STEAM_COMMAND.slice(0, steamTyped)}
        </Prompt>
      )}

      {steamStage > STEAM_STAGE && (
        <div className="tiles">
          <SteamBox title="favorites" accent={BOX_ACCENTS[2]} steam={steam} failed={steamFailed}
            games={(st) => st.favorites ?? []} animate={!skip} onProgress={advance(4)} />

          {steamStage >= 5 && (
            <SteamBox title="recently played" accent={BOX_ACCENTS[1]} steam={steam} failed={steamFailed}
              games={(st) => st.recent} above={steam && <SteamStatus {...steam} />} below={steam && <ProfileLink {...steam} />}
              animate={!skip} onProgress={advance(5)} />
          )}
        </div>
      )}

      {shownStage >= LAST_STAGE && <ShellInput path="misc" />}
      <div ref={endRef} />
    </>
  );
};

export default Misc;
