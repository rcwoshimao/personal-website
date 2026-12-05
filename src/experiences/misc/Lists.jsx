import { useEffect, useRef } from 'react';
import { usePlayOnce } from '../../services/usePlayOnce';
import { usePrinter } from '../../services/usePrinter';
import { useTyping } from '../../services/useTyping';
import { scrollTerminalToBottom } from '../../services/terminalScroll';
import Prompt from '../../components/Prompt/Prompt';
import ShellInput from '../../components/shell/ShellInput';
import SymbolBox, { accentAt } from '../../components/SymbolBox/SymbolBox';
import ExtLink from '../../components/ExtLink/ExtLink';
import { courses, coursesIntro, techResources, techResourcesIntro } from '../../data/personal-data';
import './Lists.css';

// A document page (the misc subpages, credits.txt): types `cat <file>`, prints its blocks one at a
// time, then shows the prompt. `path` is the folder the file is in, for the prompt ('' for the root).
// Plays once per page load, like the other pages.
export const ListPage = ({ id, file, blocks, path = 'misc' }) => {
  const skip = usePlayOnce(id);
  const { shown: typed, typing } = useTyping(`cat ${file}`, { skip });

  const shown = usePrinter(typing ? 0 : blocks.length, { interval: 120, animate: !skip });
  const done = !typing && shown >= blocks.length;

  const endRef = useRef(null);
  useEffect(() => {
    scrollTerminalToBottom(endRef.current);
  }, [typed, shown]);

  return (
    <>
      <Prompt path={path} cursor={typing} status={typing ? undefined : 'ok'}>
        {typed}
      </Prompt>
      <div className="tiles doc-tiles">{blocks.slice(0, shown)}</div>
      {done && <ShellInput path={path} />}
      <div ref={endRef} />
    </>
  );
};

const courseBlocks = [
  <p key="intro" className="tile tile-wide doc-intro">{coursesIntro}</p>,
  ...courses.map((course, i) => (
    <SymbolBox
      key={course.name}
      className="tile tile-wide"
      accent={accentAt(i)}
      title={course.name}
      footer={`${course.quarter.trim()} · ${course.grade}`}
    >
      <dl className="doc-meta">
        <div><dt className="tile-key">prof</dt> <dd>{course.professor}</dd></div>
        <div><dt className="tile-key">grade</dt> <dd>{course.gradingOption}, {course.grade}</dd></div>
        <div><dt className="tile-key">why</dt> <dd>{course.reason}</dd></div>
      </dl>
      <blockquote className="doc-quote">&gt; {course.oneLiner}</blockquote>
      <p className="doc-text">{course.description.trim()}</p>
    </SymbolBox>
  )),
];

const resourceBlocks = [
  <p key="intro" className="tile tile-wide doc-intro">{techResourcesIntro}</p>,
  ...techResources.map(({ topic, items }, i) => (
    <SymbolBox
      key={topic}
      className="tile tile-wide"
      accent={accentAt(i)}
      title={topic.toLowerCase()}
    >
      <ul className="doc-links">
        {items.map(({ name, href, note }) => (
          <li key={href}>
            <ExtLink href={href}>→ {name}</ExtLink>
            <span className="doc-note"> {note}</span>
          </li>
        ))}
      </ul>
    </SymbolBox>
  )),
];

export const Courses = () => <ListPage id="misc/ucsd-courses" file="ucsd-courses.md" blocks={courseBlocks} />;

export const Resources = () => <ListPage id="misc/tech-resources" file="tech-resources.md" blocks={resourceBlocks} />;
