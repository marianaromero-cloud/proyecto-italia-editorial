from pathlib import Path
import json, urllib.request, urllib.parse, concurrent.futures
root=Path(__file__).resolve().parents[1]
files={
 'milan-galeria':'Galleria Vittorio Emanuele II 2382.jpg',
 'venecia-galeria':'Venezia aerial view.jpg',
 'florencia-galeria':'Firenze.PalVecchio05.JPG',
 'roma-galeria':'Pantheon Rom 1 cropped.jpg',
 'napoles-galeria':'CastelOvo.jpg',
 'palermo-galeria':'Palermo02 flickr.jpg',
}
def fetch(item):
 slug,name=item
 url='https://commons.wikimedia.org/w/api.php?action=query&format=json&prop=imageinfo&iiprop=url%7Cextmetadata&iiurlwidth=1000&titles='+urllib.parse.quote('File:'+name)
 request=urllib.request.Request(url,headers={'User-Agent':'ItaliaEditorialLocal/1.0'})
 data=json.load(urllib.request.urlopen(request,timeout=25))
 info=next(iter(data['query']['pages'].values()))['imageinfo'][0]
 image_url=info.get('thumburl',info['url'])
 (root/'imgs'/f'{slug}.jpg').write_bytes(urllib.request.urlopen(urllib.request.Request(image_url,headers={'User-Agent':'ItaliaEditorialLocal/1.0'}),timeout=25).read())
 print('OK',slug,info['extmetadata'].get('LicenseShortName',{}).get('value'))
 return {'slug':slug,'file':name,'image':image_url,'info':info}
with concurrent.futures.ThreadPoolExecutor(max_workers=3) as executor:
 records=list(executor.map(fetch,files.items()))
(root/'evidencia/fuentes-galeria.json').write_text(json.dumps(records,ensure_ascii=False,indent=2),encoding='utf-8')
