# Italia editorial · 05/11/2026

Actualización vigente: integración de `laboratorio-italia` en las cuatro páginas, documentada en `evidencia/ITALIA-VIVA.md`. El fondo principal aprobado es `#eee9dd`. Ahora hay platos recortados, recetas breves, anotaciones, postales por capas, transición líquida día/noche, dibujos SVG y torre construida con scroll. El único fondo de movimiento continuo tiene pausa y se detiene fuera de pantalla. Las notas siguientes describen la entrega inicial y sus decisiones históricas; el informe de Italia Viva y sus pruebas describen el estado actual.

Versión independiente de `../proyecto-italia`, sin modificar el original. Se conserva HTML/CSS/JS estático y Bootstrap 5.3.3 por la consigna académica. No se instaló software, no se conectaron cuentas ni se publicó.

Dirección aprobada: propuesta A, revista cultural, con el crema original `#f7f4ed`, secundario `#eee9dd`, verde `#0e6b4d` y rojo de acento. Bodoni Moda para titulares y Montserrat para lectura, ahora en WOFF2 locales. La sensación buscada es cultura, claridad y calidez; arquitectura y comida específicas por tema, sin inventar estadísticas o servicios.

Se conservaron los textos de las cuatro páginas, incluidas las descripciones originales de los lugares del mapa. La comparación automática se hace sobre títulos, párrafos y enlaces del contenido, con JavaScript desactivado. Se agregaron solo etiquetas funcionales y accesibles. Los enlaces del pie sin destino real permanecen identificados como deshabilitados; no se inventaron contactos ni redes.

De la propuesta A se toman la cabecera editorial, jerarquía serif, líneas, fotos rectangulares, cronología y enlaces como filas. La imagen secundaria tiene posición en el flujo y no cubre botones. El catálogo de Factory y los originales 29, 33 y 41 se revisaron en la fase previa; aquí se reutiliza la dirección elegida. No se volvió a buscar una dirección nueva.

Movimiento: entrada de títulos, desplazamiento suave de fotografía secundaria, aparición de módulos, progreso de lectura y estados de enlaces y filtros. Sin bucles automáticos. `prefers-reduced-motion` elimina animaciones y mantiene visible el contenido; sin JS se conservan navegación y mapa estático real. No se fuerzan recortes transparentes ni paños apilados: no corresponden a la propuesta editorial elegida.

Mapa: misma jsVectorMap 1.2.0 y misma geografía, ahora locales. Se corrigieron filtros que solo cambiaban texto y eventos de clic que esa versión no implementa. Puntos, rótulos, zonas y botones mantienen estado coherente; los lugares funcionan con teclado y lector de pantalla. Si falla la librería, continúan el mapa estático y los selectores.

Para operar, abrir `index.html` con un servidor estático. No hay instalación ni compilación obligatoria. El CSS de Bootstrap servido es una distribución reducida para las clases presentes (21.9 KB frente a 232.8 KB); se conserva el original completo y el script reproducible. Al agregar componentes/clases Bootstrap, volver a generar ese archivo según README.

Límites: publicación no realizada; falta contrastar con el documento visual del Parcial 1. Las verificaciones y excepciones de Factory quedan en `evidencia/PRUEBAS.md`; no se declara un pase general de seguridad porque Semgrep no pudo ejecutarse.
