# Requerimientos (TT1, texto íntegro)

> Fuente: sección 3.2 del documento entregado de TT1. Texto literal. Actualizado el 30/12/2026; reemplaza a una versión anterior con otra numeración.

Los requerimientos funcionales y no funcionales describen el conjunto de capacidades y funcionalidades con las que debe cumplir el sistema, satisfaciendo las necesidades de los usuarios y los objetivos del proyecto. Esta sección específica cuáles son estas características del proyecto, derivadas del análisis de las secciones previas, considerando los alcances y limitaciones definidos.

Por un lado, los requerimientos funcionales especifican qué debe hacer el sistema: las funciones que ofrece a cada tipo de usuario y las reglas de comportamiento que lo rigen; mientras que, del otro lado, los requerimientos no funcionales definen cómo debe hacerlo, es decir, las cualidades que debe tener para garantizar su funcionamiento, enfocados en el desempeño, seguridad, usabilidad y mantenibilidad, así como definir las restricciones bajo las que opera.

Cada requerimiento se lista con el prefijo RF para los funcionales y RNF para los no funcionales, con el fin de poder hacer referencia a ellos en las secciones que abordan los casos de uso, las historias de usuario y las pruebas.

## 3.2.1.- Requerimientos funcionales

### Cuentas

- **RF-01** Registro: El sistema debe permitir la creación de cuentas para investigadores, haciendo uso de su correo electrónico, su nombre, una contraseña y, opcionalmente, la institución a la que pertenece. No se realiza validación de identidad. Se enviará un correo electrónico de verificación.
- **RF-02** Inicio de sesión: El sistema permitirá a los investigadores acceder a través de su correo electrónico y contraseña registrados en la creación de la cuenta.
- **RF-03** Cierre de sesión: El sistema debe permitir cerrar sesión a los investigadores.
- **RF-04** Recuperación de contraseña: El sistema debe permitir a los investigadores recuperar su contraseña en caso de pérdida u olvido a través del envío de un correo electrónico al correo registrado en la creación de la cuenta.
- **RF-05** Cambio de contraseña: El sistema proveerá a los investigadores de la capacidad de cambiar su contraseña, ingresando la contraseña actual y la nueva contraseña.
- **RF-06** Editar perfil: El sistema debe permitir a los investigadores modificar sus datos, con excepción del correo electrónico registrado.

### Instrumentos

- **RF-07** Crear instrumento: El sistema debe permitir a los investigadores la creación de un instrumento, agregar un título, una descripción e instrucciones iniciales. El instrumento nace en estado de “Borrador” y el creador es su dueño.
- **RF-08** Descartar instrumento: El sistema debe permitir al creador del instrumento descartarlo mientras no haya sido publicado, solicitando la confirmación del investigador dado que es una acción irreversible. Un instrumento publicado no puede descartarse, su recolección puede detenerse (RF-26).
- **RF-09** Pregunta de opción múltiple: El sistema permitirá agregar preguntas de opción múltiple a un instrumento, con la restricción de elegir una sola opción como respuesta.
- **RF-10** Pregunta por rangos: El sistema debe permitir agregar preguntas cuyas opciones son intervalos, definiendo un límite inferior y un límite superior. Un límite podrá dejarse vacío para expresar un extremo abierto (“menos de 18”, “41 o más”).
- **RF-11** Pregunta abierta: El sistema debe permitir agregar preguntas cuya respuesta sea texto libre, con un máximo de 250 caracteres como respuesta.
- **RF-12** Administrar preguntas: El sistema debe permitir al dueño del instrumento editar, reordenar, eliminar y duplicar preguntas. Además, permitirá marcar preguntas como “obligatorias” u “opcionales”.
- **RF-13** Validar rangos: Al guardar una pregunta por rangos, el sistema debe verificar que los rangos ingresados no se traslapen entre ellos e impedir guardarla. Además, mostrará una advertencia si un número no está dentro de ningún rango, sin impedir guardar la pregunta.
- **RF-14** Edición restringida: El sistema debe permitir editar un instrumento únicamente a su dueño y únicamente en estado “Borrador”. En los estados “En revisión”, “Aprobado” y “Publicado” no podrán realizarse modificaciones.
- **RF-15** Aprobado a borrador: El sistema debe permitir regresar un instrumento en estado “Aprobado” al estado “Borrador”, para permitir realizar modificaciones adicionales antes de su publicación. El instrumento tendrá que volver a pasar por el flujo de revisión.
- **RF-16** Mis instrumentos: El sistema deberá proporcionar al usuario investigador un panel desde el que pueda ver todos los instrumentos de los que es dueño, así como aquellos de los que es revisor.
- **RF-17** Nueva versión: El sistema deberá permitir crear un nuevo instrumento a partir de una versión ya publicada, el cual nacerá como borrador, sin eliminar la o las versiones ya publicadas.

### Revisión

- **RF-18** Designar revisores: El sistema deberá permitir al dueño del instrumento designar a otros investigadores como revisores a través de su correo electrónico, tanto en Borrador como durante la revisión, por lo que es necesario que también tengan cuenta. El sistema deberá notificar a los revisores que han sido designados.
- **RF-19** Retirar revisores: El sistema debe permitir al dueño del instrumento retirar a un revisor designado. En Borrador puede hacerlo libremente, durante la revisión, deberán cumplirse ciertas condiciones que se definen en la sección 3.5. El sistema deberá notificar a los revisores el cambio.
- **RF-20** Historial de revisores: El sistema debe registrar cada alta y baja de revisores durante la revisión con la fecha en que sucedió, y mostrarlo a los revisores de la ronda de revisión.
- **RF-21** Enviar a revisión: El sistema debe permitir que el dueño del instrumento lo pase al estado “En revisión”. El sistema deberá notificar a los revisores que un nuevo instrumento espera su revisión.
- **RF-22** Cancelar revisión: El sistema debe permitir al dueño de un instrumento “En revisión” cancelar la revisión y devolverlo a “Borrador”. Las aprobaciones y rechazos emitidos se descartan, pero se mantienen los revisores designados. El sistema deberá advertir al dueño del instrumento las afectaciones de esta acción y solicitar su confirmación.
- **RF-23** Consultar como revisor: El sistema debe permitir a los revisores ver el instrumento en revisión, sin la posibilidad de poder editarlo.
- **RF-24** Comentar: El sistema debe permitir a los revisores añadir comentarios por pregunta y comentarios generales por instrumento. Estos irán acompañados automáticamente con autor y fecha. El dueño deberá ser capaz de leer estos comentarios una vez emitidos.
- **RF-25** Aprobar o rechazar: El sistema debe permitir a cada revisor emitir su aprobación o rechazo. El instrumento pasa a “Aprobado” cuando el porcentaje de aprobaciones, calculado sobre el total de revisores designados, alcanza el mínimo requerido, y regresa a “Borrador” cuando ese mínimo ya no puede alcanzarse. El porcentaje requerido y sus reglas se definen en la sección 3.5.
- **RF-26** Plazo límite de revisión: El sistema debe exigir al dueño definir un plazo límite al enviar un instrumento a revisión. Al vencer el plazo, los revisores que no hayan emitido su juicio no cuentan como aprobación ni rechazo, pero siguen contando dentro del total de revisores designados; si las aprobaciones no alcanzan el mínimo requerido, el instrumento regresa a “Borrador”.

### Publicación

- **RF-27** Publicar: El sistema deberá permitir al dueño del instrumento publicarlo. Al hacerlo, se deberá generar una versión inmutable numerada, su enlace público y el código QR de acceso, que el dueño podrá consultar y descargar.
- **RF-28** Detener la recolección: El sistema debe permitir que el dueño del instrumento detenga la recolección de respuestas de un instrumento publicado, momento en el que el enlace y código QR dejarán de aceptar respuestas.
- **RF-29** Reactivar: El sistema debe permitir que el dueño de un instrumento lo reactive hasta 5 días (120 horas) posteriores a su detención contabilizadas desde el momento en que lo detiene. Transcurrido este tiempo, el cierre e definitivo.
- **RF-30** Vigencia de un instrumento: El sistema debe permitir que el dueño de un instrumento establezca la fecha límite para recolección de respuestas, realizando su cierre definitivo alcanzando esta fecha, y sin posibilidad de reactivarlo.

### Participante

- **RF-31** Acceso sin cuenta: El sistema debe permitir a los participantes acceder a través del enlace o código QR generado asociado al instrumento publicado.
- **RF-32** Verificación antibot: El sistema deberá validar que el participante supere una verificación antibot al acceder a un instrumento, y solo entonces permitirle contestarlo.
- **RF-33** Responder: El sistema deberá mostrar al participante la versión exacta del instrumento publicado, permitiéndole responder de acuerdo con el tipo de cada pregunta.
- **RF-34** Enviar y confirmar: El sistema debe validar las respuestas del usuario, confirmando que todas aquellas marcadas como “obligatorias” hayan sido contestadas. Enviará las respuestas y mostrará una confirmación al participante de que han sido recibidas.

### Respuestas

- **RF-35** Almacenar: El sistema deberá almacenar las respuestas de los instrumentos publicados y con recolección activa, con su fecha y ligadas a la versión a la que corresponden. No existirá una operación que permita editarlas o eliminarlas.
- **RF-36** Consultar: El sistema debe permitir que solo el dueño del instrumento pueda consultar la cantidad de respuestas que lleva el instrumento y consultarlas.
- **RF-37** Exportar respuestas: El sistema debe permitir que el dueño del instrumento descargue las respuestas en formato CSV de un instrumento publicado, sin importar si está activo o no.

### Exportación DDI

- **RF-38** Exportar instrumento: El sistema debe ofrecer la funcionalidad de descargar, en formato XML conforme al estándar DDI, la estructura de un instrumento publicado: preguntas, tipos, opciones o rangos con sus códigos, y versión. Los borradores no se exportan.

## 3.2.2.- Requerimientos no funcionales

### Capacidad y desempeño

- **RNF-01** Capacidad: El sistema debe soportar, como referencia de diseño, 50 investigadores registrados, 500 respuestas por instrumento y 20 participantes respondiendo simultáneamente.
- **RNF-02** Tiempo de respuesta: El sistema debe responder, por lo menos, el 85 % de las solicitudes en menos de 5 segundos.
- **RNF-03** Precisión de plazos: Los eventos programados (vencimiento del plazo de revisión, cierre por vigencia y fin de la ventana de reactivación de cinco días) deben ejecutarse con un retraso máximo de 15 minutos.

### Seguridad

- **RNF-04** Comunicación segura: Toda la comunicación entre la interfaz y los servicios que comprenden el sistema debe realizarse mediante protocolos seguros como HTTPS.
- **RNF-05** Contraseñas: Las contraseñas de los investigadores deben almacenarse únicamente como hash, no en texto plano.
- **RNF-06** Enlaces de un solo uso: Los enlaces de verificación de correo y de recuperación de contraseña deben ser de un solo uso y tener un tiempo de expiración definido (24 horas y 1 hora, respectivamente).
- **RNF-07** Autorización: Un investigador solo debe poder ver los instrumentos de los que es dueño o revisor, y solo el dueño debe poder consultar y exportar sus respuestas.

### Integridad y fiabilidad

- **RNF-08** Inmutabilidad: Ninguna operación del sistema debe poder modificar un instrumento ya publicado ni una respuesta ya enviada.
- **RNF-09** Confirmación confiable: El sistema debe confirmar la recepción de una respuesta al participante únicamente después de haberla almacenado de forma persistente.

### Compatibilidad y usabilidad

- **RNF-10** Instalación: La PWA debe poder instalarse en dispositivos Android 12 o superior mediante el navegador Google Chrome.
- **RNF-11** Navegadores: El módulo del participante debe estar diseñado para funcionar en navegadores modernos de uso común, sin instalación ni registro.
- **RNF-12** Interfaz adaptable: La interfaz debe adaptarse a pantallas de escritorio y de móvil.

### Interoperabilidad

- **RNF-13** XML DDI válido: El archivo XML exportado debe ser válido bajo el esquema oficial del estándar DDI en la versión implementada.
- **RNF-14** CSV legible: El archivo CSV debe usar codificación UTF-8 y abrirse en hojas de cálculo comunes sin perder acentos ni caracteres.

### Mantenibilidad

- **RNF-15** Arquitectura limpia: Las reglas de negocio deben ser independientes de la base de datos, el framework y la interfaz, y poder probarse con pruebas automatizadas sin ellos.
- **RNF-16** Cuentas desacopladas: La gestión de cuentas debe estar desacoplada del resto de las reglas de negocio, de modo que agregar funcionalidades adicionales no obligue a modificarlas.

### Restricciones

- **RNF-17** Costo: Las tecnologías utilizadas, incluidos el servicio de correo y la verificación antibot, deben contar con licencia o plan gratuito.
