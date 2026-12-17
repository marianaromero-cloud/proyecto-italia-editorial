# Vista aérea de la Roma antigua · portada-35

El usuario propuso una vista elevada del Coliseo rodeado de la ciudad romana, con un descenso al hacer scroll. Se generó una recreación artística en dos encuadres coordinados, paisaje y vertical, guardados como `roma-antigua-aerea.webp` y `roma-antigua-aerea-movil.webp`, con variantes responsive de 960 y 640 px.

La vista muestra el anfiteatro con el anillo exterior completo, arena y graderíos, rodeado de arquitectura clásica. Se tomaron como referencias generales los elementos del entorno descritos por el Parco archeologico del Colosseo: https://colosseo.it/area/arco-di-costantino-e-meta-sudans/ y https://colosseo.it/mirabilia/tempio-di-venere-e-roma/. La geometría, disposición, figuras y detalles son una interpretación de IA, no una reconstrucción arqueológica comprobada. Esto se indica en la propia portada y en Créditos.

El scroll controla una cámara simulada mediante ampliación y desplazamiento de la vista, orientada hacia la arena. El zoom llega a 65% en escritorio y 48% en móvil, con amortiguación temporal. No es un modelo 3D ni un cambio de ángulo real: es un recorrido cinematográfico sobre una imagen oblicua. Las nubes y el título se mueven en planos separados. El último 10% del recorrido mantiene el acercamiento terminado antes de salir de la escena.

Se conservan título, párrafo, enlace y el fondo crema exterior. El encuadre móvil muestra el Coliseo completo al comienzo. Movimiento reducido elimina la fijación y presenta una composición estática; sin JS siguen disponibles imágenes, textos y enlace. Si falla la imagen generada se recupera la fotografía anterior y se cambia la etiqueta a «Coliseo · Roma».

Verificación: `node evidencia/probar-vista-aerea-coliseo.cjs` — **5/5 aprobadas**. Cuatro tamaños (320×640, 390×844, 768×1000, 1440×1000), selección del recurso vertical, zoom y desplazamiento progresivos, fijación, final estable sin bucle, ausencia de overflow, etiqueta de recreación visible, movimiento reducido, axe del hero, ausencia de errores JS y versión sin JavaScript. Resultados: `pruebas-vista-aerea-coliseo.json`. Capturas: `roma-aerea-*-inicio.jpg` y `roma-aerea-*-descenso.jpg`.

Revisión visual: se confirmó que el primer encuadre incluye entorno y anfiteatro; se preparó una imagen vertical para conservar el monumento en móvil; se orientó el punto de acercamiento hacia la arena, en lugar de la fachada inferior.

Respaldo anterior: `evidencia/antes-vista-aerea-35`. Las versiones previas de portada y sus pruebas se conservan como antecedentes. No se publicó ni se modificaron el proyecto original o el laboratorio. El rendimiento en dispositivos físicos no se midió.
