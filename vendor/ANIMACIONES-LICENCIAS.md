# Recursos locales del laboratorio

Se conservaron las versiones usadas por los ejemplos facilitados. No se instalaron paquetes ni se modificaron dependencias de otros proyectos.

| Recurso | Versión | Uso | Licencia local |
|---|---|---|---|
| Three.js | 0.134.0 | Base WebGL compartida, cargada solo donde se necesita | three-LICENSE.txt |
| Vanta WAVES | 0.5.24 | Fondo de «Seguí explorando Italia» en Historia | vanta-LICENSE.txt |
| Atropos | 2.0.2 | Postales de Ciudades con capas independientes | atropos-LICENSE.txt |
| Rough Notation | 0.5.1 | Resaltados y subrayados de recetas | rough-notation-LICENSE.txt |
| Vivus | 0.4.6 | Dibujo del Coliseo y del paisaje toscano | vivus-LICENSE.txt |
| Zdog | 1.1.3 | Torre de Pisa; recurso ya presente | zdog-LICENSE.txt |

Distribuciones y licencias obtenidas de los paquetes versionados en https://cdn.jsdelivr.net/npm/. Los avisos originales se conservaron en los archivos. Las seis licencias son MIT.

La transición líquida usa un shader propio y la torre usa scroll nativo, sin añadir GSAP, Lenis ni hover-effect. El usuario pidió adaptar las referencias; estas decisiones permiten conservar los controles y evitar dos versiones de Three.js en la misma página. No hay CDN en tiempo de ejecución.
