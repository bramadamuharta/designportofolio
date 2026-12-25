import { describe, expect, it } from 'vitest';
import { addTask, canAdd, type Task } from './tasks';

const task = (name: string, done = false): Task => ({ name, done });
const five = [task('a', true), task('b', true), task('c'), task('d'), task('e')];

describe('addTask', () => {
  it('adds to a list with room', () => {
    expect(addTask([task('a')], 'new')).toEqual([task('a'), task('new')]);
  });
  it('puts a finished one away when the list is full', () => {
    expect(addTask(five, 'new').map(({ name }) => name)).toEqual(['b', 'c', 'd', 'e', 'new']);
  });
  it('never drops one that is still to be done', () => {
    const full = five.map(({ name }) => task(name));
    expect(canAdd(full)).toBe(false);
    expect(addTask(full, 'new')).toEqual(full);
  });
});
