import sys, numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter
sys.path.insert(0,'viianki'); from shade import multi
name, res = sys.argv[1], 2.0
z=np.load(f'viianki/{name}_dem.npy').astype('float64')
z=np.where(np.isfinite(z)&(z>-100),z,np.nan); z=np.where(np.isnan(z),np.nanmean(z),z)
base=gaussian_filter(z, 40)          # ~80 m pehmennys = "yleinen pinta"
lrm=z-base                            # paikallinen korkeusero
for _ in range(2):
    lrm-=np.median(lrm,axis=1)[:,None]   # laattasaumojen vaakaraidat pois
    lrm-=np.median(lrm,axis=0)[None,:]   # ja pystyraidat
zs=gaussian_filter(z,1.0)
print(name,'range',z.min(),z.max(),'lrm p2/p98',np.percentile(lrm,2),np.percentile(lrm,98))
hs=multi(gaussian_filter(base,0)+gaussian_filter(lrm,1.0),res,6)                     # 6x korostus
lim=np.percentile(np.abs(lrm),98)
t=np.clip((lrm/lim+1)/2,0,1)          # 0 = kuoppa, 1 = kumpu
low=np.array([40,90,130.]); mid=np.array([226,222,206.]); high=np.array([150,95,55.])
rgb=np.where(t[...,None]<0.5, low+(mid-low)*(t[...,None]/0.5), mid+(high-mid)*((t[...,None]-0.5)/0.5))
img=np.clip(rgb*(0.45+0.7*hs[...,None]),0,255).astype('uint8')
Image.fromarray(img).resize((1600,1067),Image.LANCZOS).save(f'viianki/{name}_lrm_prev.jpg',quality=88)
Image.fromarray(img).save(f'viianki/{name}_lrm.png')
