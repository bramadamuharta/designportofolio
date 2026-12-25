/** The to-do app among the students' work, which really works. */
export type Task = { name: string; done: boolean };

/** As many as its screen holds. */
const ROOM = 5;

export const canAdd = (tasks: readonly Task[]) =>
  tasks.length < ROOM || tasks.some(({ done }) => done);

/** One more task; on a full screen the first finished one makes way for it. */
export function addTask(tasks: readonly Task[], name: string): Task[] {
  if (!canAdd(tasks)) return [...tasks];
  const gone = tasks.length < ROOM ? -1 : tasks.findIndex(({ done }) => done);
  return [...tasks.filter((_, i) => i !== gone), { name, done: false }];
}
