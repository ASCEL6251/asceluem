from check import *
import cv2 as cv
rng=np.random.default_rng(123)
def noise(w,h,cols,rows):
 a=rng.random((rows,cols)).astype('float32')
 a=np.tile(a,(3,3))
 return cv.resize(a,(3*w,3*h),interpolation=cv.INTER_CUBIC)[h:2*h,w:2*w]
def mix(a,b,t):return a*(1-t[:,:,None])+np.array(b)*t[:,:,None]
w,h=2048,512
t=np.linspace(1,0,h)[:,None]+np.zeros(w)
sky=mix(np.array([251,227,186]),[82,188,227],np.minimum(1,t*4)**.65)
sky=mix(sky,[32,118,202],np.minimum(1,t*1.4))
for low,height,num in [(.24,.44,8),(.073,.25,12),(.027,.08,24)]:
 v=(t-low)/height
 n=sum((noise(w,h,num*2**i,8*2**i)-.5)*.57**i for i in range(6))
 value=n-.06-v*.47
 density=np.clip(value*28,0,1)*np.clip(v*12,0,1)*np.clip((1-v)*5,0,1)
 light=np.clip(.45+v*.54+(np.roll(value,-10,1)-np.roll(value,12,0))*1.5,0,1)
 light=(light*.6+np.floor(light*5)/5*.4)
 color=mix(np.array([163,195,222]),[255,253,234],light)
 sky=mix(sky,color,density*.93)
Image.fromarray(np.uint8(sky)).save("asceluem/dist/media/sky.webp",quality=92)
w=h=256
n=sum((noise(w,h,4*2**i,4*2**i)-.5)*.89**i for i in range(7))
Image.fromarray(np.uint8(np.clip(n*74+128,0,255))).save("asceluem/dist/media/brush.png")
