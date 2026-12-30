# Spike DDI: ítem R07

Experimento desechable (SPEC §9.2). Representa en DDI-Lifecycle 3.3 un ítem con dos versiones (1.0 y 1.1) y la ronda de revisión que motivó el cambio. Los datos son ficticios y vienen de `docs/prototipo-aprende.html`; las fechas y la agencia `mx.ejemplo` son inventadas.

## Ejecutar (Node 24 y Java 17, desde esta carpeta)

    node generar.ts
    java Validar.java ../../docs/referencias/ddi-3.3-xsd/instance.xsd r07.xml

`Validar.java` comprueba el XSD oficial, sin red, y además que cada referencia apunte a un objeto del archivo, porque el XSD no lo revisa. Pasar la validación indica conformidad con DDI, no validez del instrumento.

## Respuestas

| Duda del SPEC | Resultado |
|---|---|
| `DevelopmentImplementation` o `DevelopmentProcess` | `DevelopmentImplementation`. El otro no existe como elemento en 3.3 |
| Elemento de la población | `Universe` (`ddi:conceptualcomponent:3_3`) |
| Contenido de `ResultDetail` | `TypeOfResult`, `Description`, `ResultsDate`, `RequirementsAssessment`; todos opcionales |
| Puntajes por criterio y revisor | Sin campo numérico propio. Aquí van como texto, un `ResultDetail` por criterio |
| Fecha de la versión | Es el atributo `versionDate`, no un elemento `VersionDate`. `isPublished` también es atributo |
| Constructo e indicador | Dos `Concept`; el indicador apunta al constructo con `SubclassOfReference`. El XSD lo acepta, pero es una interpretación nuestra |
| Versión anterior | `BasedOnObject` permite apuntar de 1.1 a 1.0 |

Trazabilidad lograda: R07 1.1 → resultados de la ronda 1 → ronda 1 → R07 1.0.

## Límites y pendientes

- `QuestionItem` no tiene referencia a `Universe`: la población está en el archivo, pero sin ligar al ítem. Falta decidir dónde ligarla al exportar el instrumento completo.
- `DevelopmentObject` admite preguntas, mediciones, instrumentos y constructos de control: una ronda puede apuntar al instrumento completo.
- `ApprovalReview` existe, pero describe la revisión de una organización sobre la actividad; no se usó para los revisores.
- El prototipo no define etiquetas para la escala Likert; se usaron los números 1 a 5.
- La agencia real de DDI está por decidir.
- No se probaron preguntas por rangos ni abiertas, ni el instrumento completo.
