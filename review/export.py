from check import *
path=pathlib.Path('asceluem/dist/media')
idx=0
for part,(a,l,focus) in enumerate([(2600,120,375),(2095,176,316),(3938,152,320),(4939,128,312)]):
 c.seek(a*40000)
 for f in c.decode(v):
    n=round(f.time*25)-a
    if n<0:continue
    if n>=l:break
    pic=f.to_image()
    full=pic.crop((56,0,640,296))
    small=pic.crop((focus-128,0,focus+128,296))
    if n==0:full.save(path/f'still{part}.webp',quality=92)
    if n%8==0:
        sheets=[Image.new('RGB',(w*2,296*4)) for w in (584,256)]
    for sheet,img,tag in zip(sheets,[full,small],['w','p']):
        sheet.paste(img,(n%2*img.width,n%8//2*296))
        if n%8==7: sheet.save(path/f'{tag}{idx}.webp',quality=86,method=3)
    if n%8==7:idx+=1
print(idx)
