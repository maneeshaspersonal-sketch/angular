import { throughputByDay, workloadByAssignee } from './metrics';
import { seedTasks } from './seed';

describe('metrics', () => {
  const now = new Date(2026, 5, 15, 12);

  it('returns one bucket per day, oldest first', () => {
    const days = throughputByDay(seedTasks(now), 14, now);
    expect(days.length).toBe(14);
    expect(days[13].label).toBe('15');
  });

  it('sums completed points into the right day', () => {
    const days = throughputByDay(seedTasks(now), 14, now);
    const yesterday = days[12];
    expect(yesterday.points).toBe(3); // "Lazy-load admin routes"
  });

  it('splits workload into open and done points', () => {
    const rows = workloadByAssignee(seedTasks(now));
    const aisha = rows.find((r) => r.name === 'Aisha')!;
    expect(aisha.open).toBe(5);
    expect(aisha.done).toBe(6);
  });
});
