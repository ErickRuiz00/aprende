# Reglas de negocio (TT1, texto íntegro)

> Fuente: sección 3.5 del documento entregado de TT1. Texto literal. Actualizado el 30/12/2026; reemplaza a una versión anterior con otra numeración.

Las reglas de negocio constituyen el conjunto de condiciones que el sistema aplica para decidir qué acciones son válidas y qué consecuencias tienen. Definen quién puede hacer qué, cuándo un instrumento cambia de estado y el ciclo de vida de recolección de respuestas.

A continuación, se listan las reglas de negocio que dictan el comportamiento del sistema, se identifican con el prefijo RN.

### Cuentas

- **RN-01**: El correo es único y no puede modificarse.
- **RN-02**: Una cuenta nueva queda pendiente hasta que se verifique su correo, mientras tanto, no es posible iniciar sesión ni ser designada para revisar algún instrumento. El correo no se considera en uso hasta el momento en que es verificado: si alguien vuelve a registrarse con el mismo correo sin que haya sido verificado, los enlaces de verificación anteriores dejan de ser válidos.
- **RN-03**: Los enlaces de verificación y de recuperación son de un solo uso, y tienen un tiempo de expiración de 24 horas y 1 hora respectivamente.

### Instrumentos

- **RN-04**: Un instrumento está siempre en uno de cuatro estados: Borrador, En revisión, Aprobado y Publicado. Nace en Borrador y su creador es su dueño.
- **RN-05**: Solo el dueño puede editar su instrumento, y únicamente en estado de Borrador.
- **RN-06**: Para enviar un instrumento a revisión debe tener título y al menos 1 pregunta.
- **RN-07**: Las preguntas de opción múltiple deben tener un mínimo de 2 opciones.
- **RN-08**: Las preguntas por rangos deben contar con al menos 2 rangos sin traslape.
- **RN-09**: Las respuestas a preguntas abiertas deben tener un máximo de 250 caracteres.
- **RN-10**:  Se debe designar por lo menos 3 revisores y un plazo límite para dar el veredicto, que por defecto será de 7 días (168 horas) contabilizadas desde el momento en que se cambia de estado a “En revisión”.
- **RN-11**: Se puede descartar mientras no esté publicado, solicitando la confirmación del dueño, dado que es una acción irreversible.

### Revisión

- **RN-12**: Los revisores son otros investigadores con cuenta verificada, designados por el dueño cuando el instrumento está en Borrador o durante la revisión. El dueño no puede revisar su propio instrumento. El tiempo de revisión no se amplía al añadir nuevos revisores.
- **RN-13**: Durante la revisión, el dueño puede retirar a un revisor solo si este no ha emitido su decisión, siempre que se mantenga el mínimo permitido de revisores y que el retiro no haga que el instrumento alcance el mínimo de aprobación. El mínimo se recalcula tras cada alta o baja, y cada cambio se registra en el historial de la ronda.
- **RN-14**: Cada revisión abre una “ronda”. Las decisiones se cuentan por ronda, y los comentarios se conservan como historiales identificados por ronda, con autor y fecha.
- **RN-15**: El mínimo requerido para que un instrumento sea aprobado es del 75% de los revisores designados, redondeado hacia arriba. Esta cifra se fundamenta en el umbral mediano con que los estudios Delphi definen el consenso entre expertos [64].
- **RN-16**: El instrumento se aprueba en cuanto las aprobaciones alcanzan el mínimo, sin importar si faltan revisores por emitir su decisión ni si aún no se cumple el plazo.
- **RN-17**: Se rechaza en cuanto el mínimo ya no puede alcanzarse.
- **RN-18**: Al vencer el plazo, aquellos que no emitieron su decisión no cuentan como aprobación ni rechazo, pero siguen en el total. Si no se alcanza el mínimo, el instrumento vuelve a Borrador.
- **RN-19**: Un revisor puede cambiar su decisión mientras la ronda sigue abierta, pero solo 1 vez por ronda.
- **RN-20**: El dueño puede cancelar la revisión. El instrumento vuelve a borrador y se descartan las decisiones de la ronda. Los revisores y los comentarios se conservan.
- **RN-21**: El dueño puede devolver un instrumento Aprobado a Borrador. Se descartan las decisiones y debe pasar nuevamente por una ronda de revisión.

### Publicación y recolección

- **RN-22**: Solo se pueden publicar instrumentos Aprobados, y solo el dueño puede hacerlo. Se genera una versión inmutable con identificador numérico y fecha. También, se generan los medios de acceso (enlace y código QR) asociados al instrumento. Cada instrumento publicado solo puede tener un enlace y un código.
- **RN-23**: Una vez publicado, el contenido nunca cambia. Modificar el instrumento exige crear una nueva versión a partir de él.
- **RN-24**: La recolección de respuestas inicia desde el momento en que se publica. Si el dueño la detiene, el enlace y el QR dejan de estar activos inmediatamente. Las respuestas recibidas hasta el momento se conservan.
- **RN-25**: Una recolección detenida puede reactivarse dentro de las 120 horas siguientes, pasado ese plazo, el cierre es definitivo.
- **RN-26**: Toda recolección tiene una fecha límite obligatoria, posterior a la publicación y a lo más 30 días (720 horas) después de ella. Puede ampliarse o reducirse dentro de ese margen mientras el instrumento está publicado. Al cumplirse el plazo, el cierre es definitivo.

### Respuestas

- **RN-27**: Una respuesta será aceptada solo si en el momento del envío el instrumento se encontraba publicado y activo. Si se detuvo la recolección o expiró mientras el participante contestaba, se rechaza y se da aviso.
- **RN-28**: Cuando un participante ingresa para contestar un instrumento, se realiza la validación antibot. Cuando el participante realiza el envío de respuestas, se valida que todas las preguntas obligatorias estén contestadas.
- **RN-29**: En las preguntas abiertas, se valida que la longitud de la respuesta no exceda los 250 caracteres mientras el participante escribe, bloqueando la escritura una vez alcanzado el límite. Adicional a ello, el servidor válida la misma condición.
- **RN-30**: Cada respuesta se guarda con fecha y versión del instrumento. No es modificable, y no se valida que un participante responda una sola vez.
- **RN-31**: Solo el dueño debe poder consultar y exportar las respuestas del instrumento.

Figura 10: Diagrama de estados de un instrumento. Fuente: Elaboración propia.

Figura 11: Diagrama de estados de recolección de respuestas. Fuente: Elaboración propia.
