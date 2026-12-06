import { describe, expect, it } from 'vitest';
import { NewTaskSchema, summarize, TaskPatchSchema, type Task } from '../src/domain/task.ts';

const task = (id: number, done: boolean): Task => ({ id, title: `T${id}`, subject: 'Otra', done, createdAt: '2026-01-01T00:00:00.000Z' });

describe('dominio de tareas', () => {
  it('recorta el título y usa "Otra" como materia por defecto', () => {
    expect(NewTaskSchema.parse({ title: '  Leer capítulo 3  ' })).toEqual({ title: 'Leer capítulo 3', subject: 'Otra' });
  });

  it('rechaza títulos vacíos, demasiado largos y materias desconocidas', () => {
    expect(NewTaskSchema.safeParse({ title: '   ' }).success).toBe(false);
    expect(NewTaskSchema.safeParse({ title: 'x'.repeat(121) }).success).toBe(false);
    expect(NewTaskSchema.safeParse({ title: 'Ok', subject: 'Química' }).success).toBe(false);
  });

  it('el parche no admite campos desconocidos', () => {
    expect(TaskPatchSchema.safeParse({ done: true }).success).toBe(true);
    expect(TaskPatchSchema.safeParse({ id: 9 }).success).toBe(false);
  });

  it('resume tareas hechas y pendientes', () => {
    expect(summarize([task(1, true), task(2, false), task(3, false)])).toEqual({ total: 3, done: 1, pending: 2 });
    expect(summarize([])).toEqual({ total: 0, done: 0, pending: 0 });
  });
});
