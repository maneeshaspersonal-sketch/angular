import { Component, computed, inject } from '@angular/core';
import { COLUMNS } from '../../core/models';
import { throughputByDay, workloadByAssignee } from '../../core/metrics';
import { TaskStore } from '../../core/task-store';

const CHART = { width: 560, height: 210, left: 30, top: 14, bottom: 26, right: 6 };

@Component({
  selector: 'app-insights',
  templateUrl: './insights.html',
  styleUrl: './insights.scss',
})
export class Insights {
  private readonly store = inject(TaskStore);

  protected readonly stats = this.store.stats;
  protected readonly chart = CHART;

  /** Donut slices: stroke-dasharray works in percent because the circle has a circumference of 100. */
  protected readonly slices = computed(() => {
    const counts = this.store.counts();
    const total = this.store.stats().total || 1;
    let start = 0;
    return COLUMNS.map((c) => {
      const pct = (counts[c.id] / total) * 100;
      const slice = { id: c.id, label: c.label, count: counts[c.id], pct, start };
      start += pct;
      return slice;
    });
  });

  protected readonly bars = computed(() => {
    const days = throughputByDay(this.store.tasks(), 14);
    const peak = Math.max(...days.map((d) => d.points));
    const max = Math.max(4, Math.ceil(peak / 2) * 2);
    const plotW = CHART.width - CHART.left - CHART.right;
    const plotH = CHART.height - CHART.top - CHART.bottom;
    const step = plotW / days.length;
    const barW = step * 0.62;
    return {
      total: days.reduce((n, d) => n + d.points, 0),
      grid: [0, 0.5, 1].map((f) => ({ y: CHART.top + plotH - f * plotH, label: Math.round(f * max) })),
      items: days.map((d, i) => {
        const h = (d.points / max) * plotH;
        return {
          ...d,
          x: CHART.left + i * step + (step - barW) / 2,
          y: CHART.top + plotH - h,
          w: barW,
          h,
          cx: CHART.left + i * step + step / 2,
        };
      }),
    };
  });

  protected readonly workload = computed(() => {
    const rows = workloadByAssignee(this.store.tasks());
    const max = Math.max(1, ...rows.map((r) => r.open + r.done));
    return rows.map((r) => ({ ...r, openPct: (r.open / max) * 100, donePct: (r.done / max) * 100 }));
  });
}
