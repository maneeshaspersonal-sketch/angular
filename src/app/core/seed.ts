import { Priority, Status, Task } from './models';

/** Demo data so the board (and the charts) look alive on first load. */
export function seedTasks(now = new Date()): Task[] {
  const daysAgo = (n: number, hour = 17) =>
    new Date(now.getFullYear(), now.getMonth(), now.getDate() - n, hour).toISOString();

  const make = (
    id: string,
    title: string,
    status: Status,
    priority: Priority,
    points: number,
    assignee: string,
    tags: string[],
    doneDaysAgo: number | null = null,
    description = '',
  ): Task => ({
    id,
    title,
    description,
    status,
    priority,
    points,
    assignee,
    tags,
    createdAt: daysAgo(14, 10),
    completedAt: doneDaysAgo === null ? null : daysAgo(doneDaysAgo),
  });

  return [
    make('t1', 'Add Playwright smoke tests for checkout', 'backlog', 'high', 5, 'Rohan', ['testing', 'ci'],
      null, 'Cover add to cart, address step and payment redirect. Run on every pull request.'),
    make('t2', 'Replace moment.js with date-fns', 'backlog', 'low', 2, 'Lena', ['tech-debt']),
    make('t3', 'Audit bundle size of the reports route', 'backlog', 'medium', 3, 'Dev', ['performance']),
    make('t4', 'Move cart state to signals', 'doing', 'high', 5, 'Aisha', ['angular', 'state'],
      null, 'Drop the BehaviorSubject store. Use signal() and computed() for totals.'),
    make('t5', 'Fix flaky Jenkins pipeline on feature branches', 'doing', 'high', 3, 'Rohan', ['ci']),
    make('t6', 'Typed reactive form for the address step', 'review', 'medium', 3, 'Lena', ['forms']),
    make('t7', 'Add skeleton loaders to order history', 'review', 'low', 2, 'Dev', ['ux']),
    make('t8', 'Lazy-load admin routes', 'done', 'medium', 3, 'Aisha', ['performance'], 1),
    make('t9', 'Set up ESLint and Prettier in CI', 'done', 'low', 2, 'Dev', ['ci'], 2),
    make('t10', 'Upgrade to the latest Angular version', 'done', 'high', 8, 'Rohan', ['angular'], 4),
    make('t11', 'HTTP interceptor for token refresh', 'done', 'high', 5, 'Lena', ['angular', 'auth'], 4),
    make('t12', 'Accessibility pass on the login page', 'done', 'medium', 3, 'Aisha', ['a11y'], 8),
    make('t13', 'Write an ADR for state management', 'done', 'low', 1, 'Dev', ['docs'], 9),
    make('t14', 'Build the order summary component', 'done', 'medium', 5, 'Lena', ['angular'], 11),
    make('t15', 'Set up error tracking', 'done', 'medium', 2, 'Rohan', ['observability'], 12),
  ];
}
