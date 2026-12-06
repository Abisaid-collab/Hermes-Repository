# Tareas escolares

Página web sencilla para anotar las tareas de la escuela: agregar una tarea con su materia, marcarla como hecha y eliminarla. Muestra cuántas quedan pendientes.

Es el repositorio de prueba de **Hermes Project Manager**: los cambios se piden en Slack, Hermes analiza este código y propone un plan.

## Tecnologías

- Node.js 26 (ejecuta TypeScript directamente, sin paso de build)
- [Hono](https://hono.dev) para la API y los archivos estáticos
- [Zod](https://zod.dev) para validar los datos
- [Vitest](https://vitest.dev) para las pruebas
- HTML, CSS y JavaScript sin frameworks en `public/`

## Estructura

```
src/
  domain/task.ts               qué es una tarea y qué datos acepta (Zod)
  application/tasks.ts         casos de uso: listar, crear, actualizar, eliminar
  infrastructure/memory-store.ts  almacenamiento en memoria
  routes/api.ts                rutas HTTP (Hono)
  main.ts                      punto de entrada
public/                        página web (index.html, styles.css, app.js)
tests/                         pruebas de dominio y de API
```

## Uso

```bash
npm install
npm start          # http://127.0.0.1:3000
npm run check      # tipos + pruebas
```

Con Docker:

```bash
docker build -t tareas-escolares .
docker run --rm -p 127.0.0.1:3000:3000 tareas-escolares
```

## API

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/health` | Estado del servicio |
| GET | `/api/subjects` | Materias disponibles |
| GET | `/api/tasks` | Tareas (pendientes primero) y resumen |
| POST | `/api/tasks` | Crea `{ "title": "...", "subject": "Ciencias" }` |
| PATCH | `/api/tasks/:id` | Cambia `title`, `subject` o `done` |
| DELETE | `/api/tasks/:id` | Elimina la tarea |

## Ideas de mejora

Peticiones pequeñas pensadas para probar el flujo desde Slack:

- Filtrar por materia o por estado (todas, pendientes, hechas).
- Agregar fecha de entrega y resaltar las tareas vencidas.
- Editar el título de una tarea con doble clic.
- Guardar las tareas en un archivo o en SQLite para que no se pierdan al reiniciar.
- Prioridad (alta, media, baja) con un color por nivel.
- Botón "Borrar tareas hechas".
- Modo oscuro.

## Limitaciones

Las tareas se guardan en memoria: se pierden al reiniciar el servidor. No hay usuarios ni inicio de sesión.
