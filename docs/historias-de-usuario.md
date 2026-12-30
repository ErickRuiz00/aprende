# Historias de usuario (TT1, texto íntegro)

> Fuente: sección 3.10 de `docs/TrabajoTerminal.docx`. Texto literal, erratas incluidas. Las claves RF y RN son las de `docs/requerimientos.md` y `docs/reglas-de-negocio.md`.

Las historias de usuario describen una funcionalidad del sistema, analizada desde la perspectiva de quien hace uso de ella. Definen quién la necesita y que va a hacer. Las historias de usuario añaden, además, los criterios de aceptación, es decir, las condiciones y validaciones que permiten comprobar que cada funcionalidad está completa [67].

Para este proyecto, se consideran 5 puntos clave a desarrollar para cada una de las historias de usuario:

* Número: Identificador numérico de la historia de usuario. Facilita la identificación y referencia de la historia de usuario.

* Usuario: Tipo de usuario sobre quién se define la historia. Para este proyecto: Investigador o Participante.

* Nombre: Visión general de cada historia de usuario. Busca describir brevemente el objetivo de la historia.

* Descripción: Información detallada de la historia de usuario.

* Criterios de aceptación: Puntos detallados que necesita cumplir la funcionalidad considerada para establecerla como “completada”. Hacen referencia a los requerimientos funcionales, casos de uso y reglas de negocio asociadas.

## 3.10.1.- Cuentas

### HU01 · Crear cuenta

**Usuario:** Investigador (sin cuenta)

Como investigador sin cuenta quiero crear una cuenta en la plataforma para poder diseñar, revisar y publicar instrumentos de investigación. Para lograrlo, proporcionaré mi nombre, correo electrónico, una contraseña con el formato requerido y, opcionalmente, la institución a la que pertenezco. Tendré que verificar mi correo electrónico.

**Referencias:** CU-01, RF-01, RN-01, RN-02

**Datos de Ingreso:** nombre, institución (opcional), correo electrónico, contraseña y confirmación de la contraseña.

**Validación:**

- Si el investigador no ingresa todos los datos obligatorios, el sistema le indicará los campos faltantes y no creará la cuenta.
- Si el correo no tiene un formato válido, el sistema le notificará que el correo no es válido y no creará la cuenta.
- Si el correo ya pertenece a una cuenta verificada, el sistema le notificará que ese correo ya está registrado.
- Si el correo pertenece a una cuenta pendiente de verificación, el sistema enviará un nuevo correo de verificación, invalidando los previos.
- Si la contraseña no cumple el formato requerido (mínimo 8 caracteres, al menos 1 mayúscula, una minúscula y un número), el sistema le notificará que el formato no es correcto y no creará la cuenta
- Si la confirmación de contraseña no coincide con la contraseña, el sistema le notificará y no creará la cuenta.
- Si ingresa todos los datos correctamente, el sistema creará la cuenta en estado pendiente y enviará un enlace de verificación al correo registrado.
- El investigador no podrá iniciar sesión hasta verificar la cuenta.

### HU02 · Verificar cuenta

**Usuario:** Investigador con cuenta pendiente de verificación

Como investigador con cuenta pendiente de verificación, quiero verificar mi correo electrónico a través del enlace recibido, lo que me permitirá activar mi cuenta para ingresar al sistema.

**Referencias:** CU-01, RF-01, RN-02, RN-03

**Datos de Ingreso:** ninguno

**Validación:**

- Si el enlace es válido, es decir, tiene menos de 24 horas desde el último envío y no ha sido utilizado, el sistema marcará la cuenta como verificada, invalidará el enlace y le notificará al usuario que ya puede iniciar sesión.
- Si el enlace está vencido, el sistema le notificará que el enlace expiró y deberá solicitar un nuevo enlace de verificación repitiendo el proceso de registro.
- Si el enlace ya fue utilizado o está corrupto, el sistema notificará que el enlace no es válido e indicará que debe solicitar uno nuevo repitiendo el proceso de registro.

### HU03 · Iniciar sesión

**Usuario:** Investigador

Como investigador con cuenta verificada, quiero acceder al sistema con mi correo electrónico y contraseña registrados para revisar mis instrumentos y a los que debo revisar.

**Referencias:** CU-02, RF-02, RN-02

**Datos de Ingreso:** correo electrónico y contraseña

**Validación:**

- Si el investigador no ingresa todos los datos, el sistema le indicará que todos los campos son obligatorios y no iniciará la sesión.
- Si el correo o la contraseña no son correctos, el sistema notificará que las credenciales son incorrectas, sin indicar cuál de los dos datos falló y no iniciará la sesión.
- Si la cuenta está pendiente de verificación, el sistema le notificará que debe verificar su correo y no iniciará la sesión.
- Si las credenciales son correctas y la cuenta está verificada, el sistema iniciará la sesión, permitiéndoles acceder a sus instrumentos.

### HU04 · Cerrar sesión

**Usuario:** Investigador

Como investigador quiero cerrar mi sesión para proteger mi cuenta cuando termine de usar la plataforma.

**Referencias:** CU-02, RF-03

**Datos de Ingreso:** ninguno

**Validación:**

- Si el Investigador ha iniciado sesión y selecciona cerrar sesión, el sistema finalizará la sesión y mostrará la pantalla de inicio de sesión.
- Una vez cerrada la sesión, el sistema no permitirá acceder a las funciones de investigador sin iniciar sesión de nuevo.

### HU05 · Recuperar contraseña

**Usuario:** Investigador

Como investigador que olvidó su contraseña de acceso, quiero recuperarla a través de un enlace enviado a mi correo electrónico registrado, lo que me permitirá acceder nuevamente a mi cuenta. Para lograrlo, proporcionaré mi correo electrónico y, a través del enlace recibido, una nueva contraseña que cumpla con el formato requerido.

**Referencias:** CU-03, RF-04, RN-03

**Datos de Ingreso:** correo electrónico, nueva contraseña y su confirmación.

**Validación:**

- Si el Investigador no ingresa el correo, el sistema le notificará que el campo es obligatorio y no enviará el enlace.
- Si el Investigador ingresa un correo con formato inválido, el sistema le notificará que el correo no es válido y no enviará el enlace.
- Si ingresa un correo válido, el sistema le notificará que, si pertenece a una cuenta verificada, recibirá un enlace de recuperación, sin indicar si el correo existe.
- Si el enlace es válido, es decir, tiene menos de 1 hora y no se ha utilizado, y la nueva contraseña cumple el formato y coincide con su confirmación, el sistema actualizará la contraseña, invalidará el enlace y le notificará que ya puede iniciar sesión.
- Si la contraseña no cumple el formato o no coincide con su confirmación, el sistema le notificará el error y no actualizará la contraseña ni invalidará el enlace.
- Si el enlace venció o ya fue utilizado, el sistema le notificará que no es válido y le permitirá solicitar uno nuevo.

### HU06 · Cambiar contraseña

**Usuario:** Investigador

Como investigador quiero cambiar la contraseña de acceso a mi cuenta. Para lograrlo, proporcionaré mi contraseña actual, la nueva contraseña con el formato requerido y su confirmación.

**Referencias:** CU-04, RF-05

**Datos de Ingreso:** contraseña actual, nueva contraseña y su confirmación.

**Validación:**

- Si el investigador no ingresa todos los datos, el sistema le notificará que todos los campos son obligatorios y no cambiará la contraseña.
- Si la contraseña actual no es correcta, el sistema le notificará y no cambiará la contraseña.
- Si la nueva contraseña no cumple el formato requerido, se le notificará y no cambiará la contraseña.
- Si la confirmación de contraseña no coincide con la nueva contraseña, el sistema se lo notificará y no cambiará la contraseña.
- Si ingresa todos los datos correctamente, el sistema actualizará la contraseña y le notificará que el cambio se realizó.

### HU07 · Editar perfil

**Usuario:** Investigador

Como investigador quiero editar mi nombre e institución para mantener actualizada la información de mi perfil.

**Referencias:** CU-04, RF-06, RN-01.

**Datos de Ingreso:** nombre y/o institución.

**Validación:**

- Si el investigador no realiza ningún cambio al nombre o institución, el sistema no actualizará ningún dato.
- El sistema no permitirá modificar el correo electrónico.
- Si el investigador ingresa un nombre y/o institución distintos a los actuales, el sistema actualizará perfil y le notificará que los cambios han sido guardados.

## 3.10.2.- Instrumentos

### HU08 · Consultar mis instrumentos

**Usuario:** Investigador

Como investigador quiero consultar mis instrumentos con su estado, para dar seguimiento a mi trabajo y acceder a cada uno de ellos

**Referencias:** CU-05, RF-16, RN-04.

**Datos de Ingreso:** ninguno.

**Validación:**

- Si el investigador tiene instrumentos propios, el sistema se los mostrará con su título y su estado.
- Si el investigador tiene instrumentos en los que fue designado revisor, el sistema los mostrará con su título y el investigador al que pertenece.
- Si el investigador no tiene instrumentos propios, el sistema le notificará y le ofrecerá crear uno.
- El sistema no mostrará instrumentos de otros investigadores en los que el investigador no participe.

### HU09 · Crear instrumento

**Usuario:** Investigador

Como investigador quiero crear un instrumento para comenzar a diseñarlo. Para hacerlo, proporcionaré el título y, de manera opcional, una descripción.

**Referencias:** CU-06, RF-07, RN-04

**Datos de Ingreso:** título y descripción (opcional).

**Validación:**

- Si el investigador no ingresa el título, el sistema le indicará que es obligatorio y no creará el instrumento.
- Si ingresa un título válido, el sistema creará el instrumento en estado de Borrador, asignará al investigador como dueño y habilitará la opción de agregar preguntas.

### HU10 · Diseñar pregunta de opción múltiple.

**Usuario:** Investigador dueño de instrumento

Como investigador dueño de un instrumento quiero agregar preguntas de opción múltiple para que los participantes elijan una respuesta entre opciones definid. Para lograrlo, proporcionaré el enunciado, si es obligatoria y las opciones, cada una con su texto y su valor numérico

**Referencias:** CU-07, RF-09, RN-05, RN-06

**Datos de Ingreso:** enunciado, indicación de pregunta obligatoria u opcional y, por cada opción, su texto y valor numérico.

**Validación:**

- El sistema solo permitirá agregar preguntas de opción múltiple si el instrumento se encuentra en estado “Borrador”.
- Si el dueño no ingresa el enunciado, el sistema le indicará que el enunciado es obligatorio y no guardará la pregunta.
- Si una opción no tiene texto, el sistema le notificará el error y no guardará la pregunta.
- El sistema solo permitirá ingresar números enteros como valores de una opción, en caso contrario, se notificará el error y no se guardará la pregunta.
- Si dos opciones dentro de la misma pregunta tienen el mismo valor, el sistema notificará que los valores deben ser distintos y no guardará la pregunta.
- El sistema permitirá guardar la pregunta con menos de dos opciones siempre que el instrumento se mantenga en estado de “Borrador”, pero no permitirá enviar el instrumento a revisión hasta que tenga al menos dos.

### HU11 · Diseñar pregunta por rangos

**Usuario:** Investigador dueño de instrumento

Como investigador dueño de un instrumento quiero agregar preguntas por rangos para que los participantes elijan un intervalo en el que se ubica su respuesta, por ejemplo, su edad. Para lograrlo, proporcionaré el enunciado, si es obligatoria y los rangos, cada uno con su etiqueta y límites.

**Referencias:** CU-07, RF-10, RF-13, RN-05, RN-06

**Datos de Ingreso:** enunciado, indicación de pregunta obligatoria u opcional y, por cada rango: su etiqueta, su límite inferior y límite superior. Uno de los límites puede quedar vacío, lo que indica un extremo abierto.

**Validación:**

- El sistema solo permitirá agregar preguntas por rangos si el instrumento se encuentra en estado “Borrador”.
- Si el dueño no ingresa el enunciado, el sistema le indicará que el enunciado es obligatorio y no guardará la pregunta.
- El sistema solo permitirá ingresar números enteros como valores de límites, en caso contrario, se notificará el error y no se guardará la pregunta.
- Si el límite superior es mayor que el superior, el sistema indicará al usuario y no guardará la pregunta.
- Si dos rangos se traslapan, es decir, comparten algún valor, el sistema notificará al usuario y no guardará la pregunta.
- Si entre dos o más rangos existen huecos, el sistema notificará al usuario, pero si permitirá guardar la pregunta
- El sistema permitirá guardar la pregunta con menos de 2 rangos solo en estado “Borrador”. No podrá pasar a revisión si no se especifican al menos 2 rangos.

### HU12 · Diseñar pregunta abierta

**Usuario:** Investigador dueño de instrumento

Como investigador dueño de un instrumento quiero agregar preguntas abiertas para que los participantes respondan con texto libre. Para lograrlo, proporcionaré el enunciado y si es obligatoria.

**Referencias:** CU-07, RF-11, RN-05, RN-29

**Datos de Ingreso:** enunciado, indicación de pregunta obligatoria u opcional.

**Validación:**

- El sistema solo permitirá agregar preguntas abiertas si el instrumento se encuentra en estado “Borrador”.
- Si el dueño no ingresa el enunciado, el sistema le indicará que el enunciado es obligatorio y no guardará la pregunta.
- El sistema informará que la respuesta del participante no podrá exceder los 250 caracteres.

### HU13 · Administrar preguntas

**Usuario:** Investigador dueño de instrumento

Como investigador dueño de un instrumento quiero editar, reordenar, duplicar y eliminar las preguntas de mi instrumento, eso incluye marcarlas como obligatorias u opcionales.

**Referencias:** CU-07, RF-12, RF-14, RN-05

**Datos de Ingreso:** pregunta a modificar, y según la acción: los nuevos datos de la pregunta, su nueva posición, o la indicación de pregunta obligatoria u opcional.

**Validación:**

- El sistema solo permitirá cualquiera de estas acciones cuando el instrumento se encuentre en “Borrador”.
- Si el usuario edita una pregunta, el sistema aplicará las mismas validaciones que al crearla, según aplique, y no guardará la pregunta si alguna falla.
- Si el usuario reordena una pregunta, el sistema actualizará automáticamente el orden de todas las preguntas.
- Si el usuario duplica una pregunta, el sistema agregará una nueva pregunta justo después de la duplicada, con las mismas opciones, rangos y descripción.
- Si el usuario elimina una pregunta, el sistema la quitará del instrumento junto con sus opciones o rangos, y actualizará el orden de las preguntas restantes.
- Si el usuario establece una pregunta como obligatoria u opcional, el sistema guardará el cambio.
- El usuario deberá presionar el botón “Confirmar cambios” para actualizar todos los cambios realizados.

### HU14 · Descartar instrumento

**Usuario:** Investigador dueño de instrumento

Como investigador dueño de un instrumento quiero descartar un instrumento, es decir, eliminar un instrumento que ya no necesito.

**Referencias:** CU-08, RF-08, RN-08

**Datos de Ingreso:** Ninguno

**Validación:**

- El sistema solo permitirá descartar instrumentos que no se encuentren en estado de publicado.
- El sistema solicitará al dueño confirmar la acción, notificándole que es una acción irreversible.
- Si el dueño cancela la confirmación, el sistema no realizará ninguna modificación.
- Si el dueño confirma, el sistema eliminará el instrumento y su contenido, sin posibilidad de poder recuperarlo.

### HU15 · Copiar un Instrumento

**Usuario:** Investigador dueño de instrumento

Como investigador dueño de un instrumento quiero crear un nuevo instrumento a partir de él para realizar cambios o ajustes.

**Referencias:** CU-09, RF-17, RN-04

**Datos de Ingreso:** Selección del instrumento a copiar.

**Validación:**

- El sistema creará un nuevo instrumento en estado “Borrador” con el mismo título, descripción y preguntas del instrumento seleccionado, y lo habilitará para su edición.
- El instrumento original no se modificará.

## 3.10.3.- Revisión

### HU16 · Designar y retirar revisores

**Usuario:** Investigador dueño de instrumento

Como dueño de un instrumento quiero designar y retirar revisores para conformar el grupo de investigadores que evaluará mi instrumento. Para lograrlo, indicaré el correo electrónico de cada investigador a designar y seleccionaré a los revisores a retirar.

**Referencias:** CU-10, RF-18, RF-19, RF20, RN-10, RN-13

**Datos de Ingreso:** Para designar, el correo electrónico del investigador. Para retirar, el revisor seleccionado.

**Validación:**

- Si el instrumento está Aprobado o Publicado, el sistema no permitirá designar ni retirar revisores.
- Si el correo no pertenece a un investigador con cuenta verificada, el sistema le notificará que no existe un investigador verificado con ese correo y no lo designará
- Si el correo es el del propio Dueño, el sistema le notificará que el dueño no puede revisar su propio instrumento.
- Si el investigador ya fue designado, el sistema le notificará que ya es revisor y no lo duplicará.
- Si la designación es correcta, el sistema agregará al revisor y registrará el alta con su fecha en el historial, notificando por correo al revisor.
- El sistema no permitirá retirar a un revisor que ya emitió una decisión o un comentario, ni a uno cuyo retiro deje al instrumento con menos de tres revisores o haga que las aprobaciones alcancen el mínimo requerido, y le notificará el motivo.
- Si el retiro es correcto, el sistema quitará al revisor, registrará la baja con su fecha en el historial y el revisor dejará de tener acceso al instrumento.

### HU17 · Enviar a revisión.

**Usuario:** Investigador dueño de instrumento

Como dueño de un instrumento quiero enviarlo a revisión para que los revisores designados lo evalúen. Para lograrlo, definiré el plazo límite de la revisión.

**Referencias:** CU-11, RF-21, RF-26, RN-06, RN-10

**Datos de Ingreso:** Plazo límite de la revisión. Por defecto: 7 días a partir del envío.

**Validación:**

- Si el instrumento no está en estado Borrador, el sistema no permitirá enviarlo.
- Si el instrumento no tiene título o no tiene al menos una pregunta, el sistema le notificará lo que falta y no lo enviará.
- Si hay preguntas de opción múltiple con menos de dos opciones, o preguntas por rangos con menos de dos rangos o con rangos traslapados, el sistema le notificará cuáles son y no lo enviará
- Si el instrumento tiene menos de tres revisores designados, el sistema le notificará que se requieren al menos tres y no lo enviará.
- Si el plazo límite no es posterior al momento del envío, el sistema le notificará el error y no lo enviará.
- Si todo es correcto, el sistema cambiará el instrumento al estado En revisión, abrirá una nueva ronda con el plazo indicado, notificará por correo a los revisores y el instrumento dejará de poder editarse.

### HU18 · Cancelar revisión.

**Usuario:** Investigador dueño de instrumento

Como dueño de un instrumento en revisión quiero cancelar la revisión para corregir mi instrumento antes de que concluya el plazo límite establecido.

**Referencias:** CU-12, RF-22, RN-20

**Datos de Ingreso:** Ninguno.

**Validación:**

- Si el instrumento no está En revisión, el sistema no permitirá cancelar la revisión.
- Si el Dueño cancela la revisión, el sistema devolverá el instrumento al estado “Borrador” y cerrará la ronda como cancelada.
- El sistema conservará las decisiones y los comentarios de la ronda cancelada como historial.
- Una vez en Borrador, el Dueño podrá editar el instrumento y enviarlo de nuevo a revisión, lo que abrirá una nueva ronda.

### HU19 · Devolver a Borrador.

**Usuario:** Investigador dueño de instrumento

Como dueño de un instrumento “Aprobado” quiero devolverlo a “Borrador” para modificarlo antes de publicarlo.

**Referencias:** CU-13, RF-15, RN-21

**Datos de Ingreso:** Ninguno.

**Validación:**

- Si el instrumento no está Aprobado, el sistema no ofrecerá esta opción.
- Si el Dueño lo devuelve a Borrador, el sistema cambiará el instrumento a ese estado y permitirá su edición.
- Para publicarlo después de modificarlo, el instrumento deberá enviarse de nuevo a revisión.

### HU20 · Consultar instrumento en revisión

**Usuario:** Investigador dueño o revisor de instrumento

Como dueño o revisor de un instrumento en revisión quiero consultarlo para evaluarlo (en el caso del revisor), o para dar seguimiento a la revisión, (en el caso del dueño).

**Referencias:** CU-14, RF-20, RF-23

**Datos de Ingreso:** Instrumento que se desea consultar.

**Validación:**

- Si el instrumento está “En revisión” y el Investigador es su dueño o un revisor designado, el sistema mostrará el instrumento en modo de solo lectura, junto con los comentarios de la ronda y el historial de altas y bajas de revisores.
- Si el Investigador es revisor, el sistema mostrará también su propia decisión si ya la emitió, y el plazo límite de la ronda.
- Si el Investigador no es dueño ni revisor designado del instrumento, el sistema no permitirá el acceso.
- Si el revisor fue retirado de la ronda, el sistema dejará de mostrarle el instrumento.

### HU21 · Comentar instrumento

**Usuario:** Investigador revisor de instrumento

Como revisor de un instrumento quiero agregar comentarios al instrumento o a una de sus preguntas para realizar observaciones al dueño. Para lograrlo, escribiré el comentario y seleccionaré la pregunta a la que se refiere si es que aplica.

**Referencias:** CU-15, RF-24, RN-14

**Datos de Ingreso:** Texto del comentario y, opcionalmente, la pregunta a la que se refiere.

**Validación:**

- Si el instrumento no está “En revisión” o el Investigador no es revisor designado de la ronda, el sistema no permitirá comentar.
- Si el Revisor no escribe el comentario, el sistema le notificará que el texto es obligatorio y no lo guardará.
- Al finalizar el comentario, el sistema lo guardará con su autor, fecha y ronda. Si seleccionó una pregunta, quedará asociado a ella.
- Los comentarios se conservarán como historial de la ronda y podrán consultarse.

### HU22 · Emitir decisión

**Usuario:** Investigador revisor de instrumento

Como revisor de un instrumento quiero aprobarlo o rechazarlo para indicar si está listo para publicarse. Para lograrlo, seleccionaré mi decisión.

**Referencias:** CU-16, RF-25, RN-15, RN-16, RN-17, RN-18, RN-19

**Datos de Ingreso:** Decisión (Aprobar o Rechazar)

**Validación:**

- Si el instrumento no está “En revisión” o el Investigador no es revisor designado de la ronda, el sistema no permitirá emitir la decisión.
- Si el Revisor ya cambió su decisión una vez en la ronda, el sistema no permitirá otro cambio.
- Al emitir la decisión, el sistema la guardará con su fecha.
- Si con la decisión las aprobaciones alcanzan el mínimo requerido, es decir, el 75 % de los revisores designados, el sistema cambiará el instrumento a “Aprobado” y cerrará la ronda como aprobada, sin esperar a los demás revisores ni al cumplimiento del plazo.
- Si con la decisión el mínimo ya no puede alcanzarse, aunque todos los revisores pendientes aprobaran, el sistema devolverá el instrumento a “Borrador” y cerrará la ronda como rechazada.
- Al vencer el plazo, todo revisor que no decidió no contará como aprobación ni como rechazo. Si no se alcanzó el mínimo, el sistema devolverá el instrumento a “Borrador”.

## 3.10.4.- Publicación y recolección

### HU23 · Publicar instrumento

**Usuario:** Investigador dueño de un instrumento

Como dueño de un instrumento aprobado quiero publicarlo para comenzar a recolectar respuestas. Para lograrlo, definiré la fecha límite de la recolección.

**Referencias:** CU-17, RF-27, RF-30, RN-22, RN-26

**Datos de Ingreso:** Fecha límite de la recolección

**Validación:**

- Si el instrumento no está “Aprobado”, el sistema no permitirá publicarlo.
- i el Dueño no ingresa la fecha límite, el sistema le notificará que es obligatoria y no publicará el instrumento.
- Si la fecha límite no es posterior al momento de la publicación o excede 30 días, el sistema le notificará el error y no publicará el instrumento.
- Al publicar el instrumento, el sistema generará una versión inmutable con su identificador y fecha de publicación, y la entregará al servicio de respuestas.
- El servicio de respuestas deberá confirmar la recepción de la versión y el sistema cambiará el instrumento a “Publicado”, habilitando la recolección y mostrará el enlace y el código QR para compartirlo.
- Si el servicio de respuestas no confirma la recepción, el sistema le notificará que no pudo completar la publicación, el instrumento permanecerá Aprobado y el Dueño podrá intentarlo de nuevo.
- Una vez publicado, el instrumento ya no podrá modificarse, pero podrá crearse uno nuevo a partir de él.

### HU24 · Detener recolección

**Usuario:** Investigador dueño de un instrumento

Como dueño de un instrumento publicado quiero detener la recolección de respuestas para dejar de recibirlas de manera temporal.

**Referencias:** CU-18, RF-28, RF-23, RN-27, RN-31

**Datos de Ingreso:** Ninguno.

**Validación:**

- Si la recolección no está “Activa”, el sistema no permitirá detenerla.
- Si el Dueño la detiene, el sistema cambiará la recolección a “Detenida” y dejará de aceptar respuestas desde ese momento. Notificará al participante que intente realizar una nueva respuesta.
- El Dueño podrá reactivar la recolección dentro de las 120 horas siguientes. Pasado ese plazo, la recolección se cerrará de forma definitiva.
- Las respuestas ya recibidas se conservarán y el Dueño podrá consultarlas y exportarlas.

### HU25 · Reactivar recolección

**Usuario:** Investigador dueño de un instrumento

Como dueño de un instrumento publicado quiero reactivar una recolección detenida para volver a recibir respuestas.

**Referencias:** CU-19, RF-29, RN-24, RN-25

**Datos de Ingreso:** Ninguno.

**Validación:**

- Si la recolección no está “Detenida”, el sistema no permitirá reactivarla.
- Si han pasado más de 120 horas desde que se detuvo, el sistema le notificará que el plazo venció y que la recolección está cerrada de forma definitiva.
- Si la fecha límite llegó mientras la recolección estaba detenida, el sistema le notificará que la recolección está cerrada y no la reactivará.
- Si la reactivación se hace dentro de las 120 horas y antes de la fecha límite, el sistema cambiará la recolección a Activa y volverá a aceptar respuestas con el mismo enlace.

### HU26 · Modificar fecha límite

**Usuario:** Investigador dueño de un instrumento

Como dueño de un instrumento publicado quiero modificar la fecha límite de la recolección para ajustarla a mis necesidades mientras la recolección está activa.

**Referencias:** CU-20, RF-30, RN-26

**Datos de Ingreso:** Nueva fecha límite.

**Validación:**

- Si la recolección no está “Activa”, el sistema no permitirá modificar la fecha límite.
- Si el Dueño no ingresa la fecha, el sistema le notificará que es obligatoria y no hará el cambio.
- Si la nueva fecha no es posterior al momento actual, o excede 30 días a partir de la publicación, el sistema le notificará el error y no hará el cambio.
- Si la nueva fecha es válida, el sistema la actualizará.
- Al llegar la fecha límite, el sistema cerrará la recolección de forma definitiva y ya no podrá reactivarse.

## 3.10.5.- Participación y respuestas

### HU27 · Acceder al instrumento

**Usuario:** Participante

Como participante quiero acceder a un instrumento mediante el enlace o el código QR que me compartieron para poder responderlo sin crear una cuenta.

**Referencias:** CU-21, RF-31, RF-32, RN-27

**Datos de Ingreso:** Enlace o código QR del instrumento.

**Validación:**

- Si el enlace no corresponde a un instrumento publicado, el sistema le notificará que el instrumento no existe.
- Si la recolección está “Detenida” o “Cerrada”, el sistema le notificará que el instrumento ya no recibe respuestas y no le mostrará las preguntas.
- Si la recolección está “Activa”, el sistema mostrará el título, la descripción y las preguntas del instrumento, sin solicitarle iniciar sesión.
- El sistema solicitará la verificación antibot antes de permitirle enviar sus respuestas.

### HU28 · Responder y enviar respuestas

**Usuario:** Participante

Como participante quiero responder las preguntas del instrumento y enviar mis respuestas para contribuir a la recolección de datos. Para lograrlo, elegiré una opción, un rango, o escribiré mi respuesta, según el tipo de cada pregunta.

**Referencias:** CU-22, RF-33, RF-34, RF-35, RN-27, RN-28, RN-29, RN-30

**Datos de Ingreso:** Respuesta a cada pregunta del instrumento.

**Validación:**

- Si el Participante no supera la verificación antibot, el sistema no le mostrará las preguntas y se lo notificará.
- Si no responde alguna pregunta obligatoria, el sistema le notificará cuáles faltan y no enviará sus respuestas.
- Si una respuesta no corresponde a su tipo de pregunta, es decir, una opción o un rango que no existe en la pregunta, el sistema le notificará el error y no enviará sus respuestas.
- Si una respuesta abierta excede 250 caracteres, el sistema se lo notificará, tanto al escribirla como al enviarla, y no enviará sus respuestas.
- Si al enviar, la recolección ya fue detenida o cerrada, el sistema rechazará las respuestas y le notificará que el instrumento ya no recibe respuestas.
- Si los datos son correctos y la recolección está “Activa”, el sistema guardará las respuestas con su fecha y la versión exacta del instrumento, y le mostrará una confirmación de que fueron enviadas.
- El sistema no comprobará si el Participante ya había respondido antes, y las respuestas guardadas no podrán modificarse.

### HU29 · Consultar respuestas

**Usuario:** Investigador dueño de instrumento

Como dueño de un instrumento publicado quiero consultar las respuestas recibidas para conocer los resultados de la recolección.

**Referencias:** CU-23, RF-36, RN-31

**Datos de Ingreso:** Instrumento a consultar.

**Validación:**

- Si el Investigador es el dueño del instrumento, el sistema mostrará el total de respuestas recibidas y cada una con su fecha de envío.
- Si el instrumento aún no tiene respuestas, el sistema le notificará que todavía no se han recibido.
- El sistema permitirá consultar las respuestas, aunque la recolección esté “Detenida” o “Cerrada”.
- Si el Investigador no es el dueño del instrumento, el sistema no permitirá el acceso a las respuestas.

### HU30 · Exportar respuestas en CSV

**Usuario:** Investigador dueño de un instrumento

Como dueño de un instrumento publicado quiero exportar las respuestas recibidas en un archivo CSV para analizarlas con herramientas externas.

**Referencias:** CU-24, RF-37, RN-31

**Datos de Ingreso:** Instrumento a exportar.

**Validación:**

- Si el Investigador no es el dueño del instrumento, el sistema no permitirá la exportación.
- Si el instrumento no tiene respuestas, el sistema le notificará que no hay respuestas para exportar y no generará el archivo.
- Si tiene respuestas, el sistema generará un archivo CSV con una fila por respuesta y una columna por pregunta, que contendrá el valor de la opción elegida, la etiqueta del rango elegido o el texto escrito, además de la fecha de envío.
- El sistema permitirá la exportación, aunque la recolección esté “Detenida” o “Cerrada”.

### HU31 · Exportar instrumento en DDI

**Usuario:** Investigador dueño de un instrumento

Como dueño de un instrumento publicado quiero exportar su documentación en formato DDI para compartirla y documentarla de manera estandarizada.

**Referencias:** CU-25, RF-38

**Datos de Ingreso:** Instrumento a exportar.

**Validación:**

- Si el Investigador no es el dueño del instrumento, el sistema no permitirá la exportación.
- Si el instrumento no está Publicado, el sistema no permitirá exportarlo.
- Si el instrumento está Publicado, el sistema generará y descargará un archivo en formato XML bajo el estándar DDI con su documentación.
