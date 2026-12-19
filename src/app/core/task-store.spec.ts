import { TestBed } from '@angular/core/testing';
import { TaskDraft } from './models';
import { TaskStore } from './task-store';

const draft = (over: Partial<TaskDraft> = {}): TaskDraft => ({
  title: 'Write tests',
  description: '',
  status: 'backlog',
  priority: 'medium',
  points: 2,
  assignee: 'Dev',
  tags: ['testing'],
  ...over,
});

describe('TaskStore', () => {
  let store: TaskStore;

  beforeEach(() => {
    localStorage.clear();
    TestBed.resetTestingModule();
    store = TestBed.inject(TaskStore);
    store.reset();
    store.query.set('');
    store.priorityFilter.set('all');
  });

  it('adds a task and persists it', () => {
    const before = store.tasks().length;
    store.add(draft({ title: 'Brand new task' }));
    expect(store.tasks().length).toBe(before + 1);
    expect(localStorage.getItem('sprintboard.v1')).toContain('Brand new task');
  });

  it('stamps completedAt when a task is moved to done, and clears it when moved out', () => {
    store.add(draft({ title: 'Ship it' }));
    const id = store.tasks().find((t) => t.title === 'Ship it')!.id;

    store.move(id, 'done', null);
    expect(store.tasks().find((t) => t.id === id)!.completedAt).not.toBeNull();

    store.move(id, 'doing', null);
    expect(store.tasks().find((t) => t.id === id)!.completedAt).toBeNull();
  });

  it('places a moved task before the given sibling', () => {
    const [a, b] = store.byStatus().backlog;
    store.move(b.id, 'backlog', a.id);
    expect(store.byStatus().backlog[0].id).toBe(b.id);
  });

  it('filters by search text and priority', () => {
    store.query.set('jenkins');
    expect(store.filtered().map((t) => t.id)).toEqual(['t5']);

    store.query.set('');
    store.priorityFilter.set('low');
    expect(store.filtered().every((t) => t.priority === 'low')).toBe(true);
  });

  it('keeps column counts independent of filters', () => {
    const before = store.counts().doing;
    store.query.set('no task has this text');
    expect(store.counts().doing).toBe(before);
  });

  it('removes a task', () => {
    store.remove('t1');
    expect(store.tasks().some((t) => t.id === 't1')).toBe(false);
  });
});
