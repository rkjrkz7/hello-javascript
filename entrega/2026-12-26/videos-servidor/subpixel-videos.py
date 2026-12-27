#!/usr/bin/env python3
"""Mantiene al día la sección «En vídeo» de subpixel.es/actualidad/ con lo que se publica en YouTube.
uso: python3 videos.py <carpeta de salida>
Escribe videos.json y las miniaturas (videos/<id>-<huella>.webp). Los episodios del pódcast no entran: ya tienen su sección.
Si YouTube falla, deja lo que había. Si cambia la miniatura en YouTube, aquí cambia sola en la siguiente vuelta.
Lo que se quiera fijar a mano va en /actualidad/medio/videos-ajustes.json, dentro de la web."""
import hashlib,json,os,re,sys,tempfile,urllib.request
import xml.etree.ElementTree as ET
CANAL='YFFaILw9qm1rpDtRfXLj4g'                       # UC… del canal, sin las dos primeras letras
LISTAS={'corto':'UUSH'+CANAL,'largo':'UULF'+CANAL}   # Shorts y vídeos largos, en listas separadas
NS={'a':'http://www.w3.org/2005/Atom','y':'http://www.youtube.com/xml/schemas/2015'}
PODCAST=re.compile(r'^\s*T\d+\s*E\d+',re.I)
MAX={'corto':12,'largo':4}
ID=re.compile(r'^[\w-]{11}$')
def baja(u,tope=3_000_000):
    r=urllib.request.Request(u,headers={'User-Agent':'Mozilla/5.0'})
    with urllib.request.urlopen(r,timeout=20) as f:
        d=f.read(tope+1)
    if len(d)>tope:raise ValueError('demasiado grande: '+u)
    return d
def guarda(p,d):
    os.makedirs(os.path.dirname(p),exist_ok=True)
    fd,t=tempfile.mkstemp(dir=os.path.dirname(p))
    with os.fdopen(fd,'wb') as f:f.write(d)
    os.chmod(t,0o644);os.replace(t,p)
def lista(tipo):
    r=ET.fromstring(baja('https://www.youtube.com/feeds/videos.xml?playlist_id='+LISTAS[tipo]))
    v=[{'id':i,'kind':tipo,'title':t.strip(),'date':f[:19]+'Z'} for i,t,f in
       ([e.findtext(x,'',NS) for x in('y:videoId','a:title','a:published')] for e in r.findall('a:entry',NS)) if ID.match(i) and t and f]
    if not v:raise ValueError('lista vacía')
    return min(x['date'] for x in v),[x for x in v if not PODCAST.match(x['title'])]
def imagen(sal,i):
    for u in(f'https://i.ytimg.com/vi_webp/{i}/maxresdefault.webp',f'https://i.ytimg.com/vi_webp/{i}/hqdefault.webp'):
        try:d=baja(u)
        except Exception:continue
        if d[:4]!=b'RIFF':continue
        n=f'videos/{i}-{hashlib.sha256(d).hexdigest()[:8]}.webp'
        if not os.path.exists(os.path.join(sal,n)):guarda(os.path.join(sal,n),d)
        return'/actualidad/'+n
def main(sal):
    j=os.path.join(sal,'videos.json')
    try:antes={v['id']:v for v in json.load(open(j,encoding='utf8'))['items']}
    except Exception:antes={}
    todos=dict(antes);bien=0
    for tipo in LISTAS:
        try:
            desde,hay=lista(tipo)
            # Lo que YouTube ya no enseña, siendo de las fechas que cubre la lista, se ha retirado: fuera.
            for i in [i for i,v in todos.items() if v['kind']==tipo and v['date']>=desde and i not in {x['id'] for x in hay}]:todos.pop(i)
            for v in hay:todos[v['id']]={**antes.get(v['id'],{}),**v}
            bien+=1
        except Exception as e:print('aviso:',tipo,e,file=sys.stderr)
    if not bien:return 1
    items=[]
    for tipo in LISTAS:
        for v in sorted((v for v in todos.values() if v['kind']==tipo),key=lambda v:v['date'],reverse=True)[:MAX[tipo]]:
            m=imagen(sal,v['id']) or v.get('image')
            if m:items.append({**v,'image':m})
    if not items:return 1
    d=json.dumps({'version':1,'items':items},ensure_ascii=False,separators=(',',':')).encode()
    if not os.path.exists(j) or open(j,'rb').read()!=d:guarda(j,d);print('videos.json:',len(items),'vídeos')
    return 0
if __name__=='__main__':sys.exit(main(sys.argv[1]))
