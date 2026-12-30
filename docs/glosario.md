# Glosario — Trabajo Terminal

> Esta sección se actualiza conforme avanza el desarrollo del documento, incorporando los términos técnicos y metodológicos que se vayan introduciendo. El orden es por aparición en el documento, no alfabético — al terminar, se puede reordenar alfabéticamente para la versión final si así lo prefieres.

## Términos

**Instrumento de investigación** – Medio estructurado para la recolección de datos mediante autorreporte u observación, tal como cuestionarios, encuestas, escalas o guías de entrevista [2]. No incluye equipo o instrumental de medición física (por ejemplo, de laboratorio); es un término específico de la metodología de investigación en ciencias sociales, educativas y de la salud.

**PWA (Progressive Web App / Aplicación Web Progresiva)** – Aplicación web que combina características de sitios web y aplicaciones nativas, ofreciendo funcionamiento sin conexión, instalación en dispositivos y una experiencia similar a una aplicación móvil.

**Service Worker** – Script que el navegador ejecuta en segundo plano, independiente de la página web, capaz de interceptar solicitudes de red y gestionar una caché local; es el componente técnico central que habilita las capacidades de una PWA.

**Web App Manifest** – Archivo de configuración en formato JSON que describe metadatos de una aplicación web (nombre, ícono, color de tema) y que el navegador utiliza para permitir su instalación en el dispositivo del usuario.

**Metadatos** – Datos que describen otros datos: en un instrumento de investigación, incluyen el texto de cada pregunta, su tipo, sus opciones de respuesta y su significado, de modo que el instrumento y sus respuestas puedan interpretarse y reutilizarse sin ambigüedad.

**DDI (Data Documentation Initiative)** – Estándar internacional basado en XML para documentar metadatos de encuestas, cuestionarios y conjuntos de datos en ciencias sociales, preservando su estructura formal y semántica.

**DDI-Lifecycle** – Línea de desarrollo del estándar DDI orientada a documentar y gestionar datos a lo largo de todo su ciclo de vida (desde el diseño hasta la reutilización), a diferencia de DDI-Codebook, que solo documenta un estudio ya concluido de forma estática.

**Banco de preguntas (*question bank*)** – Repositorio de reactivos o preguntas ya documentados y validados, reutilizables entre distintos instrumentos de investigación, sin necesidad de rediseñarlos desde cero para cada nuevo estudio.

**FAIR (Findable, Accessible, Interoperable, Reusable)** – Conjunto de principios internacionales para la gestión de datos de investigación, que establecen que los datos y sus metadatos deben ser localizables, accesibles, interoperables y reutilizables [25].

**Trazabilidad** – Capacidad de determinar sin ambigüedad qué versión de un instrumento fue efectivamente aplicada en un estudio dado, y cuáles versiones la precedieron.

**Comparabilidad entre estudios** – Capacidad de contrastar válidamente los resultados de dos o más estudios que usan "el mismo" instrumento, garantizando que efectivamente midieron lo mismo de la misma manera. Se rompe cuando un instrumento se modifica sin dejar registro del cambio, generando conclusiones inválidas al comparar datos que en realidad provienen de versiones distintas del instrumento.

**Versionado inmutable** – Práctica mediante la cual, en una transición de estado específica del flujo editorial (en este trabajo terminal, al pasar a "Publicado"), se genera una versión del instrumento que ya no puede modificarse; cualquier cambio posterior genera una nueva versión, preservando el historial completo de versiones publicadas. No implica un registro granular de cada edición individual — ver "Versionado por hitos".

**Versionado por hitos** – Modelo de versionado en el que no se registra cada edición individual de un recurso, sino que se genera una nueva versión inmutable únicamente en puntos de control predefinidos de su ciclo de vida (por ejemplo, al publicarse). Se distingue del control de versiones granular (tipo Git), que sí registra cada cambio individual con su autor y fecha.

**Control de versiones (granular)** – Mecanismo que registra cada cambio individual sobre un recurso (tipo Git), con autor, fecha y posibilidad de fusión entre ediciones simultáneas. Este trabajo terminal NO adopta este modelo — ver "Versionado por hitos".

**Flujo de revisión editorial (*editorial workflow*)** – Patrón mediante el cual un recurso atraviesa una serie de estados predefinidos (por ejemplo, Borrador, En revisión, Aprobado, Publicado) antes de estar disponible públicamente, con transiciones entre estados restringidas según el rol de quien las ejecuta.

**SOLID** – Acrónimo de cinco principios de diseño orientado a objetos (Responsabilidad única, Abierto/cerrado, Sustitución de Liskov, Segregación de interfaces, Inversión de dependencias) propuestos por Robert C. Martin para producir software mantenible y flexible.

**Arquitectura limpia (*Clean Architecture*)** – Patrón arquitectónico que organiza un sistema en capas concéntricas (entidades, casos de uso, adaptadores de interfaz, infraestructura), donde las dependencias solo pueden apuntar hacia las capas internas ("regla de dependencia"), manteniendo la lógica de negocio independiente de la base de datos, el framework o la interfaz de usuario.

**Regla de dependencia** – Principio central de la arquitectura limpia: el código de una capa interna nunca debe conocer ni depender de una capa externa; las dependencias del código fuente solo pueden apuntar hacia adentro.

**Modelo C4** – Enfoque para visualizar la arquitectura de software mediante cuatro niveles jerárquicos de diagramas (Contexto, Contenedores, Componentes, Código), cada uno dirigido a una audiencia distinta, independiente de notación o herramienta específica.

**Diagrama de contenedores** – Nivel del modelo C4 que muestra las aplicaciones, servicios y bases de datos ("contenedores") que conforman un sistema y cómo se comunican entre sí, incluyendo las decisiones tecnológicas detrás de cada uno.

**Red interinstitucional** – Conjunto de instituciones académicas que colaboran de forma conjunta en actividades de investigación, compartiendo recursos, instrumentos y resultados.

**Código QR** – Código de barras bidimensional que permite acceder rápidamente a un enlace o recurso digital mediante un dispositivo móvil, sin necesidad de escribir una URL manualmente.

**Reactivo** – Cada pregunta o afirmación individual de un instrumento de investigación a la que responde el participante.

**Validez** – Grado en que un instrumento mide realmente la variable que pretende medir; se evalúa comúnmente en tres dimensiones: de contenido, de criterio y de constructo [2].

**Confiabilidad** – Grado en que la aplicación repetida de un mismo instrumento al mismo sujeto u objeto produce resultados consistentes [2].

**Alfa de Cronbach** – Coeficiente, con valor entre 0 y 1, que evalúa la consistencia interna de un instrumento, es decir, si sus reactivos miden el mismo concepto; los valores superiores a 0.70 suelen considerarse aceptables.

**Juicio de expertos** – Evaluación de un instrumento por un grupo de especialistas, antes de su aplicación, para determinar si representa adecuadamente lo que pretende medir [2].

**Escala de Likert** – Escala en la que se presentan afirmaciones y el participante indica su grado de acuerdo, satisfacción u otra reacción mediante categorías ordenadas (por ejemplo, de "Muy insatisfecho" a "Muy satisfecho") [2].

**Verificación antibot** – Mecanismo que se ejecuta al acceder a un instrumento para reducir las respuestas generadas de forma automática; no garantiza que cada participante responda una sola vez.

**Pregunta por rangos** – Pregunta cerrada cuyas opciones de respuesta son intervalos numéricos predefinidos y mutuamente excluyentes (por ejemplo, "25-30 años").

**Estados de un instrumento** – Etapas por las que atraviesa un instrumento en este trabajo terminal: Borrador (única etapa en la que su dueño puede editarlo), En revisión (evaluado por los revisores, sin posibilidad de edición), Aprobado (aceptado por los revisores, sin posibilidad de edición) y Publicado (disponible para recibir respuestas, con una versión inmutable). Las reglas de transición se definen en la sección 3.5.

**Dueño del instrumento** – Investigador que crea un instrumento; es el único que puede editarlo y consultar o exportar sus respuestas. No es un rol adicional del sistema, sino la relación de un investigador con un instrumento específico.

**Revisor** – Investigador designado por el dueño de un instrumento para evaluarlo; puede comentarlo y emitir su aprobación o rechazo, pero no editarlo. No es un rol adicional del sistema, sino la relación de un investigador con un instrumento específico.

**Hash** – Valor de longitud fija que se obtiene al aplicar una función irreversible a una contraseña, de modo que pueda almacenarse y verificarse sin guardar la contraseña original.

**Widget** – Componente de interfaz que se inserta en una página para ofrecer una función concreta; en Cloudflare Turnstile, el recuadro de verificación antibot que se registra una vez en el panel de Cloudflare y que genera una clave pública (para la interfaz) y una clave secreta (para el servidor).

**Hostname** – Nombre de dominio de un sitio en el que se autoriza el uso de un servicio, como un widget de Turnstile.

**Encabezado User-Agent** – Texto que el navegador envía automáticamente en cada petición e indica qué navegador, sistema operativo y tipo de dispositivo utiliza el usuario; puede ser falsificado por programas automáticos.

**Huella TLS** – Resumen de las características con las que un cliente inicia una conexión segura (versiones y algoritmos de cifrado que soporta y su orden), que permite distinguir qué tipo de software la origina; se usa para detectar programas automáticos que se hacen pasar por un navegador.

**Dirección IP** – Número que identifica la conexión de un dispositivo a internet; por sí sola no revela el nombre de una persona, pero puede llegar a asociarse con ella.

**SMTP (Simple Mail Transfer Protocol)** – Protocolo estándar para enviar correos electrónicos entre servidores, usado comúnmente en los puertos 25, 465 y 587, que algunos servicios de alojamiento bloquean.

**API (Application Programming Interface)** – Interfaz mediante la cual un programa ofrece funciones a otros programas.

**Arranque en frío (*cold start*)** – Retraso adicional en la primera solicitud que recibe un servicio que fue suspendido por inactividad, mientras se reactiva.

**Ronda de revisión** – Ciclo de evaluación que se abre cada vez que el dueño de un instrumento lo envía a revisión; las decisiones de los revisores se cuentan por ronda y los comentarios se conservan como historial identificados por la ronda en que se emitieron.

**Método Delphi** – Técnica para obtener el consenso de un panel de expertos mediante consultas sucesivas, en la que el acuerdo suele definirse como un porcentaje mínimo de coincidencia entre los participantes.

**Caso de uso** – Descripción de una interacción entre un actor y el sistema que produce un resultado observable para ese actor.

**Actor** – Persona o sistema externo que interactúa con la plataforma; en este trabajo, Dueño y Revisor son especializaciones del Investigador según su relación con un instrumento, no roles adicionales del sistema.

**Relación «include»** – Relación entre casos de uso en la que el caso base siempre ejecuta, como paso obligatorio, el comportamiento del caso incluido.

**Relación «extend»** – Relación entre casos de uso en la que un caso de uso añade, de forma opcional y bajo una condición, comportamiento a un caso de uso base; la flecha apunta de la extensión hacia el caso base.

## Términos revisados y descartados
> Términos que se consideraron pero se eliminaron del cuerpo del documento; se documentan aquí para no reintroducirlos por error más adelante.

- ~~Gobernanza metodológica~~ — se usaba en el Planteamiento del problema para agrupar los problemas de versionado y revisión colaborativa. Se retiró por ser jerga poco estándar y ambigua; se reemplazó por mención directa a "control de versiones y revisión colaborativa".

## Registro de cambios
- **21/09/2026** — Glosario creado como artifact a partir de la versión que ya estaba en el documento (PWA, DDI, Código QR, Versionado inmutable, Red interinstitucional). Se agregaron 3 términos nuevos introducidos durante la redacción de Introducción y Planteamiento del problema: Instrumento de investigación, Trazabilidad, Comparabilidad entre estudios.
- **22/09/2026** — Sincronizado con el cierre del Capítulo 1: la cita de "Instrumento de investigación" cambió de [Sampieri] a [2], siguiendo la numeración fija ya aplicada en el documento. Ningún término nuevo que agregar desde Estado del Arte (los conceptos específicos de las herramientas comparadas — Modo Borrador de REDCap, etc. — son terminología de terceros, no conceptos propios del proyecto, así que no entran al Glosario).
- **04/10/2026** — Se agregaron Widget, Hostname, Encabezado User-Agent, Huella TLS, Dirección IP, SMTP, API y Arranque en frío (3.4.5); el usuario decidió conservar la jerga en el texto y explicarla en el Glosario.
- **04/10/2026** — Glosario revisado: cita FAIR convertida a [25]; "artefacto" → "recurso" (coherencia con el texto); Trazabilidad redefinida para no implicar un historial granular (coherencia con el versionado por hitos); agregados Metadatos, Alfa de Cronbach, Estados de un instrumento, Dueño del instrumento y Revisor.
