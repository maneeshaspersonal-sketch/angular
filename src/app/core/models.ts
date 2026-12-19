export type Status = 'backlog' | 'doing' | 'review' | 'done';
export type Priority = 'low' | 'medium' | 'high';

export interface Task {
  id: string;
  title: string;
  description: string;
  status: Status;
  priority: Priority;
  points: number;
  assignee: string;
  tags: string[];
  createdAt: string; // ISO date
  completedAt: string | null; // set automatically when a task enters "done"
}

/** What the task form edits. Ids and timestamps are owned by the store. */
export type TaskDraft = Omit<Task, 'id' | 'createdAt' | 'completedAt'>;

export interface ColumnDef {
  id: Status;
  label: string;
  hint: string;
  /** Work-in-progress limit. null means unlimited. */
  wip: number | null;
}

export const COLUMNS: readonly ColumnDef[] = [
  { id: 'backlog', label: 'Backlog', hint: 'Ready to pick up', wip: null },
  { id: 'doing', label: 'In progress', hint: 'Finish before starting more', wip: 3 },
  { id: 'review', label: 'In review', hint: 'Waiting for a second pair of eyes', wip: 3 },
  { id: 'done', label: 'Done', hint: 'Shipped', wip: null },
];

export const PRIORITIES: readonly Priority[] = ['high', 'medium', 'low'];
export const ASSIGNEES = ['Aisha', 'Rohan', 'Lena', 'Dev'] as const;
export const POINT_VALUES = [1, 2, 3, 5, 8] as const;
