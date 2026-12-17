from pathlib import Path
import urllib.request
from concurrent.futures import ThreadPoolExecutor

ROOT = Path(__file__).resolve().parents[1]
resources = {
    'vendor/bootstrap.bundle.min.js': 'https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js',
    'vendor/jsvectormap.min.js': 'https://cdnjs.cloudflare.com/ajax/libs/jsvectormap/1.2.0/js/jsvectormap.min.js',
    'vendor/italy.min.js': 'https://cdnjs.cloudflare.com/ajax/libs/jsvectormap/1.2.0/maps/italy.min.js',
    'vendor/jsvectormap.min.css': 'https://cdnjs.cloudflare.com/ajax/libs/jsvectormap/1.2.0/css/jsvectormap.min.css',
    'imgs/costa.jpg': 'https://images.unsplash.com/photo-1516483638261-f4dbaf036963?auto=format&fit=crop&w=1400&q=85',
    'imgs/roma.jpg': 'https://images.unsplash.com/photo-1552832230-c0197dd311b5?auto=format&fit=crop&w=1400&q=85',
    'imgs/venecia.jpg': 'https://images.unsplash.com/photo-1514890547357-a9ee288728e0?auto=format&fit=crop&w=1200&q=85',
    'imgs/florencia.jpg': 'https://images.unsplash.com/photo-1541370976299-4d24ebbc9077?auto=format&fit=crop&w=1200&q=85',
    'imgs/pasta.jpg': 'https://images.unsplash.com/photo-1551183053-bf91a1d81141?auto=format&fit=crop&w=1400&q=85',
    'imgs/pizza.jpg': 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=1200&q=85',
    'imgs/mesa.jpg': 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=1200&q=85',
    'imgs/milan.jpg': 'https://images.unsplash.com/photo-1520440229-6469a149ac59?auto=format&fit=crop&w=1200&q=85',
}

def fetch(item):
    path, url = item
    target = ROOT / path
    if target.exists() and target.stat().st_size > 1000:
        return f'EXISTENTE {path}'
    try:
        data = urllib.request.urlopen(url, timeout=25).read()
        target.write_bytes(data)
        return f'OK {path}: {len(data)} bytes'
    except Exception as exc:
        return f'ERROR {path}: {exc}'

if __name__ == '__main__':
    with ThreadPoolExecutor(max_workers=4) as executor:
        print('\n'.join(executor.map(fetch, resources.items())))
