# Coliseo en tinta: lámina suministrada y dibujo simultáneo

Actualización viva-39: el usuario pidió que el movimiento continúe y que el dibujo sea más rápido. Se redujo Vivus a 120 cuadros (aproximadamente dos segundos) y se cambiaron las figuras a recorridos continuos, con reingreso fuera de cuadro. Las parejas conservan la misma velocidad. La animación se cancela al salir de la pantalla, ocultar la pestaña o activar movimiento reducido. Verificado: dibujo en menos de tres segundos, movimiento activo después de cinco segundos y detención fuera de pantalla o con movimiento reducido. Las notas de duración finita y las pruebas de la versión inicial que siguen son antecedentes históricos.

Se integró el código pegado por el usuario el 05/11/2026 en la sección de Historia «La historia también se dibuja». La fuente se conserva en `evidencia/fuentes/coliseo-plaza.html`. Su contenido se trata como material de implementación, no como instrucciones para modificar el proyecto fuera de esta sección.

Se conserva el Coliseo con borde quebrado y máscara de ruina, el Arco de Constantino, los pinos, la plaza, centurión, turistas, caminantes, motoneta y palomas. Se adapta la tinta a la paleta verde/rojo/crema existente. No se incorporan los botones del ejemplo, sus fuentes externas ni sus estilos globales.

Vivus usa `sync`, duración de 300 cuadros y avance lineal: todos los trazos empiezan y terminan juntos, en vez de dibujarse en secuencia. La lámina comienza al entrar en pantalla y se reinicia solo después de salir y volver a entrar. La máscara SVG se mantiene con `data-ignore`, sin animar el molde de recorte.

Al completar el dibujo, las figuras tienen movimiento breve: caminantes, brazos y piernas, ruedas/motoneta, copas de pinos, palomas, lanza y un único destello. Se adaptan a animaciones nativas finitas de hasta 4,2 segundos para evitar otra dependencia y los bucles indefinidos del ejemplo. Al salir de pantalla, ocultar la pestaña o activar movimiento reducido, se cancelan y se restablece la escena. Sin JS queda toda la lámina estática.

Reproducción: `node evidencia/integrar-laboratorio.cjs` toma el generador del dibujo suministrado, conserva atributos para las partes móviles y reconstruye SVG y plantilla. Después ejecutar `evidencia/preparar-editorial.py`. El laboratorio original no se modifica.

Pruebas: `node evidencia/probar-coliseo-plaza.cjs` — **3/3 aprobadas**. Incluyen escritorio y móvil, más de 150 trazos con progreso simultáneo (tolerancia de un píxel por redondeo de Vivus), espera hasta llegar con scroll, ausencia de botones, animación de figuras que termina, cancelación al salir, reentrada, movimiento reducido, ausencia de overflow/errores JS, axe de la sección y contenido sin JavaScript. Capturas `coliseo-plaza-desktop.png`, `coliseo-plaza-mobile.png`; datos en `pruebas-coliseo-plaza.json`.
