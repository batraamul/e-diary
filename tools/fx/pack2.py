"""packs outr (made by defence.py) → icons/defence.webp + icons/hangar.webp, icons/hangar2.webp, icons/peaks.webp and js/fxatlas2.js"""
import glob,os,json; from PIL import Image
E=os.environ.get('EDIARY') or os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..'); I={}; M={}
for f in sorted(glob.glob('outr/*.png')):
    n=os.path.basename(f)[:-4]
    if n.startswith('hangar'): continue
    a=Image.open(f).convert('RGBA'); b=a.getbbox(); I[n]=a.crop(b); z={'detector':.72,'qfridge':.86}.get(n,1); I[n]=I[n].resize((round(I[n].width*z),round(I[n].height*z)),3) if z<1 else I[n]; j=f[:-4]+'.json'
    if os.path.exists(j): d=json.load(open(j)); M[n]={k:[round((x*d['px'][0]-b[0])/(b[2]-b[0]),3),round((y*d['px'][1]-b[1])/(b[3]-b[1]),3)] for k,(x,y) in d['m'].items()}
W=1700; S={}; x=y=h=0; pos=[]
for n in sorted(I,key=lambda n:-I[n].height):
    a=I[n]; w,k=a.width+4,a.height+4
    if x+w>W: x=0; y+=h; h=0
    pos.append((n,x+2,y+2)); x+=w; h=max(h,k)
H=y+h; A=Image.new('RGBA',(W,H),(0,0,0,0))
for n,x,y in pos: A.paste(I[n],(x,y)); S[n]=[x,y,I[n].width,I[n].height]
p=os.path.join(E,'icons','defence.webp'); A.save(p,quality=80,alpha_quality=80,method=6); print('defence.webp',W,H,len(S),os.path.getsize(p)//1024,'KB')
for a,b in(('n','hangar'),('d','hangar2'),('peaks','peaks'),('dc','datacentre'),('tokamak','fusion')):
    f='outr/hangar_%s.png'%a
    if os.path.exists(f): q=os.path.join(E,'icons',b+'.webp'); im=Image.open(f); (im if a in('n','d','peaks') else im.convert('RGB')).save(q,quality=74,alpha_quality=80,method=6); print(b,os.path.getsize(q)//1024,'KB')
js=lambda o: json.dumps(dict(sorted(o.items())),separators=(',',':'))
open(os.path.join(E,'js','fxatlas2.js'),'w').write("""/* E-Diary — where each picture sits in icons/defence.webp (ED.FXE): name: [x, y, width, height]; m: named points as parts of the
   width and height. Made by the diary's own 3D models (tools/fx/defence.py, rendered in Blender). Used by js/celebrate.js. */
window.ED = window.ED || {};
ED.FXE = { w: %d, h: %d, src: 'icons/defence.webp', s: %s, m: %s };
"""%(W,H,js(S).replace('],','],\n'),js(M).replace('},','},\n')))
