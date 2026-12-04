import { useEffect, useState } from 'react';
import { usePlayOnce } from '../../services/usePlayOnce';
import { prefersReducedMotion } from '../../services/motion';
import Prompt from '../../components/Prompt/Prompt';
import ShellInput from '../../components/shell/ShellInput';
import ProjectCard from '../../components/ProjectCard/ProjectCard';
import { projectsData } from '../../data/personal-data';
import { tagSlug, collectTags } from '../../services/tags';
import './Projects.css';

const TAGS = collectTags(projectsData);

// Like ./home.exe, this only plays as the page's intro; typing it in the shell does nothing
const commandFor = (tag) => (tag ? `./projects.exe --tag=${tagSlug(tag)}` : './projects.exe');

// The loading bar printed after the command: BAR_STEPS steps at an uneven pace
const BAR_STEPS = 10;
const BAR_COLS = 20;

// Random step delays, and how long they add up to (shown as the load time)
const makeSchedule = () => {
  const delays = Array.from({ length: BAR_STEPS }, () => 20 + Math.random() * 55);
  return { delays, total: delays.reduce((a, b) => a + b, 0) };
};

const LoadBar = ({ step }) => {
  const filled = Math.round((step / BAR_STEPS) * BAR_COLS);
  return (
    <div className="ide-line">
      <span className="boot-status">[..]</span> loading thumbnails{' '}
      [{'#'.repeat(filled)}{'.'.repeat(BAR_COLS - filled)}] {Math.round((step / BAR_STEPS) * 100)}%
    </div>
  );
};

const Projects = () => {
  // The intro (command + loading bar) only plays once per page load
  const skip = usePlayOnce('projects');
  const [reducedMotion] = useState(prefersReducedMotion);
  const [tag, setTag] = useState(null);
  const command = commandFor(tag);
  const [typed, setTyped] = useState(skip ? command.length : 0);
  const typedOut = typed >= command.length;
  // Steps of the loading bar shown so far; the cards print once it's full
  const [step, setStep] = useState(skip ? BAR_STEPS : 0);
  const [schedule, setSchedule] = useState(makeSchedule);
  // Whether the bar actually played this time (it doesn't on a revisit or with reduced motion)
  const [timed, setTimed] = useState(!skip && !reducedMotion);
  const done = typedOut && step >= BAR_STEPS;

  // Type the current command one character at a time
  useEffect(() => {
    if (typedOut) return;
    const delay = typed === 0 ? 80 : 12;
    const id = setTimeout(() => setTyped(typed + 1), delay);
    return () => clearTimeout(id);
  }, [typed, typedOut]);

  // Then fill the loading bar
  useEffect(() => {
    if (!typedOut || step >= BAR_STEPS) return;
    const id = setTimeout(() => setStep(step + 1), schedule.delays[step]);
    return () => clearTimeout(id);
  }, [typedOut, step, schedule]);

  // Picking a tag rewrites the command and "runs" it again; picking it twice clears it
  const filterBy = (next) => {
    const nextTag = next === tag ? null : next;
    setTag(nextTag);
    setTyped(reducedMotion ? commandFor(nextTag).length : 0);
    setStep(reducedMotion ? BAR_STEPS : 0);
    setSchedule(makeSchedule());
    setTimed(!reducedMotion);
  };

  const projects = tag ? projectsData.filter((p) => p.keywords?.includes(tag)) : projectsData;

  return (
    <>
      <div className="ide-line ls-filter">
        <span className="term-comment"># filter:</span>
        <button
          className={`ls-flag ${tag === null ? 'is-active' : ''}`}
          onClick={() => filterBy(null)}
        >
          [all]
        </button>
        {TAGS.map((t) => (
          <button
            key={t}
            className={`ls-flag ${tag === t ? 'is-active' : ''}`}
            onClick={() => filterBy(t)}
          >
            [{tagSlug(t)}]
          </button>
        ))}
      </div>

      <Prompt path="projects" cursor={!typedOut} status={done ? 'ok' : undefined}>
        {command.slice(0, typed)}
      </Prompt>

      {typedOut && (done ? (
        <div className="ide-line">
          <span className="boot-status">[ok]</span> loaded {projects.length} project{projects.length === 1 ? '' : 's'}
          {timed && ` in ${(schedule.total / 1000).toFixed(2)}s`}
        </div>
      ) : (
        <LoadBar step={step} />
      ))}

      {done && (
        <>
          <ul className="card-grid">
            {projects.map((project, i) => (
              <li key={project.name}>
                <ProjectCard project={project} index={i} activeTag={tag} onTag={filterBy} />
              </li>
            ))}
          </ul>
          <ShellInput path="projects" />
        </>
      )}
    </>
  );
};

export default Projects;
