// Punto de entrada: arma las dependencias, sirve la API y los archivos de public/.
import { serve } from '@hono/node-server';
import { serveStatic } from '@hono/node-server/serve-static';
import { TaskService } from './application/tasks.ts';
import { MemoryTaskStore } from './infrastructure/memory-store.ts';
import { createApi } from './routes/api.ts';

const port = Number(process.env.PORT ?? 3000);
const app = createApi(new TaskService(new MemoryTaskStore()));
app.use('/*', serveStatic({ root: './public' }));

serve({ fetch: app.fetch, port, hostname: process.env.HOST ?? '127.0.0.1' }, (info) => {
  console.log(`Tareas escolares en http://${info.address}:${info.port}`);
});
