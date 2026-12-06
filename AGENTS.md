# AGENTS.md

Reglas para cualquier agente que trabaje en este repositorio.

1. TypeScript estricto. Mantén la separación: `domain` (reglas y validación), `application` (casos de uso), `infrastructure` (almacenamiento) y `routes` (HTTP). La interfaz vive en `public/` y no necesita build.
2. Todo cambio de comportamiento lleva pruebas en `tests/`. `npm run check` debe pasar.
3. Valida la entrada con Zod en `domain`. Muestra los textos de la interfaz con `textContent`, nunca con `innerHTML`.
4. No agregues dependencias sin justificarlo.
5. Sin push a `main`: los cambios se proponen en una rama y una pull request. El merge siempre es humano.
