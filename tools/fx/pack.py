import sys
if '--flag' in sys.argv:      # the national flag to its proportions: 3:2, a 24-spoke navy Chakra
    from PIL import Image, ImageDraw; import math
    W,H=1800,1200; i=Image.new('RGB',(W,H),'#ff671f'); d=ImageDraw.Draw(i); d.rectangle((0,400,W,800),fill='#ffffff'); d.rectangle((0,800,W,H),fill='#046a38'); cx,cy,r,c=900,600,150,'#06038d'
    d.ellipse((cx-r,cy-r,cx+r,cy+r),outline=c,width=16); d.ellipse((cx-28,cy-28,cx+28,cy+28),fill=c)
    for k in range(24):
        a=math.radians(k*15); p=lambda R_,o:(cx+R_*math.cos(a+o),cy+R_*math.sin(a+o)); d.polygon([p(20,0),p(75,.055),p(140,0),p(75,-.055)],fill=c)
    i.save('flag.png'); sys.exit()
import glob,os,json,shutil,numpy as np; from PIL import Image
E=os.environ.get('EDIARY') or os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..'); FX={}
def sheet(folder,W,name,q):
    I={}; M={}
    for f in sorted(glob.glob(folder+'/*.png')):
        n=os.path.basename(f)[:-4]; a=Image.open(f).convert('RGBA')
        if n=='crescent':      # only the lit part
            k=np.asarray(a).astype(float); l=k[...,:3].max(-1); al=np.clip((l-26)/70,0,1)*k[...,3]; k[...,:3]=np.clip(k[...,:3]*1.25,0,255); k[...,3]=al; a=Image.fromarray(k.astype('uint8'))
        if n=='moon': k=np.asarray(a).astype(float); k[...,:3]=np.clip(k[...,:3]*[1.12,1.09,1.0]+14,0,255); a=Image.fromarray(k.astype('uint8'))
        if n=='frame':         # Raja Ravi Varma's Saraswati (1896, public domain) in the gold frame
            d=json.load(open(f[:-4]+'.json')); (x0,y0),(x1,y1)=[(q[0]*a.width,q[1]*a.height) for q in(d['m']['a'],d['m']['b'])]; P=Image.open('saraswati.jpg').convert('RGB'); w,h=round(x1-x0)+8,round(y1-y0)+8; k=P.width*h/w; P=P.crop((0,max(0,P.height-k-18),P.width,P.height-18)).resize((w,h),Image.LANCZOS); B=Image.new('RGBA',a.size,(0,0,0,0)); B.paste(P,(round(x0)-4,round(y0)-4)); a=Image.alpha_composite(B,a)
        b=a.getbbox(); I[n]=a.crop(b); j=f[:-4]+'.json'
        if os.path.exists(j): d=json.load(open(j)); M[n]={k:[round((x*d['px'][0]-b[0])/I[n].width,3),round((y*d['px'][1]-b[1])/I[n].height,3)] for k,(x,y) in d['m'].items()}
    S={}; x=y=h=0; pos=[]
    for n in sorted(I,key=lambda n:-I[n].height):
        a=I[n]; w,k=a.width+4,a.height+4
        if x+w>W: x=0; y+=h; h=0
        pos.append((n,x+2,y+2)); x+=w; h=max(h,k)
    H=y+h; A=Image.new('RGBA',(W,H),(0,0,0,0))
    for n,x,y in pos: A.paste(I[n],(x,y)); S[n]=[x,y,I[n].width,I[n].height]
    p=os.path.join(E,'icons',name); A.save(p,quality=q,alpha_quality=92,method=6); print(name,W,H,len(S),os.path.getsize(p)//1024,'KB')
    js=lambda o: json.dumps(dict(sorted(o.items())),separators=(',',':'))
    return "{ w: %d, h: %d, src: 'icons/%s', s: %s%s }"%(W,H,name,js(S).replace('],','],\n'),(', m: '+js(M).replace('},','},\n')) if M else '')
open(os.path.join(E,'js','fxatlas.js'),'w').write("""/* E-Diary — where each picture sits in icons/fx.webp (ED.FXA) icons/forces.webp (ED.FXB),
   icons/basant.webp (ED.FXC) and icons/drones.webp (ED.FXD, the machines of js/drone3d.js): name: [x, y, width, height];
   m: named points on a picture (muzzle, exhaust, rotor hub…) as parts of its width and height. Made by the diary's own
   3D models (tools/fx, rendered in Blender); the painting of Maa Saraswati is Raja Ravi Varma's (1896, public domain). Used by js/celebrate.js. */
window.ED = window.ED || {};
ED.FXA = %s;
ED.FXB = %s;
ED.FXC = %s;
ED.FXD = %s;
"""%(sheet('out',1600,'fx.webp',86),sheet('outf',1600,'forces.webp',88),sheet('outb',1600,'basant.webp',88),sheet('outd',1300,'drones.webp',86)))
