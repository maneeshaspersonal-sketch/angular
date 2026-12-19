import { Component, ElementRef, OnInit, afterNextRender, inject, input, output, viewChild } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ASSIGNEES, COLUMNS, POINT_VALUES, PRIORITIES, Task, TaskDraft } from '../../core/models';

@Component({
  selector: 'app-task-dialog',
  imports: [ReactiveFormsModule],
  templateUrl: './task-dialog.html',
  styleUrl: './task-dialog.scss',
})
export class TaskDialog implements OnInit {
  readonly task = input<Task | null>(null);
  readonly saved = output<TaskDraft>();
  readonly deleted = output<void>();
  readonly closed = output<void>();

  protected readonly columns = COLUMNS;
  protected readonly priorities = PRIORITIES;
  protected readonly assignees = ASSIGNEES;
  protected readonly pointValues = POINT_VALUES;

  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dlg');

  protected readonly form = inject(NonNullableFormBuilder).group({
    title: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(80)]],
    description: ['', Validators.maxLength(400)],
    status: ['backlog' as TaskDraft['status']],
    priority: ['medium' as TaskDraft['priority']],
    points: [3],
    assignee: [ASSIGNEES[0] as string],
    tags: [''],
  });

  constructor() {
    // Native <dialog> gives us focus trapping, Esc to close and a backdrop for free.
    afterNextRender(() => this.dialog().nativeElement.showModal());
  }

  ngOnInit(): void {
    const task = this.task();
    if (task) this.form.patchValue({ ...task, tags: task.tags.join(', ') });
  }

  protected get title() {
    return this.form.controls.title;
  }

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const { tags, ...rest } = this.form.getRawValue();
    const parsed = tags
      .split(',')
      .map((t) => t.trim().toLowerCase())
      .filter(Boolean);
    this.saved.emit({ ...rest, title: rest.title.trim(), tags: [...new Set(parsed)].slice(0, 4) });
  }

  protected close(): void {
    this.dialog().nativeElement.close();
  }

  protected onBackdrop(event: MouseEvent): void {
    if (event.target === this.dialog().nativeElement) this.close();
  }
}
