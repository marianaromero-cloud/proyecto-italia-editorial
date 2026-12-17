from pathlib import Path
root = Path(__file__).resolve().parents[1]
css = root / 'css/editorial.css'
text = css.read_text(encoding='utf-8')
text = text.replace('--paper:#f7f4ed;--paper-2:#eee9dd', '--paper:#eee9dd;--paper-2:#e5dfd2')
text = text.replace('rgba(247,244,237,.96)', 'rgba(238,233,221,.96)')
css.write_text(text, encoding='utf-8')
for file in [root / 'index.html', *list((root / 'html').glob('*.html'))]:
    text = file.read_text(encoding='utf-8').replace('css/editorial.css"', 'css/editorial.css?v=crema-2"').replace('content="#f7f4ed"', 'content="#eee9dd"')
    file.write_text(text, encoding='utf-8')
file = root / 'evidencia/preparar-editorial.py'
text = file.read_text(encoding='utf-8').replace("'css/editorial.css'", "'css/editorial.css?v=crema-2'").replace('content="#f7f4ed"', 'content="#eee9dd"')
file.write_text(text, encoding='utf-8')
print('Crema cálido aplicado a fondo, cabecera y cuatro páginas; caché CSS versionada.')
