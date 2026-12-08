import { useState } from 'react';

// For pages that print one step at a time: each step starts once the one before it finishes.
// `steps` names them in order; with `skip` (see usePlayOnce) every step is on screen at once.
//
//   reached(name)   whether a step has started (so whatever it shows is on screen)
//   finish(name)    a PrintLines-style onProgress handler: moves on once the step completes
//   markDone(name)  moves on right away, for steps that don't print lines (e.g. a video loading)
//   finishAll()     shows every step at once (what's mid-print finishes printing on its own)
//   stage, printed  the current step's index, and a count that goes up with every printed line:
//                   effect dependencies for a page that scrolls as it prints
export const useSteps = (steps, skip) => {
  const [stage, setStage] = useState(skip ? steps.length - 1 : 0);
  const [printed, setPrinted] = useState(0);

  const at = (name) => {
    const i = steps.indexOf(name);
    if (i < 0) throw new Error(`useSteps: no step named '${name}'`);
    return i;
  };
  const reached = (name) => stage >= at(name);
  const markDone = (name) => setStage((s) => Math.max(s, at(name) + 1));
  const finish = (name) => (_, complete) => {
    setPrinted((p) => p + 1);
    if (complete) markDone(name);
  };

  const finishAll = () => setStage(steps.length - 1);

  return { reached, finish, markDone, finishAll, stage, printed };
};
