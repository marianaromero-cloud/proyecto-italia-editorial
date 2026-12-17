# Integración del laboratorio · 05/11/2026

Trabajo local en `proyectos/proyecto-italia-editorial`. `laboratorio-italia` y `proyectos/proyecto-italia` no se modificaron. Respaldo de la versión anterior en `evidencia/antes-laboratorio-20261105`.

## Resultado por página

- Historia: título por palabras, Coliseo que se dibuja y fondo de ondas que reacciona al puntero en «Seguí explorando Italia», con botón de pausa.
- Ciudades: foto de Venecia que pasa de día a noche mediante una transición líquida y tres postales con profundidad real entre capas. El mapa y la galería mantienen sus controles.
- Gastronomía: anotaciones a mano sobre ingredientes y técnicas de la receta activa. Se conserva el selector de platos recortados y su escala uniforme.
- Cultura: torre que se construye e inclina al bajar, con cinco capítulos y fechas coherentes con el capítulo activo. Conserva giro manual, teclado y restablecimiento. Paisaje de la Toscana que se dibuja más abajo.

La imagen nocturna es una recreación generada con IA desde `imgs/venecia.webp`, guardada como `imgs/venecia-noche-ia.webp`. Se indica junto a la imagen y en Créditos. Las ilustraciones SVG y las escenas de las postales provienen del laboratorio facilitado.

## Adaptaciones deliberadas

Se aplica la skill numia-creative-ui dentro de la dirección editorial ya aprobada. No se genera otra propuesta completa ni se vuelven a buscar referencias: el usuario pidió construir desde sus demos y conservar el crema. Se mantiene HTML/CSS/JS y Bootstrap. No se añaden formularios, contactos ni servicios ajenos a este sitio cultural.

Las entradas de títulos y la torre usan animación y scroll nativos; no se altera el desplazamiento global con Lenis. El efecto líquido usa un shader propio de Three.js para compartir una única versión con Vanta y evitar hover-effect. La torre adapta la geometría detallada y la construcción por niveles del laboratorio.

Carga diferida por visibilidad. Vanta se destruye fuera de pantalla, al pausar, ocultar la pestaña o activar movimiento reducido. El shader solo dibuja durante la transición o al cambiar tamaño. Las ilustraciones SVG tienen una animación finita. La torre se redibuja por eventos de scroll, giro y tamaño, sin bucle permanente. Movimiento reducido conserva el contenido y elimina el recorrido automático de construcción. Sin JS quedan textos, SVG, postales, fotografía diurna y torre estática.

## Verificación

- `node evidencia/probar-italia-viva.cjs`: 38/38 aprobadas en la primera pasada corregida; incluye las cuatro páginas a 320/390/768/1024/1440 px, axe AA en estado estable, controles, cambios rápidos, movimiento reducido, fallback sin JS y librerías bloqueadas. Ver JSON y capturas `viva-*`.
- `node evidencia/probar-platos-recortados.cjs`: aprobado después de integrar las anotaciones.
- Factory `revisar-diff.cjs`: nueve avisos de baja prioridad por longitud de funciones; sin hallazgos de mayor prioridad. Se conservan los generadores de geometría y ámbitos de componentes; no se divide la arquitectura fuera de este pedido.
- Factory `revisar-dependencias.cjs`: no existe package.json; por ello no audita las bibliotecas vendorizadas. Semgrep no ejecutado por error del almacén de certificados de Windows (`CertOpenSystemStore returned NULL`). No se declara seguridad integral aprobada.

No se midieron FPS/consumo en un teléfono físico ni se publicó el sitio. Las pruebas anteriores de igualdad textual exacta y de la torre manual corresponden a versiones previas: esta entrega tiene pruebas propias para las secciones añadidas y la nueva torre.

## Reproducir

Crítica visual aplicada: se redujo el recorte vertical de las postales para mostrar más paisaje; los capítulos inactivos de la torre conservan contraste completo; el año mostrado ahora coincide con uno de los cinco hitos del capítulo, en vez de interpolar años arbitrarios. En móvil la leyenda visual evita duplicar la lectura del texto original, que sigue expuesto a lectores de pantalla.

1. `node evidencia/integrar-laboratorio.cjs` reconstruye SVG, plantillas y controlador de la torre a partir del laboratorio.
2. Ejecutar `evidencia/preparar-editorial.py` con Python para reconstruir las cuatro páginas.
3. `node evidencia/optimizar-bootstrap.cjs` actualiza la hoja Bootstrap reducida.
4. Servir la carpeta con un servidor HTTP estático y ejecutar las pruebas de esta entrega.
