# Italia · edición editorial

Abrir `index.html` con un servidor estático (por ejemplo, Live Server si ya está disponible). Las cuatro páginas, fotos, fuentes, Bootstrap y geografía están locales. No requiere npm ni compilación para usarlo.

Desde esta carpeta, con el Python existente de esta máquina:

```powershell
& 'C:\Users\Diego\AppData\Local\Programs\Python\Python313\python.exe' -m http.server 8767 --bind 127.0.0.1
```

Abrir `http://127.0.0.1:8767/`.

## Archivos

- `index.html`: Historia.
- `html/pagina1.html`: Ciudades.
- `html/pagina2.html`: Gastronomía.
- `html/pagina3.html`: Cultura.
- `css/editorial.css`: estilo, responsive y movimiento reducido.
- `css/heroes.css`: composiciones diferentes para Historia, Ciudades, Gastronomía y Cultura.
- `js/torre-pisa.js`, `css/pisa.css` y `vendor/zdog-1.1.3.min.js`: ilustración aportada por el usuario, integrada en Cultura. Se inicializa al acercarse a la sección; sin JS se muestra `imgs/torre-pisa.svg`.
- `js/editorial.js`: menú, progreso, revelado y movimiento de imagen.
- `js/mapa-editorial.js`: datos originales e interacciones del mapa.
- `js/mapa-interaccion.js`: fuente de las interacciones; no se carga directamente.
- `js/galeria-ciudades.js`: miniaturas, navegación de fotografías por zona/ciudad y profundidad con movimiento reducido.
- `js/gastronomia.js` y `css/gastronomia.css`: carrusel de platos de Gastronomía, sin autoplay. El mapa permanece solo en Ciudades.
- `vendor/`: Bootstrap 5.3.3 y jsVectorMap 1.2.0 locales.
- `evidencia/`: pruebas, capturas, herramientas auxiliares e informe.

## Cambios posteriores

Las páginas pueden editarse directamente. `evidencia/preparar-editorial.py` reconstruye las cuatro páginas desde el proyecto original y sobrescribe ediciones manuales en esta copia: usarlo solo para repetir la transformación inicial. También combina los datos originales y `js/mapa-interaccion.js` en `js/mapa-editorial.js`.

Después de agregar componentes o clases de Bootstrap, ejecutar `node evidencia/optimizar-bootstrap.cjs` para regenerar `vendor/bootstrap-site.min.css`. El original completo permanece en `vendor/bootstrap.min.css`. Este paso usa lightningcss ya existente en Factory; no instala dependencias. Para independizar la edición de Factory puede enlazarse directamente al CSS completo conservado.

`node evidencia/probar-editorial.cjs` usa Playwright y axe ya existentes en Factory y Microsoft Edge instalado, crea un servidor efímero, ejecuta los casos y lo cierra. El informe está en `evidencia/pruebas-editorial.json`.

Las fotografías nuevas y el recurso culinario generado están documentados en `RECURSOS.md`. No se desplegó ni publicó esta versión.
