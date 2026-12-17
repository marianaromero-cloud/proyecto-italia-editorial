import json
import urllib.request
import urllib.parse
from pathlib import Path
root = Path(__file__).resolve().parents[1]
def get_json(url):
    return json.load(urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent':'ItaliaEditorialLocal/1.0'}), timeout=25))
data = get_json('https://en.wikipedia.org/w/api.php?action=query&titles=Naples%7CPalermo%7CTurin&prop=pageimages&format=json&pithumbsize=1000')
slugs = {'Naples':'napoles', 'Palermo':'palermo', 'Turin':'turin'}
records = []
for page in data['query']['pages'].values():
    slug = slugs[page['title']]
    photo = page['pageimage']
    url = page['thumbnail']['source']
    metadata = get_json('https://commons.wikimedia.org/w/api.php?action=query&format=json&prop=imageinfo&iiprop=extmetadata&titles='+urllib.parse.quote('File:'+photo))
    record = {'slug':slug,'file':photo,'url':url,'metadata':metadata}
    request = urllib.request.Request(url, headers={'User-Agent':'ItaliaEditorialLocal/1.0'})
    (root/'imgs'/f'{slug}.jpg').write_bytes(urllib.request.urlopen(request,timeout=25).read())
    records.append(record)
    print('OK',slug,photo)
(root/'evidencia/fuentes-fotos-mapa.json').write_text(json.dumps(records,ensure_ascii=False,indent=2),encoding='utf-8')
