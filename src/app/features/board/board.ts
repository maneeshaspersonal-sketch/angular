import { CdkDrag, CdkDragDrop, CdkDropList, CdkDropListGroup } from '@angular/cdk/drag-drop';
import { Component, computed, inject, signal } from '@angular/core';
import { COLUMNS, Priority, Status, Task, TaskDraft } from '../../core/models';
import { TaskStore } from '../../core/task-store';
import { TaskDialog } from './task-dialog';

@Component({
  selector: 'app-board',
  imports: [CdkDropListGroup, CdkDropList, CdkDrag, TaskDialog],
  templateUrl: './board.html',
  styleUrl: './board.scss',
})
export class Board {
  protected readonly store = inject(TaskStore);

  /** null = closed, 'new' = create form, Task = edit form */
  protected readonly editing = signal<Task | 'new' | null>(null);

  protected readonly priorityFilters: { value: Priority | 'all'; label: string }[] = [
    { value: 'all', label: 'All' },
    { value: 'high', label: 'High' },
    { value: 'medium', label: 'Medium' },
    { value: 'low', label: 'Low' },
  ];

  protected readonly columns = computed(() => {
    const groups = this.store.byStatus();
    const counts = this.store.counts();
    return COLUMNS.map((def) => {
      const count = counts[def.id];
      return {
        ...def,
        tasks: groups[def.id],
        count,
        over: def.wip !== null && count > def.wip,
        ticks: def.wip === null ? [] : Array.from({ length: def.wip }, (_, i) => i < count),
      };
    });
  });

  protected onSearch(event: Event): void {
    this.store.query.set((event.target as HTMLInputElement).value);
  }

  protected drop(event: CdkDragDrop<Task[]>, to: Status): void {
    const task: Task = event.item.data;
    // Items in the target list once the dragged card is out of the way.
    const siblings = event.container.data.filter((t) => t.id !== task.id);
    this.store.move(task.id, to, siblings[event.currentIndex]?.id ?? null);
  }

  protected save(draft: TaskDraft): void {
    const current = this.editing();
    if (current && current !== 'new') this.store.update(current.id, draft);
    else this.store.add(draft);
    this.editing.set(null);
  }

  protected remove(): void {
    const current = this.editing();
    if (current && current !== 'new') this.store.remove(current.id);
    this.editing.set(null);
  }

  protected hue(name: string): number {
    let h = 0;
    for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) % 360;
    return h;
  }
}
