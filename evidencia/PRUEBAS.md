# Verificación · Italia editorial · 05/11/2026

## Revisión de Historia y Cultura por devolución visual

Se reemplazaron las dos portadas rechazadas: Historia presenta un encabezado amplio con el texto de apoyo y una panorámica del Coliseo; Cultura usa una única imagen de la Galería Vittorio Emanuele II y un panel crema superpuesto, que se apila en móvil. Se eliminaron de estas portadas la foto lateral con franja secundaria y el mosaico de tres imágenes. Los textos originales se conservaron. Ciudades, Gastronomía y la Torre de Pisa permanecen en su composición anterior.

`verificar-heroes.cjs`: **8/8 vistas aprobadas**, incluyendo 1440 y 390 px, geometría, ausencia de desbordes y axe. Se inspeccionaron las cuatro capturas nuevas `hero-1-1440.jpg`, `hero-1-390.jpg`, `hero-4-1440.jpg` y `hero-4-390.jpg`. La nueva composición se conserva en el generador y en `css/heroes-refinados.css`.

Regresión posterior: **42/42 casos aprobados**, incluyendo las cuatro páginas, galería y mapa de Ciudades, carrusel de Gastronomía, teclado y conservación de textos.

La primera verificación detectó un problema de offsets del generador al agregar la hoja de estilos antes de reemplazar el hero. Se corrigió el orden de transformación y se regeneraron las páginas antes de repetir las verificaciones. No se volvió a medir Lighthouse en esta revisión.

## Torre de Pisa aportada por el usuario

Se revisó el HTML adjunto antes de ejecutarlo: separa un motor Zdog 1.1.3 incluido en el propio archivo y un dibujo SVG con geometría e interacción. Se inspeccionaron la construcción de la escena y sus eventos; la búsqueda dirigida no encontró llamadas fetch/XMLHttpRequest, eval/Function, cookies, almacenamiento local ni temporizadores recurrentes. Esto es revisión local acotada, no certificación de seguridad.

Se integró en Cultura, entre la introducción y las expresiones culturales, con texto nuevo sobre observar la arquitectura desde distintos ángulos. No se cambiaron los textos anteriores. Se preservó el dibujo; los estilos globales de la demo se sustituyeron por CSS acotado a la nueva sección y la bandera usa tres franjas iguales verde/blanco/rojo.

Se añadió giro con botones, reinicio, teclado y gesto horizontal. La página sigue desplazándose verticalmente al tocar el dibujo en móvil. No hay rotación automática ni bucle de render: se inicializa cerca del viewport y solo se redibuja al interactuar. Se generó un SVG estático desde la misma escena para la versión sin JS o si falta el motor. Zdog permanece local, con su aviso y licencia MIT; no hubo instalación de paquetes ni uso de CDN para la pieza.

`probar-pisa.cjs`: **11/11 casos aprobados**: carga diferida, aparición del modelo, teclado, botones, reinicio, arrastre de mouse, ausencia de redibujado en reposo durante 30 frames, axe, gesto táctil y scroll vertical simulado, móvil con movimiento reducido, sin JS y fallo de Zdog. No se probó en un teléfono físico. Capturas inspeccionadas: `pisa-integrada-1440.jpg` y `pisa-integrada-390.jpg`; resultado en `pruebas-pisa.json`.

Regresión posterior a la integración: **42/42 casos aprobados** en `pruebas-editorial.json`, incluidas las cuatro páginas, mapa y galería de Ciudades, carrusel de Gastronomía, teclado, responsive y conservación del contenido anterior.

La primera corrida detectó que `hidden` no se retiraba del SVG al cambiar su propiedad JavaScript; se corrigió usando `removeAttribute('hidden')` y se repitieron los once casos, todos aprobados. La revisión mecánica actual no informó hallazgos altos; conserva avisos bajos por funciones extensas del dibujo y de los inicializadores. Semgrep sigue **NO PROBADO** por el error de certificados de Windows registrado en `dependencias.json`. No se volvió a ejecutar Lighthouse ni se publicó.

## Cuatro portadas con composiciones distintas

- Historia conserva el hero editorial aprobado, con fotografía lateral y franja secundaria.
- Ciudades usa fotografía de Venecia como fondo a todo el ancho del hero, con una capa oscura para leer los textos y un botón crema.
- Gastronomía centra el título y presenta una panorámica de los tres platos sobre el fondo crema.
- Cultura separa título y presentación y muestra tres fotografías escalonadas con profundidad discreta.

Se conservan los textos y las interacciones posteriores: mapa/galería de Ciudades, carrusel de Gastronomía, crema y tricolor. Las variantes están en `css/heroes.css` y en el generador reproducible, sin dependencias nuevas.

Regresión: **42/42 casos aprobados** sobre las cuatro páginas, mapa, galería, carrusel, teclado, responsive y contenido sin JS. Tras ajustar las capas y el margen de la foto de fondo se ejecutó además `verificar-heroes.cjs`: **8/8 vistas aprobadas** en 1440 y 390 px, con geometría de cada composición y axe WCAG AA. Se inspeccionaron las capturas de los tres heroes nuevos en escritorio y móvil. Las capturas están en `hero-1-1440.jpg` hasta `hero-4-390.jpg`; medidas y resultado final en `verificacion-heroes.json`.

No se volvió a medir Lighthouse ni se ejecutó un análisis de seguridad nuevo. El resultado previo de rendimiento no representa esta revisión de las portadas.

## Alineación superior del mapa y la galería

Se alinearon las columnas por su borde superior, respetando el gutter vertical de Bootstrap. El marco de la fotografía queda exactamente a la misma altura que el contenedor del mapa en 1440, 1200 y 1024 px (diferencia medida: 0 px). En 390 px permanecen apilados y sin desborde. Verificación específica: `verificar-alineacion.cjs`, 4/4 aprobados; captura inspeccionada: `mapa-galeria-alineados-1440.jpg`. Se conserva la inclinación al mover el mouse, con posición neutra al salir. La suite de 42 casos anterior no se repitió por este ajuste de alineación.

## Galería de Ciudades y efecto de profundidad

El lateral del mapa ahora presenta una galería contextual con miniaturas, fotografías anterior/siguiente y contador anunciado. Cada ciudad tiene dos vistas reales; las zonas reúnen imágenes de sus ciudades y Todas permite recorrer el conjunto. Cambiar de zona o ciudad reinicia la galería en su primera imagen sin alterar la selección al recorrer fotografías. No hay avance automático ni créditos debajo de la imagen; los autores y licencias permanecen en la página de créditos.

Se agregó profundidad con una segunda fotografía en un plano posterior, sombras y perspectiva CSS. En escritorio con mouse, el plano principal se inclina suavemente y vuelve a su posición al salir. En pantallas táctiles, móvil y con `prefers-reduced-motion` no se aplica inclinación al plano principal. No se instaló una librería 3D.

**42/42 casos aprobados**, incluyendo selección de miniaturas, vuelta con flechas, teclado, correspondencia de las dos vistas por ciudad, reinicio por contexto, efecto de inclinación, desactivación con movimiento reducido y ausencia de desborde móvil. Se conserva la regresión de las cuatro páginas y del carrusel de Gastronomía. También aprobó la comprobación de créditos fuera del mapa y accesibles desde el pie. Resultado real: `pruebas-editorial.json`. Se inspeccionaron las capturas `galeria-ciudades-1440.jpg` y `galeria-ciudades-390.jpg`.

La primera corrida detectó que el generador insertaba la nueva dependencia antes de normalizar las etiquetas de script; se corrigió su orden de carga y se repitió la suite sobre la versión corregida. No se volvió a ejecutar Lighthouse ni Semgrep en este ajuste; sus limitaciones anteriores siguen vigentes.

## Gastronomía: carrusel de platos en lugar del mapa

Se reemplazaron el mapa de Gastronomía y la grilla de platos por un único carrusel editorial de Risotto, Lasagna, Pizza napolitana y Arancini. Se conservaron los textos sobre platos y zonas; se retiraron únicamente el título genérico Italia y las instrucciones del mapa eliminado. Ciudades conserva su mapa con imágenes contextuales.

Se reutiliza Carousel de Bootstrap 5.3.3, sin dependencias nuevas ni reproducción automática. Hay selección directa, flechas anterior/siguiente, navegación con teclas y contador anunciado. Sin JavaScript los cuatro platos se muestran completos, uno debajo del otro. Se respeta movimiento reducido. Las fotografías y el fondo crema se reutilizan; no se generaron imágenes nuevas.

La distribución reducida de CSS de Bootstrap se regeneró incluyendo los estados de transición del carrusel; el original completo sigue disponible. **39/39 casos aprobados**: navegación de los cuatro platos, vuelta al primero, teclado, configuración sin autoplay, móvil, movimiento reducido y axe, además de la regresión de las cuatro páginas y el mapa de Ciudades. El resultado ejecutado está en `pruebas-editorial.json`. Capturas inspeccionadas: `carrusel-platos-1440.jpg` y `carrusel-platos-390.jpg`.

No se repitió Lighthouse ni se publicó esta actualización. Las limitaciones generales y el estado de Semgrep de las entregas anteriores siguen vigentes.

## Actualización del mapa: zonas e imágenes contextuales

Se retiraron los botones de ciudades. Las ciudades se seleccionan desde sus puntos del mapa con clic, toque, Enter o Espacio. Los botones de zona tienen mayor tamaño, indicador visual y estado activo. La lista lateral repetida se oculta en la versión interactiva y se conserva como contenido estático sin JavaScript.

El lateral presenta una fotografía y el texto de la zona o ciudad elegida. Se reutilizan las imágenes locales de Italia, Milán, Venecia, Florencia y Roma; se incorporaron fotos reales de Nápoles, Palermo y Turín con créditos de origen. Cambiar de zona, seleccionar una ciudad y volver a Todas actualiza imagen, título, descripción, filtro y puntos de forma coherente. Se añadió ajuste de tamaño del mapa al cambiar el ancho de su columna, sin actualizar la librería.

La suite se amplió a **38 casos y los 38 aprobaron** para cubrir la nueva navegación, las fotos de todas las zonas y ciudades, ausencia de opciones duplicadas y cambio de escritorio a móvil. Resultado de la última corrida en `pruebas-editorial.json`. Se inspeccionaron las capturas de escritorio y móvil; el mapa completo se mantiene visible al redimensionar. Capturas: `mapa-fotos-ciudades-1440.jpg`, `mapa-fotos-ciudades-390.jpg`, `mapa-fotos-gastronomia-1440.jpg` y `mapa-fotos-gastronomia-390.jpg`.

La ausencia de la librería deja el mapa estático y los botones de zona con su imagen disponibles. Las limitaciones generales de Factory y Semgrep descritas abajo siguen vigentes. No se volvió a ejecutar Lighthouse: su puntuación anterior no mide esta actualización.

## Corrección posterior del fondo crema

Tras la observación visual del usuario, se reemplazó el crema muy claro #f7f4ed por #eee9dd (el crema secundario del original) como fondo principal, con cabecera coordinada y secundario #e5dfd2. Se versionó la URL del CSS para evitar la caché anterior. `verificar-crema.cjs`: **12/12 comprobaciones aprobadas**, cuatro páginas en 1440 y 390 px, color calculado, cabecera, ausencia de desbordes y contraste axe. Captura revisada: `crema-p1-1440.jpg`. La suite de 36 casos y Lighthouse de abajo corresponden a la entrega previa; no se repitieron por este ajuste de color.

## Resultado funcional

**36/36 casos aprobados** en `pruebas-editorial.json`, ejecutados sobre las cuatro páginas finales con Edge headless y Playwright existente. No se instalaron navegadores ni dependencias.

| Recorrido / comprobación | Resultado |
|---|---|
| Entrar a cada página en 1440, 1024, 768, 390 y 320 px | 20/20: sin desborde, imágenes cargadas, fondo crema exacto y sin tapar el CTA con la fotografía secundaria |
| Accesibilidad WCAG AA y buenas prácticas de axe en cada página | 4/4: sin infracciones detectadas |
| Filtrar Norte, seleccionar lugar, filtrar Islas, activar punto con Enter, reiniciar Todas, clicar punto y región | 2/2: correcto en Ciudades y Gastronomía; se comprueban puntos y rótulos filtrados |
| Activar región con Espacio y repetir secuencia Norte/Centro/Islas/Sur/Todas | 2/2: un filtro activo y cantidad correcta de lugares |
| Abrir menú móvil, Escape, retorno del foco y navegar a Ciudades | Aprobado |
| Movimiento reducido | Aprobado: contenido visible, sin animaciones |
| Comparar títulos, párrafos y enlaces contra el original sin JavaScript | 4/4: textos conservados; menú y mapa estático disponibles |
| Recorrer las páginas sin errores JS ni HTTP | Aprobado |
| Bloquear la librería del mapa | Aprobado: se mantiene la geografía estática y los selectores funcionan |

No hay creación, modificación o borrado de datos; no aplican casos de persistencia, autorización multiempresa, pagos o concurrencia de escrituras.

Se inspeccionaron capturas en escritorio y móvil: portada, cronología, ciudades, mapa y gastronomía. Evidencia completa en `pagina-1-1440.jpg` hasta `pagina-4-390.jpg`, además de las capturas del verificador general.

## Factory

`verificar-landing.cjs` ejecutado sobre la versión final:

- Responsive, axe, textos, contraste, iconos, teclado, movimiento reducido, contenido sin JavaScript y archivos/JS: **aprobados**.
- Lighthouse móvil de la portada: **rendimiento 92, accesibilidad 100, buenas prácticas 100, SEO 100**. Es una medición local de laboratorio, no datos de usuarios reales ni medición de las cuatro páginas.
- El resultado global del verificador es **FALLA** por WhatsApp, formulario y heurísticas de expresividad. Se conserva el JSON original sin alterar.

Excepciones deliberadas: este sitio es cultural e informativo, no un negocio local ni una captación de consultas. No se inventan WhatsApp ni formulario. La dirección A aprobada usa fotografía rectangular y lectura editorial; no se agregan dos recortes transparentes, trazos ornamentales ni se eliminan flechas de los textos originales para satisfacer heurísticas. La detección automática de vida informó 67% de secciones frente al 75% genérico; se conserva ese resultado y no se declara CUMPLE.

`verificar-receta.cjs`: **INCOMPLETA** por búsqueda nueva de referencias y piso de vida. Se reutilizó la propuesta aprobada y se documentó en `referencias/referencias.md`; el criterio mecánico de búsqueda no se satisface con esa reutilización. Dirección, notas y entrada de registro sí están presentes. No se presenta el sitio como receta completa de Factory.

`revisar-diff.cjs`: **0 hallazgos altos**, 3 avisos bajos de función extensa por el inicializador del mapa y su fuente reproducible. La revisión mecánica no equivale a una auditoría de seguridad.

`revisar-dependencias.cjs`: 0 paquetes de gestor en este sitio estático y 0 hallazgos informados. **Semgrep NO PROBADO**, por error del almacén de certificados de Windows (`CertOpenSystemStore returned NULL`). No se alteraron certificados ni configuración global. Las bibliotecas vendorizadas se registran en RECURSOS.md; no se afirma un análisis completo de sus vulnerabilidades.

## Correcciones verificadas

Las primeras corridas detectaron y luego comprobaron resueltos: ruta de una imagen de fondo, jerarquía/contraste del pie, semántica de regiones, labels del mapa, eventos de clic no disponibles en jsVectorMap 1.2.0 y riesgo de solapamiento del CTA. El CSS descargado de Bootstrap se redujo de 232.8 a 21.9 KB conservando el original; la regresión de 36 casos se repitió después de esa optimización.

## Alcance pendiente

- Sin publicación ni despliegue.
- Sin pruebas en dispositivos físicos ni lector de pantalla real.
- La coherencia con el diseño visual aprobado del Parcial 1 no puede certificarse sin ese documento.
- Los enlaces del pie sin destino real heredados permanecen deshabilitados.
- El checkpoint global falló inicialmente por permisos del sandbox. Con la autorización de la sesión se registraron RUNNING y TESTING. El helper rechazó COMPLETED con `Transición no permitida; no se modificó el trabajo`; no se afirma cierre registrado. Las excepciones de Factory y Semgrep no ejecutado se conservaron en el resumen. No se crearon checkpoints dentro del proyecto.
