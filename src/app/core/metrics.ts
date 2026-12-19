import { Task } from './models';

export interface DayPoint {
  key: string;
  label: string;
  points: number;
}

export interface Workload {
  name: string;
  open: number;
  done: number;
}

export function dayKey(d: Date): string {
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${month}-${day}`;
}

/** Story points completed per day, oldest first, including empty days. */
export function throughputByDay(tasks: readonly Task[], days = 14, now = new Date()): DayPoint[] {
  const buckets = new Map<string, DayPoint>();
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
    buckets.set(dayKey(d), { key: dayKey(d), label: String(d.getDate()), points: 0 });
  }
  for (const task of tasks) {
    if (!task.completedAt) continue;
    const bucket = buckets.get(dayKey(new Date(task.completedAt)));
    if (bucket) bucket.points += task.points;
  }
  return [...buckets.values()];
}

/** Open and finished points per person, busiest first. */
export function workloadByAssignee(tasks: readonly Task[]): Workload[] {
  const rows = new Map<string, Workload>();
  for (const task of tasks) {
    const row = rows.get(task.assignee) ?? { name: task.assignee, open: 0, done: 0 };
    if (task.status === 'done') row.done += task.points;
    else row.open += task.points;
    rows.set(task.assignee, row);
  }
  return [...rows.values()].sort((a, b) => b.open + b.done - (a.open + a.done));
}
