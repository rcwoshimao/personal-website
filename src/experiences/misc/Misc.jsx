import { useEffect, useRef } from 'react';
import { usePlayOnce } from '../../services/usePlayOnce';
import { useSteps } from '../../services/useSteps';
import { useTyping } from '../../services/useTyping';
import { useFetch } from '../../services/useFetch';
import { scrollTerminalToBottom } from '../../services/terminalScroll';
import Prompt from '../../components/Prompt/Prompt';
import ShellInput from '../../components/shell/ShellInput';
import SymbolBox, { BOX_ACCENTS } from '../../components/SymbolBox/SymbolBox';
import PrintLines from '../../components/PrintLines/PrintLines';
import FetchState from '../../components/FetchState/FetchState';
import ExtLink from '../../components/ExtLink/ExtLink';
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
    <ExtLink href={MONKEYTYPE_URL}>→ full profile</ExtLink>,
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
    <ExtLink className="steam-game" href={url}>
      <img className="steam-cover" src={image} alt="" loading="lazy" onError={(e) => { e.currentTarget.style.visibility = 'hidden'; }} />
      <span className="steam-info">
        <span className="steam-name">{name}</span>
        <span><span className="tile-key">played</span> {formatPlaytime(total)}</span>
        {lastPlayed && <span><span className="tile-key">last</span> {formatLastPlayed(lastPlayed)}</span>}
        {achievements && <span><span className="tile-key">achieved</span> {achievements.done}/{achievements.total}</span>}
      </span>
    </ExtLink>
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
    <ExtLink href={profile}>→ steam profile</ExtLink>
  </div>
);

// Misc prints one step at a time, in this order; each step starts once the one before it finishes
const STEPS = [
  'summary', // the monkeytype command types itself out first, and the summary prints once the profile arrives
  'time',
  'words',
  'steam', //  the steam command types itself out
  'favorites',
  'recent',
  'prompt',
];

// A full-width steam box of game cards: the games once loaded (with optional lines above and
// below), the error, or a loading line until then
const SteamBox = ({ title, accent, steam, games, above, below, animate, onProgress }) => (
  <SymbolBox className="tile tile-wide" accent={accent} footer="steam" title={title}>
    <FetchState {...steam} what="games from steam" error="steam: could not load games, try again later"
      animate={animate} onProgress={onProgress}>
      {(data) => (
        <>
          {above?.(data)}
          <PrintLines lines={gameLines(games(data))} interval={60} animate={animate} onProgress={onProgress}
            className="steam-grid" lineClassName="steam-cell" />
          {below?.(data)}
        </>
      )}
    </FetchState>
  </SymbolBox>
);

const Misc = () => {
  const skip = usePlayOnce('misc');
  const { reached, finish, markDone, stage, printed } = useSteps(STEPS, skip);
  const mtCommand = useTyping(MT_COMMAND, { skip });
  const steamCommand = useTyping(STEAM_COMMAND, { skip, start: reached('steam'), delay: 120 });
  // Both fetched right away, so they're usually ready once their command is typed
  const monkeytype = useFetch(fetchMonkeytype);
  const steam = useFetch(fetchSteam);

  // The steam boxes print once their command is typed
  useEffect(() => {
    if (reached('steam') && !steamCommand.typing) markDone('steam');
  }, [stage, steamCommand.typing]);

  const endRef = useRef(null);
  useEffect(() => {
    scrollTerminalToBottom(endRef.current);
  }, [mtCommand.shown, steamCommand.shown, stage, printed, monkeytype, steam]);

  // The command's mark: a red cross if its fetch failed, a dot once its data is in
  const statusOf = ({ data, failed }) => (failed ? 'error' : data ? 'ok' : undefined);

  return (
    <>
      <Prompt path="misc" cursor={mtCommand.typing} status={mtCommand.typing ? undefined : statusOf(monkeytype)}>
        {mtCommand.shown}
      </Prompt>

      {/* If monkeytype can't be reached, its error prints and steam carries on after it */}
      {!mtCommand.typing && (
        <FetchState {...monkeytype} what="profile from api.monkeytype.com"
          error="monkeytype: could not reach api.monkeytype.com, try again later"
          animate={!skip} onProgress={finish('words')}>
          {(data) => (
            <div className="tiles mt-tiles">
              <SymbolBox className="tile mt-summary" accent={BOX_ACCENTS[3]} title="monkeytype">
                <PrintLines lines={summaryLines(data)} animate={!skip} onProgress={finish('summary')} />
              </SymbolBox>

              {reached('time') && (
                <SymbolBox className="tile" accent={BOX_ACCENTS[4]} footer="english" title="time">
                  <PrintLines lines={bestLines(bestsFor(data.personalBests?.time), 's')} interval={120} animate={!skip} onProgress={finish('time')} />
                </SymbolBox>
              )}

              {reached('words') && (
                <SymbolBox className="tile" accent={BOX_ACCENTS[5]} footer="english" title="words">
                  <PrintLines lines={bestLines(bestsFor(data.personalBests?.words), 'w')} interval={120} animate={!skip} onProgress={finish('words')} />
                </SymbolBox>
              )}
            </div>
          )}
        </FetchState>
      )}

      {reached('steam') && (
        <Prompt path="misc" cursor={steamCommand.typing} status={steamCommand.typing ? undefined : statusOf(steam)}>
          {steamCommand.shown}
        </Prompt>
      )}

      {reached('favorites') && (
        <div className="tiles">
          <SteamBox title="favorites" accent={BOX_ACCENTS[2]} steam={steam}
            games={(data) => data.favorites ?? []} animate={!skip} onProgress={finish('favorites')} />

          {reached('recent') && (
            <SteamBox title="recently played" accent={BOX_ACCENTS[1]} steam={steam} games={(data) => data.recent}
              above={(data) => <SteamStatus {...data} />} below={(data) => <ProfileLink {...data} />}
              animate={!skip} onProgress={finish('recent')} />
          )}
        </div>
      )}

      {reached('prompt') && <ShellInput path="misc" />}
      <div ref={endRef} />
    </>
  );
};

export default Misc;
