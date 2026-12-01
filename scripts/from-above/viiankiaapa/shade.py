import sys, numpy as np
from PIL import Image
def hillshade(z, res, az=315, alt=40, zf=1.0):
    gy, gx = np.gradient(z*zf, res)
    slope = np.pi/2 - np.arctan(np.hypot(gx, gy))
    aspect = np.arctan2(-gx, gy)
    azr, altr = np.radians(360-az+90), np.radians(alt)
    hs = np.sin(altr)*np.sin(slope) + np.cos(altr)*np.cos(slope)*np.cos(azr-aspect)
    return np.clip(hs,0,1)
def multi(z,res,zf):
    return (hillshade(z,res,315,40,zf)*0.5 + hillshade(z,res,270,40,zf)*0.25 + hillshade(z,res,0,40,zf)*0.25)
if __name__=='__main__':
    src, res, zf, out = sys.argv[1], float(sys.argv[2]), float(sys.argv[3]), sys.argv[4]
    z = np.load(src).astype('float64')
    z = np.where(np.isfinite(z), z, np.nanmean(z))
    hs = multi(z,res,zf)
    # hypsometrinen sävy: matala = sininen-vihreä, korkea = ruskea
    t = (z - np.percentile(z,1)) / (np.percentile(z,99)-np.percentile(z,1)); t=np.clip(t,0,1)
    stops = np.array([[0.00,(52,104,120)],[0.25,(98,140,110)],[0.55,(176,170,120)],[0.80,(160,120,90)],[1.0,(235,230,225)]],dtype=object)
    xs=[s[0] for s in stops]; cols=np.array([s[1] for s in stops],float)
    rgb=np.stack([np.interp(t,xs,cols[:,i]) for i in range(3)],-1)
    shade=(0.35+0.75*hs)[...,None]
    img=np.clip(rgb*shade,0,255).astype('uint8')
    Image.fromarray(img).save(out.replace('.jpg','_color.jpg'),quality=88)
    Image.fromarray((np.clip(hs,0,1)*255).astype('uint8')).save(out,quality=88)
