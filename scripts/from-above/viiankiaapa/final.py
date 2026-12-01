"""Viiankiaavan karttakerrokset sivulle: samat rajaukset joka kerroksessa, WebP 1600 + 800 px.
Lähteet: MML ortokuva + korkeusmalli 2 m + peruskartta 2025 (CC BY 4.0), GTK maaperä 1:200 000 (WMS)."""
import os, sys, subprocess, numpy as np, rasterio, urllib.parse, urllib.request, io
from rasterio.windows import from_bounds
from rasterio.enums import Resampling
from PIL import Image
sys.path.insert(0,'viianki'); from shade import multi
OUT = sys.argv[1]; os.makedirs(OUT, exist_ok=True)
BASE='/vsicurl/https://www.nic.funet.fi/index/geodata/mml/'
ENV=dict(GDAL_DISABLE_READDIR_ON_OPEN='EMPTY_DIR', GDAL_HTTP_MULTIRANGE='YES', VSI_CACHE='TRUE')
def save(img, name):
    for w in (1600, 800):
        h = round(img.height * w / img.width)
        img.resize((w, h), Image.LANCZOS).save(f'{OUT}/{name}-{w}.webp', quality=80, method=6)
    print(name, img.size)
# 1) yleiskuva
L,B,R,T = 486500, 7485500, 497500, 7498000
W=1600; H=round(W*(T-B)/(R-L))
with rasterio.Env(**ENV):
    with rasterio.open(BASE+'orto/normal_color_3067/orto_newest.vrt') as ds:
        a=ds.read(indexes=[1,2,3], window=from_bounds(L,B,R,T,ds.transform), out_shape=(3,H,W), resampling=Resampling.average)
        save(Image.fromarray(np.moveaxis(a,0,-1)), 'yleis-ilmakuva')
    with rasterio.open(BASE+'dem2m/dem2m_direct.vrt') as ds:
        z=ds.read(1, window=from_bounds(L,B,R,T,ds.transform), out_shape=(H,W), resampling=Resampling.average).astype(float)
res=(R-L)/W
hs=multi(z,res,4)
t=np.clip((z-182)/(240-182),0,1)
xs=[0,0.12,0.3,0.55,1]; cols=np.array([(46,96,128),(92,140,120),(170,175,125),(165,125,92),(240,236,230)],float)
rgb=np.stack([np.interp(t,xs,cols[:,i]) for i in range(3)],-1)
save(Image.fromarray(np.clip(rgb*(0.35+0.75*hs[...,None]),0,255).astype('uint8')), 'yleis-korkeus')
q=dict(SERVICE='WMS',VERSION='1.3.0',REQUEST='GetMap',LAYERS='maapera_200k_maalajit',STYLES='',CRS='EPSG:3067',
       BBOX=f'{L},{B},{R},{T}',WIDTH=str(W),HEIGHT=str(H),FORMAT='image/png',TRANSPARENT='TRUE')
url='https://gtkdata.gtk.fi/arcgis/services/Rajapinnat/GTK_Maapera_WMS/MapServer/WMSServer?'+urllib.parse.urlencode(q)
g=Image.open(io.BytesIO(urllib.request.urlopen(url,timeout=120).read())).convert('RGBA')
grey=Image.fromarray((np.clip(0.55+0.5*hs,0,1)*255).astype('uint8')).convert('RGBA')
ga=np.array(g); ga[...,3]=(ga[...,3]*0.82).astype('uint8')
grey.alpha_composite(Image.fromarray(ga)); save(grey.convert('RGB'), 'yleis-maapera')
# 2) lähikuvat
for name in ('A','B'):
    tag={'A':'kuvio','B':'polku'}[name]
    save(Image.open(f'viianki/{name}_orto.png'), f'{tag}-ilmakuva')
    save(Image.open(f'viianki/{name}_pk.png').convert('RGB'), f'{tag}-kartta')
save(Image.open('viianki/A_lrm.png'), 'kuvio-korkeuserot')
