# Portada del Coliseo por capas

Se reemplazó la fotografía recortada de la portada de Historia por una recreación fotográfica con tres archivos independientes: `coliseo-cielo.webp`, `coliseo-nubes.webp` y `coliseo-monumento.webp`. Nubes y monumento tienen alfa real verificado. Se generaron variantes de 640 px; las versiones mayores tienen 1600 px de ancho. Se conservaron las imágenes originales y el título, texto, CTA, crema y composición editorial aprobados.

El Coliseo completo aparece sobre cielo y nubes nuevos, con movimiento de distinta amplitud por capa al desplazar la página y mover el puntero. No hay animación en bucle: se dibuja por eventos y se detiene fuera de pantalla o con la pestaña oculta. En dispositivos táctiles responde al scroll. Movimiento reducido conserva una composición estática. Si falla el recorte se recupera la fotografía anterior; sin JavaScript se conservan las tres capas.

La portada se excluye de los efectos generales de fotografías para evitar que se superpongan dos controladores. Las variantes responsive se declaran explícitamente en `evidencia/coliseo-portada.html`; `preparar-editorial.py` reconstruye el HTML. La recreación con IA está identificada en Créditos.

Validación: `node evidencia/probar-portada-coliseo.cjs`, **8/8 aprobadas**. Incluye transparencia, carga de las tres imágenes a 320/390/768/1440 px, monumento sin recorte por `contain`, parallax distinto por capa, cambios por scroll, reposo sin bucle, movimiento reducido, axe en el hero, versión sin JavaScript y fallback de imagen. Resultados en `pruebas-portada-coliseo.json` y capturas `portada-final-*`.

Revisión visual: se preservó el monumento completo; se redujo el alto de la escena móvil de 350 a 280 px para evitar demasiado cielo vacío; se ajustaron las prioridades de carga y se esperan las imágenes decodificadas en las capturas.

Respaldo previo: `evidencia/antes-portada-parallax`. No se cambió el laboratorio ni el proyecto original, ni se publicó. No se midió rendimiento en teléfono físico.
