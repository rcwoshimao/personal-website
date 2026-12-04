import { useEffect, useRef } from 'react';
import { usePrinter } from '../../services/usePrinter';
import './ContributionGraph.css';

const DAY_LABELS = { 1: 'Mon', 3: 'Wed', 5: 'Fri' };
const LEVELS = [0, 1, 2, 3, 4];

const firstDay = (week) => week.find(Boolean).date;

// Month name above the first week of each month, skipping one that would crowd the next label
// or hang past the last week
const monthLabels = (weeks) => {
  const starts = weeks.flatMap((week, i) =>
    i === 0 || firstDay(week).getMonth() !== firstDay(weeks[i - 1]).getMonth() ? [i] : []
  );
  return starts
    .filter((w, i) => (starts[i + 1] ?? weeks.length) - w >= 3)
    .map((w) => ({ week: w, name: firstDay(weeks[w]).toLocaleString('en', { month: 'short' }) }));
};

const describe = ({ date, count }) =>
  `${count || 'No'} contribution${count === 1 ? '' : 's'} on ${date.toLocaleDateString('en', { weekday: 'short', month: 'short', day: 'numeric' })}`;

// GitHub-style contribution calendar, drawn one week at a time like terminal output.
// `onProgress(shown, done)` fires after each week so the parent can scroll or chain the next part.
const ContributionGraph = ({ weeks, animate = true, onProgress }) => {
  const shown = usePrinter(weeks.length, { interval: 15, step: 5, animate, onProgress });

  // On narrow screens the graph scrolls sideways; start at the most recent weeks like GitHub does
  const scrollRef = useRef(null);
  useEffect(() => {
    const el = scrollRef.current;
    el.scrollLeft = el.scrollWidth;
  }, []);

  return (
    <div className="cg" ref={scrollRef}>
      <div className="cg-inner">
        <div className="cg-grid" style={{ '--weeks': weeks.length }}>
          {monthLabels(weeks).map(({ week, name }) => (
            <span key={week} className="cg-month" style={{ gridColumn: week + 2 }}>{name}</span>
          ))}
          {Object.entries(DAY_LABELS).map(([day, name]) => (
            <span key={day} className="cg-day" style={{ gridRow: Number(day) + 2 }}>{name}</span>
          ))}
          {weeks.slice(0, shown).flatMap((week, w) =>
            week.map((day, d) =>
              day && (
                <span
                  key={`${w}-${d}`}
                  className="cg-cell"
                  data-level={day.level}
                  style={{ gridColumn: w + 2, gridRow: d + 2 }}
                  title={describe(day)}
                />
              )
            )
          )}
        </div>
        <div className="cg-legend" aria-hidden="true">
          <span>Less</span>
          {LEVELS.map((l) => <span key={l} className="cg-cell" data-level={l} />)}
          <span>More</span>
        </div>
      </div>
    </div>
  );
};

export default ContributionGraph;
