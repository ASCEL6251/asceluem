from check import *
ids=[2600,2660,2718,2096,2186,2845,3946,4890,1825,5955]
for i in ids:
 c.seek(i*40000)
 for f in c.decode(v):
    if round(f.time*25)>=i:
       f.to_image().save('review/ref%d.jpg'%i,quality=98);break
