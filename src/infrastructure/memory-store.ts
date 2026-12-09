// Almacenamiento en memoria: los datos se pierden al reiniciar el servidor.
import type { NewTask, Task, TaskPatch } from '../domain/task.ts';

export interface TaskStore {
  list(): Task[];
  get(id: number): Task | undefined;
  create(input: NewTask, now: Date): Task;
  update(id: number, patch: TaskPatch): Task | undefined;
  remove(id: number): boolean;
  removeDone(): number;
}

export class MemoryTaskStore implements TaskStore {
  private readonly tasks = new Map<number, Task>();
  private nextId = 1;

  list(): Task[] {
    return [...this.tasks.values()].map((t) => ({ ...t }));
  }

  get(id: number): Task | undefined {
    const t = this.tasks.get(id);
    return t ? { ...t } : undefined;
  }

  create(input: NewTask, now: Date): Task {
    const task: Task = { id: this.nextId++, title: input.title, subject: input.subject, done: false, createdAt: now.toISOString() };
    this.tasks.set(task.id, task);
    return { ...task };
  }

  update(id: number, patch: TaskPatch): Task | undefined {
    const current = this.tasks.get(id);
    if (!current) return undefined;
    const next: Task = {
      ...current,
      ...(patch.title !== undefined && { title: patch.title }),
      ...(patch.subject !== undefined && { subject: patch.subject }),
      ...(patch.done !== undefined && { done: patch.done }),
    };
    this.tasks.set(id, next);
    return { ...next };
  }

  remove(id: number): boolean {
    return this.tasks.delete(id);
  }

  removeDone(): number {
    let deleted = 0;
    for (const task of [...this.tasks.values()]) {
      if (task.done && this.tasks.delete(task.id)) deleted += 1;
    }
    return deleted;
  }
}
