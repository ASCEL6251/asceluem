from check import *
import cv2 as cv, struct
from fractions import Fraction
cv.setNumThreads(5)
out=pathlib.Path('asceluem/dist/media')
flow=cv.DISOpticalFlow_create(cv.DISOPTICAL_FLOW_PRESET_FAST)
flow.setFinestScale(1)
def frames(a,l):
    c.seek(a*40000)
    for f in c.decode(v):
        n=round(f.time*25)-a
        if n<0:continue
        if n>=l:break
        yield cv.cvtColor(f.to_ndarray(format='rgb24')[:296,56:],cv.COLOR_RGB2YCrCb)
def enhance(src,i,s):
    dims=(int(584*s),int(296*s))
    f=cv.resize(src[i],dims,interpolation=cv.INTER_LANCZOS4)
    lum=f[:,:,0].astype(np.float32)
    acc=2*lum
    weight=np.full(lum.shape,2,np.float32)
    for j in (i-2,i-1,i+1,i+2):
        if j<0 or j>=len(src):continue
        shift=flow.calc(src[i][:,:,0].copy(),src[j][:,:,0].copy(),None)
        uv=cv.resize(shift,dims)+grid
        sample=cv.remap(src[j][:,:,0],uv,None,cv.INTER_CUBIC,borderMode=cv.BORDER_REPLICATE).astype(np.float32)
        match=1/(1+((sample-lum)/11)**2)
        weight+=match
        acc+=match*sample
    lum=acc/weight
    # Boost edges at two scales, taper in flat areas and limit overshoot.
    fine=lum-cv.GaussianBlur(lum,(0,0),.9*s)
    broad=lum-cv.GaussianBlur(lum,(0,0),3.5*s)
    enhanced=lum+fine*1.45*(abs(fine)/(abs(fine)+1.5))+broad*.24
    kernel=np.ones((5,5),np.uint8)
    f[:,:,0]=np.clip(np.clip(enhanced,cv.erode(lum,kernel)-5,cv.dilate(lum,kernel)+5),0,255).round()
    return cv.cvtColor(f,cv.COLOR_YCrCb2RGB)
base=0
for part,(a,l) in enumerate([(2600,120),(2095,176),(3938,152),(4939,128)]):
    src=list(frames(a,l));assert len(src)==l
    s=1.5 if part==0 else 1
    grid=(np.indices((int(296*s),int(584*s)),dtype=np.float32)[::-1].transpose(1,2,0)+.5)/s-.5
    ctx=av.CodecContext.create('libx264','w')
    ctx.width=int(584*s);ctx.height=int(296*s)
    ctx.pix_fmt='yuv420p';ctx.time_base=Fraction(1,25)
    ctx.options={'preset':'medium','crf':'19','profile':'main','level':'3.1','x264-params':'keyint=8:min-keyint=8:scenecut=0:repeat-headers=1:bframes=0'}
    packets=[]
    for i in range(l):
        rgb=enhance(src,i,s)
        if i==0:Image.fromarray(rgb).save(out/f'still{part}.webp',quality=96)
        if i%8==0:sheet=Image.new('RGB',(1168,1184))
        sheet.paste(Image.fromarray(rgb).resize((584,296),Image.Resampling.LANCZOS), (i%2*584,i%8//2*296))
        if i%8==7:sheet.save(out/f'w{base+i//8}.webp',quality=82,method=3)
        frame=av.VideoFrame.from_ndarray(rgb,format='rgb24')
        frame.pts=i
        packets.extend(ctx.encode(frame))
    packets.extend(ctx.encode(None))
    assert len(packets)==l
    for i in range(0,l,8):
        assert packets[i].is_keyframe
        data=b''.join(struct.pack('<I',p.size)+bytes(p) for p in packets[i:i+8])
        (out/f'a{base+i//8}.bin').write_bytes(data)
    base+=l//8
    print(part,sum(p.size for p in packets),bytes(packets[0])[:18].hex(),flush=True)

