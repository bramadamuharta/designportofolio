import { useState, type CSSProperties } from 'react';
import { clevero } from '@/content/explorations/clevero';
import { addTask, canAdd, type Task } from './tasks';

const { app } = clevero.work;

const Tick = () => (
  <svg viewBox="0 0 28 28" aria-hidden="true">
    <circle cx="14" cy="14" r="14" />
    <path d="m8.5 14 4 4 7-8" pathLength={1} />
  </svg>
);

/** The app Sinta made. Among the students' work it can be used; elsewhere it is a picture. */
export function App({ live = false }: { live?: boolean }) {
  const [tasks, setTasks] = useState<Task[]>([...app.tasks]);
  const done = tasks.filter((task) => task.done).length;

  return (
    <div
      className="clev-app"
      role={live ? 'group' : undefined}
      aria-label={live ? app.label : undefined}
      aria-hidden={live ? undefined : true}
    >
      <p className="clev-day">{app.day}</p>
      <p aria-live={live ? 'polite' : undefined}>
        {done} {app.of} {tasks.length} {app.doneWord}
      </p>
      <ul>
        {tasks.map((task, i) => (
          <li key={task.name} style={{ '--i': i } as CSSProperties}>
            {live ? (
              <button
                type="button"
                aria-pressed={task.done}
                onClick={() =>
                  setTasks(tasks.map((t) => (t === task ? { ...t, done: !t.done } : t)))
                }
              >
                <Tick />
                <span>{task.name}</span>
              </button>
            ) : (
              <span className="clev-task" data-done={task.done ? '' : undefined}>
                <Tick />
                <span>{task.name}</span>
              </span>
            )}
          </li>
        ))}
      </ul>
      {live ? (
        <button
          type="button"
          className="clev-add"
          aria-label={app.add}
          disabled={!canAdd(tasks)}
          onClick={() => {
            // Its own name each time: a list may not hold the same task twice.
            const free = [...app.more, ...app.tasks.map(({ name }) => name)].find(
              (name) => !tasks.some((task) => task.name === name),
            );
            if (free) setTasks(addTask(tasks, free));
          }}
        >
          <Plus />
        </button>
      ) : (
        <span className="clev-add">
          <Plus />
        </span>
      )}
    </div>
  );
}

const Plus = () => (
  <svg viewBox="0 0 22 22" aria-hidden="true">
    <path d="M11 1v20M1 11h20" />
  </svg>
);
