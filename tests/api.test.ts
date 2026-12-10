import { describe, expect, it } from 'vitest';
import { TaskService } from '../src/application/tasks.ts';
import { MemoryTaskStore } from '../src/infrastructure/memory-store.ts';
import { createApi } from '../src/routes/api.ts';
import type { Task, TaskSummary } from '../src/domain/task.ts';

const json = { 'content-type': 'application/json' };
const app = () => createApi(new TaskService(new MemoryTaskStore(), () => new Date('2026-01-01T00:00:00Z')));
type Listing = { tasks: Task[]; summary: TaskSummary };
const post = (a: ReturnType<typeof app>, body: unknown) =>
  a.request('/api/tasks', { method: 'POST', headers: json, body: JSON.stringify(body) });

describe('API de tareas', () => {
  it('/health responde ok', async () => {
    expect(await (await app().request('/health')).json()).toEqual({ ok: true });
  });

  it('GET /api/profile responde 404 sin perfil ni datos personales', async () => {
    const res = await app().request('/api/profile');
    expect(res.status).toBe(404);
    expect(await res.json()).toEqual({ error: 'No hay perfil para mostrar' });
  });

  it('crea, lista, marca como hecha y elimina una tarea', async () => {
    const a = app();
    const created = await post(a, { title: 'Ensayo de historia', subject: 'Historia' });
    expect(created.status).toBe(201);
    expect(await created.json()).toEqual({ id: 1, title: 'Ensayo de historia', subject: 'Historia', done: false, createdAt: '2026-01-01T00:00:00.000Z' });

    const patched = await a.request('/api/tasks/1', { method: 'PATCH', headers: json, body: JSON.stringify({ done: true }) });
    expect(((await patched.json()) as Task).done).toBe(true);

    const listed = (await (await a.request('/api/tasks')).json()) as Listing;
    expect(listed.summary).toEqual({ total: 1, done: 1, pending: 0 });

    expect((await a.request('/api/tasks/1', { method: 'DELETE' })).status).toBe(204);
    expect((await a.request('/api/tasks/1', { method: 'DELETE' })).status).toBe(404);
  });

  it('DELETE /api/tasks/done elimina solo las hechas y responde 204 sin hechas', async () => {
    const a = app();
    for (const title of ['A', 'B', 'C']) await post(a, { title });
    await a.request('/api/tasks/1', { method: 'PATCH', headers: json, body: JSON.stringify({ done: true }) });
    await a.request('/api/tasks/3', { method: 'PATCH', headers: json, body: JSON.stringify({ done: true }) });

    expect((await a.request('/api/tasks/done', { method: 'DELETE' })).status).toBe(204);

    const listed = (await (await a.request('/api/tasks')).json()) as Listing;
    expect(listed.tasks.map((t) => t.title)).toEqual(['B']);
    expect(listed.summary).toEqual({ total: 1, done: 0, pending: 1 });

    expect((await a.request('/api/tasks/done', { method: 'DELETE' })).status).toBe(204);
  });

  it('lista las pendientes primero y las más nuevas arriba', async () => {
    const a = app();
    for (const title of ['A', 'B', 'C']) await post(a, { title });
    await a.request('/api/tasks/3', { method: 'PATCH', headers: json, body: JSON.stringify({ done: true }) });
    const { tasks } = (await (await a.request('/api/tasks')).json()) as Listing;
    expect(tasks.map((t) => t.title)).toEqual(['B', 'A', 'C']);
  });

  it('responde 400 ante datos inválidos, JSON roto o IDs inválidos', async () => {
    const a = app();
    expect((await post(a, { title: '' })).status).toBe(400);
    expect((await a.request('/api/tasks', { method: 'POST', headers: json, body: '{roto' })).status).toBe(400);
    expect((await a.request('/api/tasks/abc', { method: 'PATCH', headers: json, body: '{}' })).status).toBe(400);
    expect((await a.request('/api/tasks/99', { method: 'PATCH', headers: json, body: '{"done":true}' })).status).toBe(404);
  });
});
