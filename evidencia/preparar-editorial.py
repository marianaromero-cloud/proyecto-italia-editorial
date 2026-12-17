"""Transformación reproducible desde la copia original, sin tocar su contenido textual."""
from pathlib import Path
import re
from iconos_datos import replace_fact_icons

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT.parent / 'proyecto-italia'
pages = ['index.html', 'html/pagina1.html', 'html/pagina2.html', 'html/pagina3.html']
images = [('roma.jpg','costa.jpg','venecia.jpg'), ('venecia.jpg','florencia.jpg','costa.jpg'), ('pasta.jpg','pizza.jpg','pasta.jpg'), ('florencia.jpg','milan.jpg','venecia.jpg')]
alts = [('El Coliseo de Roma al anochecer','Casas de la costa de Cinque Terre','Canal y arquitectura de Venecia'), ('El Gran Canal de Venecia','Catedral de Santa María del Fiore en Florencia','Costa de Cinque Terre'), ('Pasta italiana con salsa y vegetales','Pizza napolitana con albahaca','Pasta italiana'), ('Catedral y cúpula de Florencia','Catedral de Milán y su plaza','Canal de Venecia')]
for index, file in enumerate(pages):
    html = (SOURCE / file).read_text(encoding='utf-8')
    prefix = '../' if index else ''
    html = html.replace('<body>', f'<body data-page="{index}">\n  <a class="skip-link" href="#contenido">Saltar al contenido</a>')
    html = html.replace('css/style.css', 'css/editorial.css?v=iconos-40')
    html = html.replace('</head>', f'<link rel="stylesheet" href="{prefix}css/heroes.css?v=heroes-9">\n</head>')
    html = html.replace('js/animaciones.js', 'js/editorial.js').replace('js/mapa-italia.js', 'js/mapa-editorial.js?v=alineacion-8')
    if index == 1:
        html = html.replace('</head>', '<link rel="stylesheet" href="../css/mapa-editorial.css?v=alineacion-8">\n</head>')
    html = html.replace('<main>', '<main id="contenido" tabindex="-1">')
    html = html.replace('</head>', '<noscript><style>.navbar-collapse.collapse{display:block}.navbar-toggler{display:none}</style></noscript>\n</head>')
    html = html.replace('href="#"', 'href="#" aria-disabled="true" tabindex="-1"')
    html = html.replace('class="nav-link active"', 'class="nav-link active" aria-current="page"')
    html = html.replace('<title>', '<meta name="theme-color" content="#eee9dd">\n  <title>')
    description = re.search(r'<p class="lead">(.*?)</p>', html, re.S).group(1)
    description = re.sub(r'\s+', ' ', description).strip()
    html = html.replace('</title>', f'</title>\n  <meta name="description" content="{description}">', 1)
    urls = {
        'https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css':'bootstrap-site.min.css',
        'https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js':'bootstrap.bundle.min.js',
        'https://cdnjs.cloudflare.com/ajax/libs/jsvectormap/1.2.0/css/jsvectormap.min.css':'jsvectormap.min.css',
        'https://cdnjs.cloudflare.com/ajax/libs/jsvectormap/1.2.0/js/jsvectormap.min.js':'jsvectormap.min.js',
        'https://cdnjs.cloudflare.com/ajax/libs/jsvectormap/1.2.0/maps/italy.min.js':'italy.min.js'
    }
    for url, name in urls.items():
        html = html.replace(url, prefix + 'vendor/' + name)
    # Retain scripts' order, defer all of them until parsing completes.
    html = html.replace('<script src=', '<script defer src=')
    html = re.sub(r'<script\s+\n\s*src=', '<script defer\n    src=', html)
    for old, new, alt in zip(['Principal.png','Intermedio.png','Ultima.png'], images[index], alts[index]):
        html = re.sub(r'src="'+re.escape(prefix+'imgs/'+old)+r'"\s+alt="[^"]*"', f'src="{prefix}imgs/{new}" alt="{alt}"', html)
    counter = [0]
    def image_attrs(match):
        tag = match.group(0)
        loading = 'fetchpriority="high"' if counter[0] == 0 else 'loading="lazy"'
        counter[0] += 1
        return tag[:-1] + f' {loading} decoding="async" width="1400" height="1000">'
    html = re.sub(r'<img\b[^>]*>', image_attrs, html)
    # A photographic underlay extends behind the editorial title; decorative duplicate.
    hero_end = html.index('</section>', html.index('class="hero'))
    hero_start = html.index('<section class="hero')
    hero_html = html[hero_start:hero_end]
    hero_html = hero_html.replace('class="col-12 col-lg-6"', 'class="col-12 col-lg-6 hero-content"', 1)
    hero_html = hero_html.replace('class="col-12 col-lg-6"', 'class="col-12 col-lg-6 hero-media"', 1)
    if index == 0:
        hero_html = hero_html.replace('</a>', f'</a><div class="hero-strip" aria-hidden="true" style="--strip-image:url(\'../imgs/{images[index][1]}\')"></div>', 1)
    if index == 2:
        hero_html = re.sub(r'src="../imgs/pasta.jpg" alt="[^"]*"', 'src="../imgs/platos-editorial.webp" alt="Risotto, lasagna y arancini sobre una mesa"', hero_html)
        hero_html = hero_html.replace('width="1400" height="1000"', 'width="2172" height="724"')
    if index in (0,3):
        heading = re.search(r'<h1>.*?</h1>', hero_html, re.S).group(0)
        lead = re.search(r'<p class="lead">.*?</p>', hero_html, re.S).group(0)
        link = re.search(r'<a\b[^>]*>.*?</a>', hero_html, re.S).group(0)
        if index == 0:
            hero_html = f'''<section class="hero hero-history py-5" id="historia"><div class="container">
              <div class="history-heading"><div><span class="accent-line" aria-hidden="true"></span>{heading}</div><div>{lead}{link}</div></div>
              <figure class="history-panorama"><img src="imgs/roma.jpg" alt="El Coliseo de Roma" fetchpriority="high" decoding="async" width="1400" height="1000"></figure>
            </div>'''
        else:
            hero_html = f'''<section class="hero hero-culture-focus py-5" id="cultura"><div class="container"><div class="culture-focus">
              <img src="../imgs/milan-galeria.webp" alt="Galería Vittorio Emanuele II en Milán" fetchpriority="high" decoding="async" width="1000" height="1534">
              <div class="culture-reading"><span class="accent-line" aria-hidden="true"></span>{heading}{lead}{link}</div>
            </div></div>'''
    html = html[:hero_start] + hero_html + html[hero_end:]
    if index in (0,3):
        html = html.replace('</head>', f'<link rel="stylesheet" href="{prefix}css/heroes-refinados.css?v=portadas-11">\n</head>')
    html = html.replace('<h4>', '<h3 class="footer-heading">').replace('</h4>', '</h3>')
    # Replace abstract placeholder panels with photographs related to their actual subject.
    card_images = {1:['roma.jpg','florencia.jpg','venecia.jpg','milan.jpg'], 3:['florencia.jpg','venecia.jpg','milan.jpg','costa.jpg']}
    if index in card_images:
        n = [0]
        def feature(match):
            image = card_images[index][n[0]]
            n[0] += 1
            return f'<div class="feature-card__img" aria-hidden="true" style="background-image:url(\'{prefix}imgs/{image}\')"></div>'
        html = re.sub(r'<div class="feature-card__img" aria-hidden="true"></div>', feature, html)
    if index == 2:
        n = [0]
        def dish(match):
            position = ['left','center',None,'right'][n[0]]
            n[0] += 1
            image = 'pizza.jpg' if position is None else 'platos-editorial.webp'
            style = f'background-image:url(\'{prefix}imgs/{image}\')'
            if position:
                style += f';background-size:300% 100%;background-position:{position} center'
            return f'<div class="plato-card__img" aria-hidden="true" style="{style}"></div>'
        html = re.sub(r'<div class="plato-card__img" aria-hidden="true"></div>', dish, html)
    if index == 0:
        n = [0]
        def timeline(match):
            img = ['roma.jpg','venecia.jpg','florencia.jpg','milan.jpg'][n[0]]
            n[0] += 1
            return f'<img class="timeline-image" src="imgs/{img}" alt="" loading="lazy" width="600" height="380">\n            ' + match.group(0)
        html = re.sub(r'<div class="timeline-content">', timeline, html)
    # Keep semantic Bootstrap components without changing the approved copy.
    html = html.replace('class="dato-card h-100"', 'class="card dato-card h-100"').replace('class="feature-card h-100"', 'class="card feature-card h-100"').replace('class="plato-card h-100"', 'class="card plato-card h-100"')
    # Original synthetic map is retained only as a no-JS fallback until the actual local vector map is available.
    html = re.sub(r'<svg\s+viewBox="0 0 300 500"', '<svg class="map-fallback-shape" viewBox="0 0 300 500"', html)
    html = re.sub(r'(<div class="mapa-italia"[^>]*>)\s*<svg\b.*?</svg>', lambda m: m.group(1) + f'<img class="map-static" src="{prefix}imgs/italia.svg" alt="Mapa de Italia, con Sicilia y Cerdeña" width="900" height="1170">', html, flags=re.S)
    html = html.replace('.jpg', '.webp')
    if index in (1,2):
        html = re.sub(r'<ul class="region-list">(.*?)</ul>', lambda m: '<div class="region-list" role="group" aria-label="Zonas de Italia">' + m.group(1).replace('<li ', '<div ').replace('</li>', '</div>') + '</div>', html, flags=re.S)
    def responsive_image(match):
        tag = match.group(0)
        src = re.search(r'src="([^"]+)"', tag).group(1)
        if not src.endswith('.webp'):
            return tag
        if src.endswith(('platos-editorial.webp','milan-galeria.webp')):
            return tag
        stem = src[:-5]
        size = '(max-width: 991px) 100vw, 90vw' if index == 1 and 'fetchpriority="high"' in tag else '(max-width: 991px) 90vw, 45vw'
        return tag[:-1] + f' srcset="{stem}-640.webp 640w, {src} 1200w" sizes="{size}">'
    html = re.sub(r'<img\b[^>]*>', responsive_image, html)
    if index == 2:
        carousel = (ROOT / 'evidencia/carrusel-gastronomia.html').read_text(encoding='utf-8')
        html = re.sub(r'<!-- Regiones -->.*?(?=<!-- Ingredientes -->)', carousel, html, flags=re.S)
        html = re.sub(r'\s*<link[^>]*href="[^\"]*jsvectormap[^\"]*"[^>]*>', '', html)
        html = re.sub(r'\s*<script[^>]*src="[^\"]*(?:jsvectormap.min.js|italy.min.js|mapa-editorial.js)[^\"]*"[^>]*></script>', '', html)
        html = html.replace('</head>', '<link rel="stylesheet" href="../css/gastronomia.css?v=platos-26">\n</head>')
        html = html.replace('</body>', '<script defer src="../js/gastronomia.js?v=platos-26"></script>\n</body>')
    if index == 1:
        html = html.replace('<script defer src="../js/mapa-editorial.js', '<script defer src="../js/galeria-ciudades.js?v=miniaturas-23"></script>\n  <script defer src="../js/mapa-editorial.js')
    if index == 3:
        pisa = (ROOT / 'evidencia/pisa-relato.html').read_text(encoding='utf-8')
        html = html.replace('<section class="py-5" id="tradiciones">', pisa + '<section class="py-5" id="tradiciones">')
        html = html.replace('</head>', '<link rel="stylesheet" href="../css/pisa.css?v=pisa-10">\n</head>')
        html = html.replace('</body>', '<script defer src="../js/torre-relato.js?v=viva-39"></script>\n</body>')
    # Laboratory adaptations are scoped to the page that uses them.
    if index == 0:
        scene = (ROOT / 'evidencia/coliseo-portada.html').read_text(encoding='utf-8')
        scene = scene.replace('{{HEADING}}', heading).replace('{{LEAD}}', lead).replace('{{LINK}}', link)
        html = re.sub(r'<div class="history-heading">.*?</figure>', scene, html, count=1, flags=re.S)
        html = html.replace('</head>', '<link rel="stylesheet" href="css/coliseo-portada.css?v=portada-37">\n</head>')
        html = html.replace('<section class="timeline-section', (ROOT / 'evidencia/coliseo-tinta.html').read_text(encoding='utf-8') + '<section class="timeline-section', 1)
        html = html.replace('<section class="explorar py-5">', '<section class="explorar py-5 ambient-section" data-ambiente><div class="ambient-layer" aria-hidden="true"></div>', 1)
    if index == 1:
        html = html.replace('<!-- Ciudades destacadas -->', (ROOT / 'evidencia/venecia-liquida.html').read_text(encoding='utf-8') + '<!-- Ciudades destacadas -->', 1)
        html = html.replace('<!-- Datos de interés -->', (ROOT / 'evidencia/postales-italia.html').read_text(encoding='utf-8') + '<!-- Datos de interés -->', 1)
    if index == 3:
        html = html.replace('<section class="py-5" id="tradiciones">', (ROOT / 'evidencia/toscana-tinta.html').read_text(encoding='utf-8') + '<section class="py-5" id="tradiciones">', 1)
    html = html.replace('</head>', f'<link rel="stylesheet" href="{prefix}css/italia-viva.css?v=viva-39">\n</head>')
    html = html.replace('</head>', f'<link rel="stylesheet" href="{prefix}css/fotos-vivas.css?v=fotos-25">\n</head>')
    scripts = ['italia-motion.js','fotos-vivas.js']
    scripts += {0:['coliseo-portada.js','ambiente-italia.js','coliseo-vida.js','trazos-italia.js'],1:['postales-italia.js','venecia-liquida.js'],2:['trazos-italia.js'],3:['trazos-italia.js']}[index]
    # The tower also uses the shared loader, so it runs after the common script.
    if index == 3:
        html = html.replace('<script defer src="../js/torre-relato.js?v=viva-39"></script>', '')
        scripts.append('torre-relato.js')
    html = html.replace('</body>', ''.join(f'<script defer src="{prefix}js/{script}?v=viva-39"></script>\n' for script in scripts) + '</body>')
    html = html.replace('<hr class="footer-divider">', f'<p class="footer-copy"><a href="{prefix}creditos.html" style="color:inherit">Créditos de imágenes</a></p>\n      <hr class="footer-divider">')
    html = replace_fact_icons(html, index)
    html = html.replace('torre-relato.js?v=viva-39', 'torre-relato.js?v=pisos-41')
    (ROOT / file).write_text(html, encoding='utf-8')
original_map = (SOURCE / 'js/mapa-italia.js').read_text(encoding='utf-8')
data_prefix = original_map.split('  document.querySelectorAll')[0]
(ROOT / 'js/mapa-editorial.js').write_text(data_prefix + (ROOT / 'js/mapa-interaccion.js').read_text(encoding='utf-8'), encoding='utf-8')
print('4 páginas preparadas desde el original; textos conservados.')
