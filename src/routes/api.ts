// Adaptador HTTP: traduce peticiones a casos de uso. No contiene reglas de negocio.
import { Hono } from 'hono';
import { SUBJECTS } from '../domain/task.ts';
import type { Result, TaskService } from '../application/tasks.ts';

export function createApi(service: TaskService): Hono {
  const app = new Hono();

  const parseId = (raw: string): number | undefined => (/^[1-9]\d{0,9}$/.test(raw) ? Number(raw) : undefined);
  const readJson = async (req: Request): Promise<unknown> => {
    try {
      return await req.json();
    } catch {
      return undefined;
    }
  };
  const reply = <T>(c: { json: (b: unknown, s?: number) => Response }, r: Result<T>, okStatus = 200) =>
    r.ok ? c.json(r.value, okStatus) : c.json({ error: r.error }, r.status);

  app.get('/health', (c) => c.json({ ok: true }));
  app.get('/api/profile', (c) => c.json({ error: 'No hay perfil para mostrar' }, 404));
  app.get('/api/subjects', (c) => c.json(SUBJECTS));
  app.get('/api/tasks', (c) => c.json(service.list()));

  app.post('/api/tasks', async (c) => reply(c, service.create(await readJson(c.req.raw)), 201));

  app.patch('/api/tasks/:id', async (c) => {
    const id = parseId(c.req.param('id'));
    if (id === undefined) return c.json({ error: 'ID inválido' }, 400);
    return reply(c, service.update(id, await readJson(c.req.raw)));
  });

  app.delete('/api/tasks/done', (c) => {
    const r = service.removeDone();
    return r.ok ? c.body(null, 204) : c.json({ error: r.error }, r.status);
  });

  app.delete('/api/tasks/:id', (c) => {
    const id = parseId(c.req.param('id'));
    if (id === undefined) return c.json({ error: 'ID inválido' }, 400);
    const r = service.remove(id);
    return r.ok ? c.body(null, 204) : c.json({ error: r.error }, r.status);
  });

  return app;
}
