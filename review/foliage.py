from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter
import numpy as np

root = Path("asceluem/dist/media")
rng = np.random.default_rng(20261206)
tile, size = 256, 768
sheet = Image.new("RGBA", (1024, 512))
for variant in range(4):
    centers = rng.uniform(-.59,.59,(25,3))
    centers = centers[np.linalg.norm(centers,axis=1)<.79]
    radii = rng.uniform(.14,.31,len(centers))
    clouds = []
    for center, radius in zip(centers,radii):
        n = round(5500 * radius)
        local = rng.normal(size=(n,3))
        local /= np.linalg.norm(local,axis=1)[:,None]
        local *= rng.uniform(.28,1,(n,1))**.35
        leaves = center + local*radius
        shade = np.clip(.52 + .24*local[:,1]-.14*local[:,0]+.22*leaves[:,1]+rng.normal(0,.085,n), 0, 1)
        clouds.append(np.column_stack((leaves,shade,rng.uniform(.7,1.7,n),rng.uniform(0,6.28,n))))
    tree = np.concatenate(clouds)
    for top in [0,1]:
        canvas = Image.new("RGBA",(size,size),(63,80,33,0))
        pen = ImageDraw.Draw(canvas)
        depth_axis, vertical_axis = (1,2) if top else (2,1)
        for leaf in tree[np.argsort(tree[:,depth_axis])]:
            shade = leaf[3]
            matrix = [[32,49,18],[45,62,24],[30,49,23],[52,58,24]][variant]
            rgb = tuple(int(channel + shade * value) for channel,value in zip(matrix,[112,115,47]))
            x = size*(.5+leaf[0]*.49)
            y = size*(.5-leaf[vertical_axis]*.49)
            scale = leaf[4]*size/170
            dx,dy = np.cos(leaf[5])*scale,np.sin(leaf[5])*scale
            pen.polygon([(x-dx*1.5,y-dy*1.5),(x+dy*.57,y-dx*.57),
                         (x+dx*1.4,y+dy*1.4),(x-dy*.57,y+dx*.57)],fill=rgb+(255,))
        sheet.paste(canvas.resize((tile,tile),Image.Resampling.LANCZOS),(variant*tile,top*tile))
sheet.save(root/"foliage.webp",quality=88,method=6,exact=True)

w,h=1024,512
alt=np.linspace(1,0,h)[:,None]
haze=np.exp(-alt*21)
blue=np.power(alt,.44)
top=np.array([78,135,194])
mid=np.array([158,196,226])
sky=top*blue[:,:,None]+mid*(1-blue[:,:,None])
horizon=np.array([183,202,216])
sky=sky*(1-haze[:,:,None])+horizon*haze[:,:,None]
sky=np.broadcast_to(sky,(h,w,3)).copy()
sky+=rng.normal(0,.57,(h,w,1))
Image.fromarray(np.uint8(np.clip(sky,0,255))).save(root/"sky.webp",quality=91)
