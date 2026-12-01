import sys, glob, numpy as np, rasterio
from rasterio.merge import merge
from PIL import Image
name, L,B,R,T, W = sys.argv[1], *map(float, sys.argv[2:6]), int(sys.argv[6])
srcs=[rasterio.open(f) for f in glob.glob('viianki/pk/*.png')]
arr, tr = merge(srcs, bounds=(L,B,R,T), res=1.0)
print(name, arr.shape, srcs[0].count, srcs[0].colorinterp)
if arr.shape[0]==1:   # paletti
    pal = srcs[0].colormap(1)
    lut = np.array([pal.get(i,(255,255,255,255))[:3] for i in range(256)],dtype='uint8')
    rgb = lut[arr[0]]
else:
    rgb = np.moveaxis(arr[:3],0,-1)
im=Image.fromarray(rgb)
H=int(W*(T-B)/(R-L))
im.resize((W,H),Image.LANCZOS).save(f'viianki/{name}_pk.png')
