import sys
if '--flag' in sys.argv:      # the national flag to its proportions: 3:2, a 24-spoke navy Chakra
    from PIL import Image, ImageDraw; import math
    W,H=1800,1200; i=Image.new('RGB',(W,H),'#ff671f'); d=ImageDraw.Draw(i); d.rectangle((0,400,W,800),fill='#ffffff'); d.rectangle((0,800,W,H),fill='#046a38'); cx,cy,r,c=900,600,150,'#06038d'
    d.ellipse((cx-r,cy-r,cx+r,cy+r),outline=c,width=16); d.ellipse((cx-28,cy-28,cx+28,cy+28),fill=c)
    for k in range(24):
        a=math.radians(k*15); p=lambda R_,o:(cx+R_*math.cos(a+o),cy+R_*math.sin(a+o)); d.polygon([p(20,0),p(75,.055),p(140,0),p(75,-.055)],fill=c)
    i.save('flag.png'); sys.exit()
import glob,os,json,numpy as np; from PIL import Image
I={}
for f in sorted(glob.glob('out/*.png')):
    n=os.path.basename(f)[:-4]; a=Image.open(f).convert('RGBA')
    if n=='crescent':
        q=np.asarray(a).astype(float); l=q[...,:3].max(-1); al=np.clip((l-26)/70,0,1)*q[...,3]; q[...,:3]=np.clip(q[...,:3]*1.25,0,255); q[...,3]=al; a=Image.fromarray(q.astype('uint8'))
    if n=='moon': q=np.asarray(a).astype(float); q[...,:3]=np.clip(q[...,:3]*[1.12,1.09,1.0]+14,0,255); a=Image.fromarray(q.astype('uint8'))
    I[n]=a.crop(a.getbbox())
W=1600; S={}; x=y=h=0; pos=[]
for n in sorted(I,key=lambda n:-I[n].height):
    a=I[n]; w,k=a.width+4,a.height+4
    if x+w>W: x=0; y+=h; h=0
    pos.append((n,x+2,y+2)); x+=w; h=max(h,k)
H=y+h; A=Image.new('RGBA',(W,H),(0,0,0,0))
for n,x,y in pos: A.paste(I[n],(x,y)); S[n]=[x,y,I[n].width,I[n].height]
A.save('fx.webp',quality=86,alpha_quality=92,method=6); print(W,H,len(S),os.path.getsize('fx.webp')//1024,'KB')
E=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','')
import shutil; shutil.copy('fx.webp',E+'icons/fx.webp')
open(E+'js/fxatlas.js','w').write("/* E-Diary — where each picture sits in icons/fx.webp: name: [x, y, width, height]. Made by the diary's own 3D models\n   (rendered in Blender; no photographs, nothing downloaded). Used by js/celebrate.js. */\nwindow.ED = window.ED || {};\nED.FXA = { w: %d, h: %d, src: 'icons/fx.webp', s: %s };\n"%(W,H,json.dumps(dict(sorted(S.items())),separators=(',',':')).replace('],','],\n')))
