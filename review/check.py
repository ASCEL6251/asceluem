import sys,pathlib
sys.path.insert(0,'review/lib')
import av,numpy as np
from PIL import Image,ImageDraw
file=next((pathlib.Path.home()/'Downloads').glob('university-of-engineering*mp4'))
c=av.open(str(file));v=c.streams.video[0];v.thread_type='AUTO'
if __name__=='__main__':
 print(v,v.frames,v.average_rate,c.duration/1e6,c.streams.audio,flush=True)
 cuts=[];t=0
 for i,f in enumerate(c.decode(v)):
    x=f.to_ndarray(width=96,height=54,format='gray').astype(float)
    if i and abs(x-prev).mean()>17:cuts.append(i)
    prev=x
    if f.time>=t:
        n=t//2
        if n%72==0:board=Image.new('RGB',(1200,1344));d=ImageDraw.Draw(board)
        pos=(n%6*200,n%72//6*112)
        board.paste(f.to_image(width=200,height=112),pos);d.text(pos,str(i),stroke_width=2,stroke_fill='black')
        t+=2
        if n%72==71: board.save(f'review/{n//72}.jpg',quality=90)
 board.save(f'review/{n//72}.jpg',quality=90)
 print(cuts)
