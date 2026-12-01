import sys, numpy as np, rasterio
from rasterio.windows import from_bounds
from rasterio.enums import Resampling
from PIL import Image
BASE='/vsicurl/https://www.nic.funet.fi/index/geodata/mml/'
name, cx, cy, w, h = sys.argv[1], float(sys.argv[2]), float(sys.argv[3]), float(sys.argv[4]), float(sys.argv[5])
L,R,B,T = cx-w/2, cx+w/2, cy-h/2, cy+h/2
env = dict(GDAL_DISABLE_READDIR_ON_OPEN='EMPTY_DIR', GDAL_HTTP_MULTIRANGE='YES', VSI_CACHE='TRUE')
with rasterio.Env(**env):
    with rasterio.open(BASE+'orto/normal_color_3067/orto_newest.vrt') as ds:
        win = from_bounds(L,B,R,T, ds.transform)
        W=int(w/0.5); H=int(h/0.5)
        a = ds.read(indexes=[1,2,3], window=win, out_shape=(3,H,W), resampling=Resampling.bilinear)
        Image.fromarray(np.moveaxis(a,0,-1)).save(f'viianki/{name}_orto.png')
    with rasterio.open(BASE+'dem2m/dem2m_direct.vrt') as ds:
        win = from_bounds(L,B,R,T, ds.transform)
        d = ds.read(1, window=win, out_shape=(int(h/2),int(w/2)), resampling=Resampling.bilinear)
        np.save(f'viianki/{name}_dem.npy', d)
print(name, 'ok', (L,B,R,T))
