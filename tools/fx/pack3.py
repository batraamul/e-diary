"""packs oute (made by education.py) -> icons/study.webp, the five places, and js/fxatlas3.js"""
import glob,os,json; from PIL import Image
E=os.environ.get('EDIARY') or os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..'); PL={'desk':'study-desk','library':'library','board':'boardroom','office':'office','stairs':'stairs'}; I={}; P={}
for f in sorted(glob.glob('oute/*.png')):
    n=os.path.basename(f)[:-4]
    if n in PL:
        q=os.path.join(E,'icons',PL[n]+'.webp'); Image.open(f).convert('RGB').save(q,quality=74,method=6); print(PL[n],os.path.getsize(q)//1024,'KB'); P[n]=json.load(open(f[:-4]+'.json')); continue
    a=Image.open(f).convert('RGBA'); I[n]=a.crop(a.getbbox())
W=900; S={}; x=y=h=0; pos=[]
for n in sorted(I,key=lambda n:-I[n].height):
    a=I[n]; w,k=a.width+4,a.height+4
    if x+w>W: x=0; y+=h; h=0
    pos.append((n,x+2,y+2)); x+=w; h=max(h,k)
H=y+h; A=Image.new('RGBA',(W,H),(0,0,0,0))
for n,x,y in pos: A.paste(I[n],(x,y)); S[n]=[x,y,I[n].width,I[n].height]
p=os.path.join(E,'icons','study.webp'); A.save(p,quality=82,alpha_quality=85,method=6); print('study.webp',W,H,len(S),os.path.getsize(p)//1024,'KB')
js=lambda o: json.dumps(dict(sorted(o.items())),separators=(',',':'))
open(os.path.join(E,'js','fxatlas3.js'),'w').write("""/* E-Diary — where each picture sits in icons/study.webp (ED.FXF): name: [x, y, width, height]; p: points of the five places (the pages of
   the notebook, the name plates, the steps…) as parts of the picture. Made by tools/fx/education.py (Blender). Used by js/celebrate.js, js/education.js. */
window.ED = window.ED || {};
ED.FXF = { w: %d, h: %d, src: 'icons/study.webp', s: %s, m: {}, p: %s };
"""%(W,H,js(S).replace('],','],\n'),js(P)))
