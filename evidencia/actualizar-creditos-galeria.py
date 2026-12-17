from pathlib import Path
import json,re,html
root=Path(__file__).resolve().parents[1]
records=json.loads((root/'evidencia/fuentes-galeria.json').read_text(encoding='utf-8'))
parts=['<section aria-labelledby="galeria-creditos"><h2 id="galeria-creditos" style="font-size:2rem;margin-top:40px">Galería de ciudades</h2>']
for record in records:
 meta=record['info']['extmetadata']
 author=html.unescape(re.sub('<[^>]+>','',meta.get('Artist',{}).get('value','Autor indicado en la fuente')))
 license=meta['LicenseShortName']['value']
 license_url=meta['LicenseUrl']['value']
 source=record['info']['descriptionurl']
 name=record['slug'].replace('-galeria','').capitalize()
 parts.append(f'<p><strong>{html.escape(name)}:</strong> <a href="{html.escape(source)}">{html.escape(author)} — {html.escape(record["file"])}</a>, <a href="{html.escape(license_url)}">{html.escape(license)}</a>. Versión adaptada a tamaño y formato WebP; puede mostrarse recortada. La adaptación mantiene esta licencia.</p>')
parts.append('</section>')
target=root/'creditos.html'
text=target.read_text(encoding='utf-8')
text=re.sub(r'<section aria-labelledby="galeria-creditos">.*?</section>','',text,flags=re.S)
text=text.replace('</main>','\n'.join(parts)+'\n</main>')
target.write_text(text,encoding='utf-8')
print('Créditos de seis fotos añadidos con sus autores y licencias de origen.')
