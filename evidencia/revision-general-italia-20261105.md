# Revisión general del sitio Italia — 2026-11-05

## Arquitectura confirmada

El original y la edición editorial son sitios estáticos con HTML, CSS y JavaScript. La edición mantiene cuatro páginas HTML y bibliotecas locales para mapa, carrusel e ilustraciones. No requiere React, Next.js, npm ni compilación para servir el sitio. Conviene abrirlo con servidor estático para cargar todos los efectos.

Los scripts Python/Node de `evidencia/` son herramientas de preparación y comprobación: no son un backend ni se ejecutan al visitar la web. Reconstruir los HTML sí depende del original y de herramientas del entorno Factory; servir los archivos resultantes no.

## Mejoras recomendadas, por prioridad

1. **Actualizar las pruebas a la versión actual.** Hay pruebas históricas que esperan botones y comportamientos que el usuario pidió quitar o cambiar. Por ejemplo, `probar-coliseo-plaza.cjs` espera que termine el movimiento, mientras la versión actual mantiene personajes animados. Conviene una suite vigente que cubra mapa, miniaturas, recetas, menú móvil y animaciones al entrar/salir de pantalla; conservar las anteriores como evidencia histórica.
2. **Actualizar README.** Enumera `js/torre-pisa.js` aunque Cultura carga `js/torre-relato.js`, y presenta la prueba inicial como referencia principal. Documentar también qué generadores sobrescriben los HTML para evitar perder ediciones manuales.
3. **Preparar una carpeta de entrega limpia.** Separar únicamente los archivos que realmente utiliza el sitio de capturas, generadores, versiones anteriores y fuentes TTF originales. El tamaño en disco de estos materiales no equivale al peso descargado por el visitante. No se borraron archivos durante esta revisión.
4. **Consolidar CSS.** Las iteraciones dejaron reglas anteriores para capas del Coliseo y controles de recetas que ya no se utilizan. Unificar las reglas activas facilitaría futuros cambios y evitaría conflictos de especificidad, conservando el diseño aprobado.
5. **Optimizar el fondo reactivo.** `js/ambiente-italia.js` configura Vanta con `waveSpeed: 0`; aun así, su motor mantiene el ciclo de renderizado mientras la sección está visible. Ya se destruye fuera de pantalla, en pestaña oculta y con movimiento reducido. Un renderizado por interacción podría reducir trabajo en reposo; falta medir el impacto en un móvil real antes de cuantificarlo.

## Verificación actual

- 14 archivos JavaScript completos: sintaxis válida. `mapa-interaccion.js` es un fragmento fuente que el generador integra en `mapa-editorial.js`; no se carga directamente y no corresponde comprobarlo como programa independiente.
- Las cuatro páginas abiertas en Microsoft Edge mediante Playwright, recorriendo la página con movimiento reducido: sin errores JavaScript ni respuestas HTTP de error observadas.
- Anchos 320, 390, 768 y 1440 px: sin desbordamiento horizontal en las cuatro páginas.
- Un H1 por página y sin enlaces internos a identificadores inexistentes.
- Axe, etiquetas WCAG 2 A/AA y 2.1 A/AA, con movimiento reducido: cero infracciones detectadas. No sustituye una evaluación manual completa.
- Revisor Factory: 11 avisos de baja prioridad por funciones largas. El revisor de dependencias no detecta paquetes porque no hay manifiesto npm; esto no demuestra que las bibliotecas vendorizadas estén auditadas.
- Semgrep no ejecutado: error del almacén de certificados de Windows (`CertOpenSystemStore returned NULL`). La revisión de seguridad queda incompleta.

Esta revisión no cambió el código del sitio ni el proyecto original. No incluye medición actual de Lighthouse, consumo en dispositivos físicos ni una regresión funcional completa de todas las interacciones.
