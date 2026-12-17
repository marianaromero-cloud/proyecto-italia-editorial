## Platos destacados: imágenes recortadas y transición por capas — 2026-11-05

Se mantuvieron textos y crema original. Cuatro recursos WebP con canal alfa real (verificado) reemplazan fondos fotográficos de las tarjetas. El escenario queda fijo; únicamente la imagen rota y se desplaza, y el texto aparece por separado. Selección manual, teclado, gestos Bootstrap y preferencia de movimiento reducido; sin reproducción automática ni dependencias nuevas.

Referencias consultadas en Numia UI: src/catalogo/efectos/references.ts (Timed Cards Opening, Slider Parallax Effect, Parallax Depth Cards), selection-examples.tsx y hook de movimiento reducido. Se adaptó la separación en capas al sitio estático. Las fichas 5 y 20 de imagenes/CATALOGO.md se usaron como referencias visuales estáticas, sin afirmar observar sus animaciones.

Prueba específica: node evidencia/probar-platos-recortados.cjs — APROBADA. Verifica altura fija durante transición, transformación de imagen, selección rápida, teclado, cuatro platos en 320/390/768/1440 px sin overflow, movimiento reducido, axe de la sección y fallback sin JavaScript. Capturas: platos-recortados-desktop.png y platos-recortados-mobile.png.
Respaldo previo: evidencia/platos-antes-animacion. Sitio original sin modificar.
Regresión general: 42/42 APROBADOS. Corregida la doble gestión de los controles por la delegación global de Bootstrap; pruebas de flechas y teclado aprobadas.
