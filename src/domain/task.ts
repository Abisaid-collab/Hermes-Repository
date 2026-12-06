// Dominio: qué es una tarea y qué datos acepta. Sin dependencias de HTTP ni de almacenamiento.
import { z } from 'zod';

export const SUBJECTS = ['Matemáticas', 'Español', 'Ciencias', 'Historia', 'Inglés', 'Otra'] as const;
export type Subject = (typeof SUBJECTS)[number];

export interface Task {
  id: number;
  title: string;
  subject: Subject;
  done: boolean;
  createdAt: string; // ISO 8601
}

export const NewTaskSchema = z.object({
  title: z.string().trim().min(1, 'El título es obligatorio').max(120, 'Máximo 120 caracteres'),
  subject: z.enum(SUBJECTS).default('Otra'),
});
export type NewTask = z.infer<typeof NewTaskSchema>;

export const TaskPatchSchema = z.object({
  title: NewTaskSchema.shape.title.optional(),
  subject: z.enum(SUBJECTS).optional(),
  done: z.boolean().optional(),
}).strict();
export type TaskPatch = z.infer<typeof TaskPatchSchema>;

export interface TaskSummary {
  total: number;
  done: number;
  pending: number;
}

export function summarize(tasks: readonly Task[]): TaskSummary {
  const done = tasks.filter((t) => t.done).length;
  return { total: tasks.length, done, pending: tasks.length - done };
}
