from check import *
ids=[5940,5975,6130,6210,2600,2094,1795,3940,7500,3500,4890]
for i in ids:
 c.seek(i*40000)
 for f in c.decode(v):
    if round(f.time*25)>=i:
       f.to_image().save('review/f%d.jpg'%i,quality=98);break
