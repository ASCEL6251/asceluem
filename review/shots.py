from check import *
groups=[(2595,2750),(2090,2272),(3930,4095),(4939,5071),(1770,1910),(3455,3594)]
board=Image.new('RGB',(1260,1128));d=ImageDraw.Draw(board)
for j,(a,b) in enumerate(groups):
 c.seek(a*40000)
 k=0
 for f in c.decode(v):
    i=round(f.time*25)
    if i<a: continue
    x=f.to_ndarray(width=128,height=68,format='gray').astype(float)
    if i>a and abs(x-prev).mean()>10:print(i,round(abs(x-prev).mean(),1))
    prev=x
    if i>=a+k*(b-a)/13:
       pos=(k%7*180,(j*2+k//7)*94);board.paste(f.to_image(width=180,height=94),pos);d.text(pos,str(i),stroke_width=2,stroke_fill='black');k+=1
    if i>=b:break
board.save('review/shots.jpg',quality=92)
