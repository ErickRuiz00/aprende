# CLAUDE.md — TT 2027-A158 (ESCOM-IPN)

Plataforma web (PWA) para diseñar, revisar en colaboración, publicar, aplicar y documentar con DDI-Lifecycle instrumentos de investigación **educativa**. Alumno: Erick Montes Ruiz. Director: M. en C. Edgardo Adrián Franco Martínez. Responde siempre en español.

## Léelo en este orden

1. `SPEC.md`: especificación completa. Cada punto lleva una etiqueta: `[TT1]` cerrado, `[NUEVO]` acordado, `[PROPUESTA]` sin confirmar, `[SUPUESTO]` inferido, `[DECIDIR]` abierto.
2. `docs/reglas-de-negocio.md`: RN-01 a RN-32, fuente de verdad.
3. `docs/requerimientos.md`: 36 RF y 17 RNF.
4. Solo cuando toque el tema: `docs/diagramas/` (modelo y arquitectura), `docs/referencias/ddi-guia-borrador-v4.md`, `docs/proceso-validacion-edgardo.md`.
5. `docs/historial-decisiones-TT1.md` es una bitácora de 120 KB: **no la cargues entera**; busca con `grep` por tema (por ejemplo `4.2`, `Neon`, `DDI`).

## Reglas de trabajo

- **No inventes.** Si algo es `[DECIDIR]` o no está en el repositorio (historias de usuario, mockups, endpoints exactos), pregunta al usuario.
- **Simple primero.** El usuario rechaza lo que le parece demasiado complejo. No agregues capas, patrones ni dependencias que no hagan falta.
- **No hagas cambios no pedidos** ni refactors de paso.
- **No contradigas TT1** sin avisar: está presentado y es la base del documento.
- **Costo cero:** solo tecnologías y planes gratuitos.
- **Inmutabilidad:** una versión publicada y una respuesta enviada jamás se modifican.
- **Trazabilidad** es el eje para el director: toda acción relevante deja un evento que no se edita ni se borra.
- **No afirmes que el sistema «valida» o «certifica»** instrumentos. Registra y estructura la revisión de contenido. Validar es reunir evidencia de varios tipos para un uso y una población.

## Stack `[TT1]`

TypeScript en todo. PWA: React + Vite. Servicios: Node.js + NestJS, dos servicios independientes (**instrumentos** y **respuestas**), cada uno con su propia base PostgreSQL (dos proyectos Neon) y sin acceso a la base del otro. API REST con JSON y OpenAPI, ruta `/api` sin versión. Sesión: token RS256 de 4 horas. Entre servicios: `X-API-Key`. Antibot: Cloudflare Turnstile. Correo: Brevo por API HTTP. Hosting: Render (servicios) y Cloudflare Workers (PWA).

## Arquitectura limpia (RNF-16, RNF-17)

Dominio puro (sin NestJS ni base de datos) → casos de uso → infraestructura → interfaces. Las reglas de negocio se prueban sin framework. Las cuentas son un caso de uso aislado.

## Pruebas

Dominio con pruebas unitarias antes que el resto; reloj inyectable para plazos (7 días, 120 h, 30 días); integración con PostgreSQL real; el XML DDI se valida contra el XSD 3.3 en integración continua.

## Comandos

Aún no existen: el repositorio está vacío. Al crear el monorepo, documenta aquí los comandos de instalación, desarrollo, pruebas y construcción.

## Primer paso

1. Pregunta al usuario las decisiones que bloquean la etapa E0 y confirma la estructura del repositorio.
2. Haz el **spike DDI**: generar el XML de un solo ítem (R07, versiones 1.0 y 1.1, una ronda) y validarlo contra el XSD 3.3 (SPEC §9.2).
3. Sigue el plan por etapas del SPEC §11. Lo nuevo (F1 a F7) se recorta primero si el tiempo aprieta; F5 (trazabilidad) se diseña desde el inicio.
