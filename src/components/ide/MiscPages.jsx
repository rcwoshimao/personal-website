import { useEffect, useRef, useState } from 'react';
import { usePlayOnce } from './usePlayOnce';
import { usePrinter } from './usePrinter';
import { scrollTerminalToBottom } from './terminalScroll';
import Prompt from './Prompt';
import ShellInput from './ShellInput';
import SymbolBox, { BOX_ACCENTS } from './SymbolBox';
import { courses, techResources } from '../../personal-data';
import './MiscPages.css';

// A misc subpage: types `cat <file>`, prints its blocks one at a time, then shows the prompt.
// Plays once per page load, like the other pages.
const DocTerminal = ({ id, file, blocks }) => {
  const command = `cat ${file}`;
  const skip = usePlayOnce(id);
  const [typed, setTyped] = useState(skip ? command.length : 0);
  const typing = typed < command.length;

  useEffect(() => {
    if (!typing) return;
    const timer = setTimeout(() => setTyped(typed + 1), typed === 0 ? 200 : 35);
    return () => clearTimeout(timer);
  }, [typed, typing]);

  const shown = usePrinter(typing ? 0 : blocks.length, { interval: 120, animate: !skip });
  const done = !typing && shown >= blocks.length;

  const endRef = useRef(null);
  useEffect(() => {
    scrollTerminalToBottom(endRef.current);
  }, [typed, shown]);

  return (
    <>
      <Prompt path="misc" cursor={typing} status={typing ? undefined : 'ok'}>
        {command.slice(0, typed)}
      </Prompt>
      <div className="tiles doc-tiles">{blocks.slice(0, shown)}</div>
      {done && <ShellInput path="misc" />}
      <div ref={endRef} />
    </>
  );
};

const COURSES_INTRO =
  'I am a class of 2026 Sixth College student in Cognitive Science with a Machine Learning specialization at UCSD. ' +
  'For folks looking at this site in the future, the information here will be outdated; but I still would love to ' +
  'document and look back at the good times I had here in college. I will not be listing all courses here, but a ' +
  'selected few that I find interesting and worthy of talking about.';

const courseBlocks = [
  <p key="intro" className="tile tile-wide doc-intro">{COURSES_INTRO}</p>,
  ...courses.map((course, i) => (
    <SymbolBox
      key={course.name}
      className="tile tile-wide"
      accent={BOX_ACCENTS[i % BOX_ACCENTS.length]}
      title={<h2 className="pbox-title">{course.name}</h2>}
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
  <p key="intro" className="tile tile-wide doc-intro">Those are the resources I have used to learn things throughout the years!</p>,
  ...techResources.map(({ topic, items }, i) => (
    <SymbolBox
      key={topic}
      className="tile tile-wide"
      accent={BOX_ACCENTS[i % BOX_ACCENTS.length]}
      title={<h2 className="pbox-title">{topic.toLowerCase()}</h2>}
    >
      <ul className="doc-links">
        {items.map(({ name, href, note }) => (
          <li key={href}>
            <a className="term-link" href={href} target="_blank" rel="noopener noreferrer">→ {name}</a>
            <span className="doc-note"> {note}</span>
          </li>
        ))}
      </ul>
    </SymbolBox>
  )),
];

export const CoursesTerminal = () => <DocTerminal id="misc/ucsd-courses" file="ucsd-courses.md" blocks={courseBlocks} />;

export const ResourcesTerminal = () => <DocTerminal id="misc/tech-resources" file="tech-resources.md" blocks={resourceBlocks} />;
