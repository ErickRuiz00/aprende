# CLAUDE.md — TT 2027-A158 (ESCOM-IPN)

Plataforma web (PWA) para diseñar, revisar en colaboración, publicar, aplicar y documentar con DDI-Lifecycle instrumentos de investigación **educativa**. Alumno: Erick Montes Ruiz. Director: M. en C. Edgardo Adrián Franco Martínez. Responde siempre en español.

## Léelo en este orden

1. `SPEC.md`: especificación completa. Cada punto lleva una etiqueta: `[TT1]` cerrado, `[NUEVO]` acordado, `[PROPUESTA]` sin confirmar, `[SUPUESTO]` inferido, `[DECIDIR]` abierto.
2. `docs/reglas-de-negocio.md`: RN-01 a RN-31, fuente de verdad.
3. `docs/requerimientos.md`: 38 RF y 17 RNF. `docs/historias-de-usuario.md` (HU01 a HU31) y `docs/endpoints.md`: texto íntegro de TT1.
4. Solo cuando toque el tema: `docs/diagramas/` (modelo y arquitectura), `docs/referencias/ddi-guia-borrador-v4.md`, `docs/proceso-validacion-edgardo.md`.
5. `docs/historial-decisiones-TT1.md` es una bitácora de 120 KB: **no la cargues entera**; busca con `grep` por tema (por ejemplo `4.2`, `Neon`, `DDI`).

## Reglas de trabajo

- **No inventes.** Si algo es `[DECIDIR]` o no está en el repositorio, pregunta al usuario.
- **Simple primero.** El usuario rechaza lo que le parece demasiado complejo. No agregues capas, patrones ni dependencias que no hagan falta.
- **No hagas cambios no pedidos** ni refactors de paso.
- **No contradigas TT1** sin avisar: está presentado y es la base del documento.
- **Costo cero:** solo tecnologías y planes gratuitos.
- **Inmutabilidad:** una versión publicada y una respuesta enviada jamás se modifican.
- **Trazabilidad** es el eje para el director: toda acción relevante deja un evento que no se edita ni se borra.
- **No afirmes que el sistema «valida» o «certifica»** instrumentos. Registra y estructura la revisión de contenido. Validar es reunir evidencia de varios tipos para un uso y una población.

## Stack `[TT1]`

TypeScript en todo. PWA: React + Vite. Servicios: Node.js + NestJS, dos servicios independientes (**instrumentos** y **respuestas**), cada uno con su propia base PostgreSQL (dos proyectos Neon) y sin acceso a la base del otro. API REST con JSON y OpenAPI, ruta `/api` sin versión. Sesión: token RS256 de 4 horas. Entre servicios: `X-API-Key`. Antibot: Cloudflare Turnstile. Correo: Brevo por API HTTP. Hosting: Render (servicios) y Cloudflare Workers (PWA).

## Arquitectura limpia (RNF-15, RNF-16)

Dominio puro (sin NestJS ni base de datos) → casos de uso → infraestructura → interfaces. Las reglas de negocio se prueban sin framework. Las cuentas son un caso de uso aislado.

## Pruebas

Dominio con pruebas unitarias antes que el resto; reloj inyectable para plazos (7 días, 120 h, 30 días); integración con PostgreSQL real; el XML DDI se valida contra el XSD 3.3 en integración continua.

## Comandos

Requisitos: Node 24, Docker y Java 17. Monorepo con npm workspaces: `apps/web`, `apps/instrumentos` y `apps/respuestas`.

- `npm install`: instala todo. La primera vez, copia `.env.example` como `.env` en cada servicio y agrega la clave que genera `npm run clave -w instrumentos`.
- `npm run bases`: levanta las dos bases PostgreSQL locales (puertos 5433 y 5434).
- `npm run dev:instrumentos` (3001), `npm run dev:respuestas` (3002), `npm run dev:web` (5173): desarrollo, cada uno en su terminal. OpenAPI en `/api/docs`.
- `npm run tipos`, `npm test`, `npm run build`: todo el monorepo; agrega `-w instrumentos` (o `respuestas`, `web`) para uno solo. Las pruebas necesitan las bases.
- `npm run migracion -w instrumentos -- --name <nombre>`: genera la migración tras cambiar `src/infraestructura/esquema.ts`. Se aplica sola al arrancar el servicio. No edites una migración ya aplicada.
- En desarrollo, los correos (enlaces de verificación y recuperación) se muestran en la consola de instrumentos.
- `npm run ddi`: genera el XML del spike y lo valida contra el XSD.

## Primer paso

1. Pregunta al usuario las decisiones que bloquean la etapa E0 y confirma la estructura del repositorio.
2. **Hecho** (`spikes/ddi-r07/README.md`). Spike DDI: generar el XML de un solo ítem (R07, versiones 1.0 y 1.1, una ronda) y validarlo contra el XSD 3.3 (SPEC §9.2).
3. Sigue el plan por etapas del SPEC §11. Lo nuevo (F1 a F7) se recorta primero si el tiempo aprieta; F5 (trazabilidad) se diseña desde el inicio.
