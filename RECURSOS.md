# Recursos visuales y bibliotecas

Se preservan los archivos de la copia original; el sitio nuevo sirve sus propias imágenes WebP y fuentes WOFF2 locales.

## Fotos descargadas de Unsplash

| Archivo base | ID de imagen de origen | Uso |
|---|---|---|
| roma | photo-1552832230-c0197dd311b5 | Coliseo, Historia y Roma |
| costa | photo-1516483638261-f4dbaf036963 | Cinque Terre, fotografía secundaria |
| venecia | photo-1514890547357-a9ee288728e0 | Canal de Venecia |
| florencia | photo-1541370976299-4d24ebbc9077 | Catedral de Florencia |
| milan | photo-1520440229-6469a149ac59 | Catedral de Milán |
| pasta | photo-1551183053-bf91a1d81141 | Fotografía de pasta |
| pizza | photo-1574071318508-1cdbab80d002 | Pizza napolitana |

URL reproducible: `https://images.unsplash.com/<ID>?auto=format&fit=crop&w=1400&q=85`. Las URLs exactas de descarga están en `evidencia/obtener-recursos.py`. Se inspeccionaron las imágenes usadas y se generaron variantes WebP de 1200 y 640 px con sharp ya existente.

Licencia general consultada el 05/11/2026: https://unsplash.com/license. Permite descarga y uso comercial o no comercial; excluye la reventa de imágenes sin modificación significativa y la creación de un servicio competidor. No se inventan autores que no fueron identificados.

Las fotos junto a Historia y Cultura son ilustrativas de arquitectura y lugares actuales, no documentos de época ni registros de festividades concretas.

## Recurso culinario generado

`imgs/platos-editorial.webp`: imagen ilustrativa generada con image_gen integrada el 05/11/2026, convertida a WebP. No es una foto de un restaurante real. Se muestra por tercios en los módulos de Risotto, Lasagna y Arancini.

Prompt: Photorealistic editorial Italian food still life, horizontal panoramic composition three distinct dishes arranged in a precise row with generous spacing, no overlap: LEFT a shallow white ceramic plate of creamy saffron risotto with visible rice grains; CENTER a rectangular portion of layered lasagna with tomato ragù and golden baked cheese on a white ceramic plate; RIGHT a small white ceramic plate holding three Sicilian arancini golden breaded rice balls, one cut open with rice and filling visible. Exactly these three dishes, no pizza, no pasta noodles. Matte warm cream linen tablecloth #f7f4ed, daylight from left, overhead camera, premium culinary magazine photography, natural honest textures, realistic food, no text, no labels, no hands. Each dish contained entirely within its own third of the wide image. Asset for a cultural educational website, no commercial logos.

## Fuentes y bibliotecas

- Bodoni Moda y Montserrat: mismas familias del original; WOFF2 latin descargadas mediante bajar-fuentes.cjs. Licencias OFL conservadas en las carpetas de fuentes originales.
- Bootstrap 5.3.3: misma versión que el original, licencia MIT. Original completo conservado y distribución CSS reducida reproducible con lightningcss existente.
- jsVectorMap 1.2.0: misma versión que el original, distribución y mapa Italia descargados de CDNJS. `italia.svg` deriva de las mismas 20 regiones; no se dibujó una silueta ficticia.
- Documentación de marcadores: https://github.com/themustafaomar/jsvectormap/blob/main/docs/documentation/markers.md. Se contrastó con el código real de 1.2.0 porque las versiones posteriores exponen callbacks distintos.

No se agregaron dependencias a un gestor de paquetes ni servicios pagos.

## Fotografías del mapa contextual

Se añadieron tres fotos reales obtenidas mediante las API de Wikipedia/Wikimedia Commons. Se descargaron las miniaturas originales y se convirtieron a WebP para mostrarlas junto al mapa. Los metadatos de origen, autor y licencia se conservan en `evidencia/fuentes-fotos-mapa.json`.

| Archivo | Autor | Origen | Licencia |
|---|---|---|---|
| napoles.webp | Richard Nevell | [Panorama de Nápoles](https://commons.wikimedia.org/wiki/File:Napoli_-_Maschio_Angioino_-_202209302342_3.jpg) | CC BY-SA 4.0 |
| palermo.webp | Tango7174 | [Interior barroco en Palermo](https://commons.wikimedia.org/wiki/File:Sicilia_Palermo5_tango7174.jpg) | CC BY-SA 4.0 |
| turin.webp | Zairon | [Piazza Castello en Turín](https://commons.wikimedia.org/wiki/File:Torino_Piazza_Castello_11.jpg) | CC BY-SA 4.0 |

Las versiones WebP están adaptadas en tamaño/formato y se comparten bajo la misma licencia [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). El sitio muestra autor, enlace de origen, licencia e indicación de adaptación cuando se seleccionan estas imágenes. Palermo ilustra también Sicilia/Islas; se identifica como arquitectura de Palermo, sin presentarla como una vista general de todas las islas.

## Galería de Ciudades

Se añadieron seis vistas complementarias: Galería Vittorio Emanuele II (Milán), vista aérea de Venecia, Palazzo Vecchio (Florencia), Panteón (Roma), Castel dell’Ovo (Nápoles) y panorama de Palermo. Se inspeccionaron visualmente y se convirtieron a WebP. Los metadatos originales están en `evidencia/fuentes-galeria.json`, y las atribuciones, licencias y enlaces públicos se muestran en `creditos.html`. No se presume una licencia única: se conserva CC BY-SA 4.0, CC BY-SA 3.0, CC BY-SA 2.0 o CC BY 2.0 según cada archivo.

Las atribuciones de las fotos del mapa también se trasladaron a esa página, enlazada desde el pie; ya no aparecen debajo de las imágenes.

## Torre de Pisa interactiva

El usuario facilitó el dibujo y el motor Zdog 1.1.3 incluido en su HTML. Se preservó la geometría, con adaptación de colores, controles y eventos. No se atribuye la autoría del dibujo a una persona no identificada. El aviso original de Zdog se conserva en `vendor/zdog-1.1.3.min.js` y la licencia en `vendor/zdog-LICENSE.txt`. La versión estática `imgs/torre-pisa.svg` se generó desde la misma escena, sin rasterizarla. Los créditos están en `creditos.html`.
