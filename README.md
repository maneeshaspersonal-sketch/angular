# Sprintboard

A drag-and-drop sprint board with live charts, built with modern Angular.
Plan tasks, move them across columns, respect work-in-progress limits and
watch the Insights page update as you work.

## Run it

```bash
npm install
npm start        # http://localhost:4200
npm test         # unit tests (Vitest)
npm run build    # production build in dist/
```

## What this project shows

- **Standalone components and the new control flow** (`@if`, `@for`, `@empty`), no NgModules.
- **Signals for state.** `TaskStore` keeps one `signal()` and exposes everything else
  (filters, column groups, stats) as `computed()`. No RxJS needed for local state.
- **Lazy-loaded routes** with `loadComponent`, so the Insights page is a separate chunk.
- **Angular CDK drag and drop** across connected lists, with correct ordering even when filters are active.
- **Typed reactive forms** in a native `<dialog>` (focus trap, Esc to close, backdrop click).
- **Charts without a charting library.** Donut and bar charts are plain SVG driven by signals.
- **Pure, tested logic.** Metrics live in `core/metrics.ts` as plain functions with unit tests.
- **Persistence** in `localStorage`, with a safe fallback when storage is blocked.
- **Accessibility basics:** visible focus, labelled controls, priority announced to screen readers,
  reduced-motion respected. Status can always be changed from the edit dialog if you cannot drag.
- **CI** with GitHub Actions: install, test, build.

## Structure

```
src/app
  core/        models, TaskStore, metrics, seed data (+ specs)
  features/
    board/     board page and task dialog
    insights/  KPI strip, donut, workload and throughput charts
```

## Ideas to extend it

- Replace `localStorage` with a Spring Boot REST API and call it through `HttpClient`.
- Add authentication with a functional route guard.
- Add Playwright end-to-end tests for the drag and drop flow.
