# Diseño de las APIs (TT1, texto íntegro)

> Fuente: sección 4.2 de `docs/TrabajoTerminal.docx`. Texto literal.

Esta sección define cómo se comunica la interfaz (PWA) con los dos servicios de la plataforma, y cómo se comunican estos entre sí. Cada servicio ofrece una API REST: la del servicio de instrumentos atiende cuentas, instrumentos, revisión y publicación, y la del servicio de respuestas atiende el acceso de los participantes, el envío y la consulta de respuestas y la gestión de la recolección. Cada API se documenta con la especificación OpenAPI, generada a partir del código.

## 4.2.1.- Convenciones

| Aspecto | Convención |
|---|---|
| Estilo | REST sobre HTTPS con datos en JSON; rutas con prefijo /api, en plural y en español |
| Identificadores y fechas | UUID; fechas en formato ISO 8601 y UTC [71] [72] |
| Sesión | Al iniciar sesión se emite un token con vigencia de 4 horas; al expirar, el investigador inicia sesión de nuevo. Se envía en la cabecera Authorization (Bearer) y se guarda en el navegador |
| Firma del token | Asimétrica: el servicio de instrumentos firma con una clave privada y el de respuestas solo verifica con la clave pública |
| Cierre de sesión | El cliente descarta el token |
| Errores | Códigos HTTP estándar: 400 datos inválidos, 401 sin sesión, 403 sin permiso, 404 no existe, 409 conflicto con el estado. |
| Participantes | Sin cuenta: acceden con el código del enlace y, al enviar, superan una verificación antibot |

*Tabla 58: Convenciones de Diseño en las APIs*

## 4.2.2.- API del servicio de Instrumentos

| Método y ruta | Descripción | HU | Acceso |
|---|---|---|---|
| POST /api/cuentas/registro | Registrar cuenta. Envía el correo de verificación | HU01 | Público |
| POST /api/cuentas/verificacion | Verificar el correo con el enlace | HU02 | Público |
| POST /api/cuentas/iniciar-sesion | Iniciar sesión. Devuelve el token | HU03 | Público |
| POST /api/cuentas/recuperacion | Solicitar el enlace de recuperación | HU05 | Público |
| POST /api/cuentas/recuperacion/restablecimiento | Restablecer la contraseña | HU05 | Público |
| GET, PATCH /api/cuentas/perfil | Consultar y editar el perfil | HU07 | Investigador |
| PUT /api/cuentas/perfil/contrasena | Cambiar la contraseña | HU06 | Investigador |

*Tabla 59: Endpoints para cuenta*

| Método y ruta | Descripción | HU | Acceso |
|---|---|---|---|
| GET, POST /api/instrumentos | Listar mis instrumentos; crear uno | HU08, HU09 | Investigador |
| GET, PATCH, DELETE /api/instrumentos/{id} | Consultar, editar o descartar un instrumento | HU09, HU13, HU14, HU20 | Dueño; el revisor solo consulta |
| POST /api/instrumentos/{id}/copias | Crear un instrumento a partir de uno publicado | HU15 | Dueño |
| POST /api/instrumentos/{id}/preguntas | Agregar una pregunta | HU10, HU11, HU12 | Dueño |
| PUT, DELETE /api/instrumentos/{id}/preguntas/{preguntaId} | Editar o eliminar una pregunta | HU13 | Dueño |
| POST /api/instrumentos/{id}/preguntas/{preguntaId}/duplicados | Duplicar una pregunta | HU13 | Dueño |
| PUT /api/instrumentos/{id}/preguntas/{preguntaId}/posicion | Reordenar una pregunta | HU13 | Dueño |

*Tabla 60: Endpoints para Instrumentos*

| Método y ruta | Descripción | HU | Acceso |
|---|---|---|---|
| GET, POST /api/instrumentos/{id}/revisores | Consultar o designar revisores | HU16, HU20 | Dueño; el revisor solo consulta |
| DELETE /api/instrumentos/{id}/revisores/{evaluacionId} | Retirar un revisor | HU16 | Dueño |
| POST, DELETE /api/instrumentos/{id}/revision | Enviar a revisión o cancelarla | HU17, HU18 | Dueño |
| POST /api/instrumentos/{id}/devolucion-a-borrador | Devolver un instrumento aprobado a Borrador | HU19 | Dueño |
| GET, POST /api/instrumentos/{id}/comentarios | Consultar o escribir comentarios | HU20, HU21 | Dueño o revisor; escribir, solo el revisor |
| PUT /api/instrumentos/{id}/decision | Emitir o cambiar la decisión | HU22 | Revisor |
| POST /api/instrumentos/{id}/publicacion | Publicar; devuelve el enlace | HU23 | Dueño |
| GET /api/instrumentos/{id}/exportacion/ddi | Exportar el instrumento en DDI | HU31 | Dueño |

*Tabla 61: Endpoints para Revisión y Publicación.*

## 4.2.3.- API del servicio de respuestas

| Método y ruta | Descripción | HU | Acceso |
|---|---|---|---|
| GET /api/participaciones/{tokenAcceso} | Acceder al instrumento publicado con verificación antibot | HU27 | Público |
| POST /api/participaciones/{tokenAcceso}/respuestas | Enviar las respuestas | HU28 | Público |

*Tabla 62: Endpoints para Participante.*

| Método y ruta | Descripción | HU | Acceso |
|---|---|---|---|
| GET /api/publicaciones /{publicacionId}/recoleccion | Consultar el estado de la recolección | HU24, HU25, HU26 | Dueño |
| POST /api/publicaciones /{publicacionId}/recoleccion/detencion | Detener la recolección | HU24 | Dueño |
| POST /api/publicaciones/{publicacionId}/recoleccion/reactivacion | Reactivar la recolección | HU25 | Dueño |
| PUT /api/publicaciones/{publicacionId}/recoleccion/fecha-limite | Modificar la fecha límite | HU26 | Dueño |
| GET /api/publicaciones/{publicacionId}/respuestas | Consultar las respuestas | HU29 | Dueño |
| GET /api/publicaciones/{publicacionId}/respuestas/exportación/csv | Exportar las respuestas en CSV | HU30 | Dueño |

*Tabla 63: Endpoints para Dueño de un Instrumento Publicado*
