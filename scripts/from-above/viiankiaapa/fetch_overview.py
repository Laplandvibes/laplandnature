import sys, numpy as np, rasterio
from rasterio.windows import from_bounds
from rasterio.enums import Resampling
from PIL import Image
BASE='/vsicurl/https://www.nic.funet.fi/index/geodata/mml/'
L,B,R,T = 486500, 7485500, 497500, 7498000   # Viiankiaapa + reunat (ETRS-TM35FIN)
W = 1400
H = int(W*(T-B)/(R-L))
env = dict(GDAL_DISABLE_READDIR_ON_OPEN='EMPTY_DIR', GDAL_HTTP_MULTIRANGE='YES', VSI_CACHE='TRUE')
with rasterio.Env(**env):
    with rasterio.open(BASE+'orto/normal_color_3067/orto_newest.vrt') as ds:
        print('orto', ds.crs, ds.res, ds.count, ds.dtypes)
        win = from_bounds(L,B,R,T, ds.transform)
        a = ds.read(indexes=[1,2,3], window=win, out_shape=(3,H,W), resampling=Resampling.average)
        Image.fromarray(np.moveaxis(a,0,-1)).save('viianki/ov_orto.jpg', quality=88)
    with rasterio.open(BASE+'dem2m/dem2m_direct.vrt') as ds:
        win = from_bounds(L,B,R,T, ds.transform)
        d = ds.read(1, window=win, out_shape=(H,W), resampling=Resampling.average)
        np.save('viianki/ov_dem.npy', d)
        print('dem', np.nanmin(d), np.nanmax(d))
