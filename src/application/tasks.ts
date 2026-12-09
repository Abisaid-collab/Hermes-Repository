// Casos de uso: validan la entrada con el dominio y delegan en el almacenamiento.
import { NewTaskSchema, summarize, TaskPatchSchema, type Task, type TaskSummary } from '../domain/task.ts';
import type { TaskStore } from '../infrastructure/memory-store.ts';

export type Result<T> = { ok: true; value: T } | { ok: false; status: 400 | 404; error: string };

export class TaskService {
  private readonly store: TaskStore;
  private readonly clock: () => Date;

  constructor(store: TaskStore, clock: () => Date = () => new Date()) {
    this.store = store;
    this.clock = clock;
  }

  list(): { tasks: Task[]; summary: TaskSummary } {
    // Pendientes primero; dentro de cada grupo, las más nuevas arriba.
    const tasks = this.store.list().sort((a, b) => Number(a.done) - Number(b.done) || b.id - a.id);
    return { tasks, summary: summarize(tasks) };
  }

  create(body: unknown): Result<Task> {
    const parsed = NewTaskSchema.safeParse(body);
    if (!parsed.success) return { ok: false, status: 400, error: parsed.error.issues[0]?.message ?? 'Datos inválidos' };
    return { ok: true, value: this.store.create(parsed.data, this.clock()) };
  }

  update(id: number, body: unknown): Result<Task> {
    const parsed = TaskPatchSchema.safeParse(body);
    if (!parsed.success) return { ok: false, status: 400, error: parsed.error.issues[0]?.message ?? 'Datos inválidos' };
    const task = this.store.update(id, parsed.data);
    return task ? { ok: true, value: task } : { ok: false, status: 404, error: 'Tarea no encontrada' };
  }

  remove(id: number): Result<null> {
    return this.store.remove(id) ? { ok: true, value: null } : { ok: false, status: 404, error: 'Tarea no encontrada' };
  }

  removeDone(): Result<{ deleted: number }> {
    return { ok: true, value: { deleted: this.store.removeDone() } };
  }
}
