import { Injectable, computed, signal } from '@angular/core';
import { Priority, Status, Task, TaskDraft } from './models';
import { seedTasks } from './seed';

const STORAGE_KEY = 'sprintboard.v1';

function load(): Task[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed: unknown = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed as Task[];
    }
  } catch {
    // Storage blocked or corrupted: fall back to demo data.
  }
  return seedTasks();
}

function withStatus(task: Task, status: Status): Task {
  if (task.status === status) return task;
  const completedAt = status === 'done' ? new Date().toISOString() : null;
  return { ...task, status, completedAt };
}

/**
 * Single source of truth for the board. State lives in signals,
 * everything the UI needs is a computed() derived from them.
 */
@Injectable({ providedIn: 'root' })
export class TaskStore {
  private readonly _tasks = signal<Task[]>(load());

  readonly tasks = this._tasks.asReadonly();
  readonly query = signal('');
  readonly priorityFilter = signal<Priority | 'all'>('all');

  readonly filtered = computed(() => {
    const q = this.query().trim().toLowerCase();
    const priority = this.priorityFilter();
    return this._tasks().filter((t) => {
      if (priority !== 'all' && t.priority !== priority) return false;
      if (!q) return true;
      return [t.title, t.assignee, ...t.tags].some((s) => s.toLowerCase().includes(q));
    });
  });

  readonly byStatus = computed(() => {
    const groups: Record<Status, Task[]> = { backlog: [], doing: [], review: [], done: [] };
    for (const task of this.filtered()) groups[task.status].push(task);
    return groups;
  });

  /** Column sizes ignore filters, so WIP limits always reflect reality. */
  readonly counts = computed(() => {
    const counts: Record<Status, number> = { backlog: 0, doing: 0, review: 0, done: 0 };
    for (const task of this._tasks()) counts[task.status]++;
    return counts;
  });

  readonly stats = computed(() => {
    const all = this._tasks();
    const done = all.filter((t) => t.status === 'done');
    const sum = (list: Task[]) => list.reduce((n, t) => n + t.points, 0);
    return {
      total: all.length,
      done: done.length,
      open: all.length - done.length,
      pointsTotal: sum(all),
      pointsDone: sum(done),
      completion: all.length ? Math.round((done.length / all.length) * 100) : 0,
    };
  });

  add(draft: TaskDraft): void {
    const now = new Date().toISOString();
    const task: Task = {
      ...draft,
      id: crypto.randomUUID(),
      createdAt: now,
      completedAt: draft.status === 'done' ? now : null,
    };
    this.commit([...this._tasks(), task]);
  }

  update(id: string, draft: TaskDraft): void {
    this.commit(
      this._tasks().map((t) => (t.id === id ? { ...withStatus(t, draft.status), ...draft } : t)),
    );
  }

  remove(id: string): void {
    this.commit(this._tasks().filter((t) => t.id !== id));
  }

  /**
   * Move a task to a column and place it before `beforeId`
   * (or at the end of the column when null).
   */
  move(id: string, to: Status, beforeId: string | null): void {
    const all = this._tasks();
    const task = all.find((t) => t.id === id);
    if (!task) return;

    const moved = withStatus(task, to);
    const rest = all.filter((t) => t.id !== id);

    let insertAt = beforeId ? rest.findIndex((t) => t.id === beforeId) : -1;
    if (insertAt === -1) {
      insertAt = rest.length;
      for (let i = rest.length - 1; i >= 0; i--) {
        if (rest[i].status === to) {
          insertAt = i + 1;
          break;
        }
      }
    }
    this.commit([...rest.slice(0, insertAt), moved, ...rest.slice(insertAt)]);
  }

  reset(): void {
    this.commit(seedTasks());
  }

  private commit(next: Task[]): void {
    this._tasks.set(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Private mode or quota exceeded: the app keeps working in memory.
    }
  }
}
