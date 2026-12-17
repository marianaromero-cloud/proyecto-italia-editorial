# Reporte de adecuaciones del sitio Italia

**Comparación:** proyecto original `proyecto-italia` y nueva versión `proyecto-italia-editorial`.

**Fecha:** 5 de noviembre de 2026.

## Objetivo

Actualizar la presentación del sitio sobre Italia para ofrecer una experiencia más visual, dinámica y adaptable a distintos dispositivos, manteniendo su temática, su identidad cromática y su estructura principal.

## Elementos conservados

- Las cuatro páginas: Historia, Ciudades, Gastronomía y Cultura.
- El desarrollo mediante HTML, CSS y JavaScript, sin incorporar un framework ni un backend.
- La base de contenidos informativos y los títulos principales de las cuatro páginas.
- El color crema del sitio original y los acentos verde, blanco y rojo de la identidad italiana.
- Las familias tipográficas Bodoni Moda y Montserrat.
- Bootstrap y jsVectorMap, que ya estaban presentes en el original.
- El proyecto original, conservado en una carpeta independiente.

## Adecuaciones generales

| Aspecto | Versión original | Nueva versión |
|---|---|---|
| Composición | Encabezados con una disposición similar entre páginas. | Composiciones diferenciadas para cada temática, con mayor jerarquía de títulos e imágenes. |
| Imágenes | Recursos fotográficos del sitio inicial. | Fotografías renovadas, variantes WebP e ilustraciones complementarias; algunos recursos fueron generados con IA. |
| Navegación móvil | Menú desplegable con el estilo inicial. | Botón sin borde, con tres líneas en los colores de Italia y adaptación del menú a pantallas pequeñas. |
| Movimiento | Animaciones iniciales del proyecto. | Efectos vinculados al scroll, profundidad, transiciones y dibujos progresivos. |
| Información destacada | Bloques de tres datos con iconografía inicial. | Se mantienen los datos y se incorporan iconos SVG específicos para cada tema. |
| Recursos externos | Bootstrap y el mapa se cargaban desde CDN. | Bibliotecas, fuentes e imágenes utilizadas disponibles localmente. |
| Accesibilidad | Estructura y controles del sitio inicial. | Controles con etiquetas accesibles, navegación por teclado en componentes interactivos y alternativas de movimiento reducido. |

## Adecuaciones por página

### Historia

Se conservan el título principal, la introducción, la línea histórica y los datos clave. Se reemplaza la presentación inicial por una escena del Coliseo y la antigua Roma con acercamiento al desplazarse, título dentro de la imagen y capas que aportan profundidad. La escena es una recreación ilustrativa, no una fotografía histórica.

Se agrega un Coliseo dibujado con trazos animados y pequeños elementos en movimiento. También se incorporan efectos en las fotografías y un fondo reactivo al mouse en una sección complementaria.

### Ciudades

Se mantiene el mapa interactivo de Italia y la información de ciudades. Se reorganizan los controles para distinguir zonas y ciudades, con botones más visibles. La selección se acompaña de una galería fotográfica con miniaturas que se desplazan para mantener visible la imagen activa.

Se incorporan una transición líquida entre Venecia de día y de noche, controles con iconos de sol y luna, y postales con inclinación y profundidad.

### Gastronomía

Se conserva la temática gastronómica, los platos destacados y los contenidos sobre ingredientes y tradiciones. Se retira el mapa de esta página para concentrar la experiencia en los platos.

Las tarjetas se transforman en una presentación de platos recortados sin fondo, con tamaños visuales equivalentes y animaciones independientes para imagen y texto. Se añaden ingredientes y preparación como recetas, sustituyendo las etiquetas regionales de esas tarjetas. En móvil se puede cambiar de plato mediante un gesto lateral. Los subrayados dibujados a mano destacan partes de las recetas.

### Cultura

Se mantienen los contenidos principales sobre identidad, tradiciones, costumbres y celebraciones. Se modifica el encabezado y se agrega un recorrido por la construcción de la Torre de Pisa: el scroll incorpora niveles, modifica la inclinación y muestra etapas con sus años y explicaciones. La torre también permite girarla mediante controles.

Se amplía la información histórica de las etapas y se incorpora un paisaje de Toscana que se dibuja al llegar a la sección.

## Bibliotecas utilizadas

| Biblioteca | Aplicación en el sitio |
|---|---|
| Bootstrap | Menú adaptable y base del carrusel gastronómico. |
| jsVectorMap | Mapa interactivo de Italia en Ciudades. |
| Zdog | Representación y construcción de la Torre de Pisa en Cultura. |
| Vivus | Dibujo progresivo del Coliseo y del paisaje de Toscana. |
| Atropos | Profundidad e inclinación de las postales en Ciudades. |
| Three.js | Transición líquida de Venecia y soporte del fondo Vanta. |
| Vanta.js | Fondo reactivo al mouse en Historia. |
| Rough Notation | Subrayados y marcas sobre los textos de las recetas. |

Los demás comportamientos se implementan con CSS y JavaScript propios. Las herramientas auxiliares de preparación y prueba no son necesarias para servir el sitio terminado.

## Alcance de los cambios de contenido

La nueva versión conserva la base informativa del original, pero no es una copia textual íntegra: incorpora recetas, explicaciones ampliadas de Pisa y textos de apoyo para las nuevas experiencias. Las fotografías e ilustraciones se utilizan para acompañar el contenido educativo; su procedencia se documenta en los archivos de recursos y créditos.

## Verificación y consideraciones

La revisión local de las cuatro páginas no detectó errores JavaScript, recursos HTTP fallidos ni enlaces internos rotos en el recorrido comprobado. Tampoco se observó desbordamiento horizontal en anchos de 320, 390, 768 y 1440 píxeles. La comprobación automática de accesibilidad con movimiento reducido no detectó infracciones de las reglas WCAG A/AA evaluadas; esto no constituye una certificación completa.

La construcción de Pisa se verificó adicionalmente en móvil y escritorio, incluyendo el avance hasta los ocho niveles y el retroceso al subir.

Quedan como mejoras de mantenimiento la actualización de pruebas históricas y documentación, la consolidación de CSS y la preparación de una carpeta limpia para publicación. No se midió el rendimiento actual en dispositivos físicos. La comprobación con Semgrep quedó sin ejecutar por un error de certificados del entorno. La revisión local no acredita el funcionamiento de un despliegue externo.

## Resultado

La adecuación conserva el carácter de sitio educativo estático del original y su identidad visual, incorporando una presentación editorial y experiencias interactivas diferentes en cada página.
