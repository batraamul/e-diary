"""packs the pictures of the Shiv shows → icons/*.webp, js/fxatlas4.js (the sheet) and js/shivdata.js (points of the places, level lines, points of light)"""
import glob,os,json; from PIL import Image, ImageDraw, ImageFilter
import numpy as np
HERE=os.path.dirname(os.path.abspath(__file__)); os.chdir(HERE); E=os.environ.get('EDIARY') or os.path.join(HERE,'..','..','..'); J=lambda f: json.load(open(f)); q=lambda n:os.path.join(E,'icons',n+'.webp')
def save(im,n,ql=76,aq=88): im.save(q(n),quality=ql,alpha_quality=aq,method=6); print(n,im.size,os.path.getsize(q(n))//1024,'KB')
P={}; first=lambda *a: next((f for f in a if os.path.exists(f)),None)
for f,n,k in(('p_hall','trinetra-hall','hall'),('p_mdesk','sealed-file','desk'),('p_mfile','open-file',None)): im=Image.open(first(f+'.png',f+'_q.png')).convert('RGB').resize((1500,940),Image.LANCZOS); save(im,n,74); P.update({k:J(f+'.json')} if k else {})
for f,n,k in(('p_cave','tapasya-cave','cave'),('k_night','kailash-night',None),('k_dawn','kailash-dawn',None)): im=Image.open(first(f+'.png',f+'_q.png')).convert('RGBA').resize((1500,940),Image.LANCZOS); save(im,n,74); P.update({k:J(f+'.json')} if k else {})
I={}
k=Image.open(first('k_dawn.png','k_dawn_q.png')).convert('RGBA').resize((1500,940),Image.LANCZOS).crop((360,330,1140,850)); z=np.array(k).astype(float); yy,xx=np.mgrid[0:520,0:780]; m=np.clip((1-((xx-390)/390)**2-np.clip((yy-300)/215,0,1)**2)/.30,0,1); z[...,3]*=m; I['kail']=Image.fromarray(z.astype(np.uint8)).resize((330,220),Image.LANCZOS)
mk={}
for f in sorted(glob.glob('outs/*.png')):
    n=os.path.basename(f)[:-4]; a=Image.open(f).convert('RGBA'); bb=a.getbbox(); a=a.crop(bb); I[n]=a; g=f[:-4]+'.json'
    if os.path.exists(g): o=J(g); mk[n]={x:[round((v[0]*o['px'][0]-bb[0])/a.width,4),round((v[1]*o['px'][1]-bb[1])/a.height,4)] for x,v in o['m'].items()}
W=1120; S={}; x=y=h=0; pos=[]
for n in sorted(I,key=lambda n:-I[n].height):
    a=I[n]; w,kk=a.width+4,a.height+4
    if x+w>W: x=0; y+=h; h=0
    pos.append((n,x+2,y+2)); x+=w; h=max(h,kk)
H=y+h; A=Image.new('RGBA',(W,H),(0,0,0,0))
for n,x,y in pos: A.paste(I[n],(x,y)); S[n]=[x,y,I[n].width,I[n].height]
save(A,'shiv',84); js=lambda o: json.dumps(dict(sorted(o.items())),separators=(',',':'))
open(os.path.join(E,'js','fxatlas4.js'),'w').write("""/* E-Diary — where each picture sits in icons/shiv.webp (ED.FXG): name: [x, y, width, height]; m: named points as parts of the width and
   height. Made by the diary's own 3D models (tools/fx/shiv, Blender). Used by js/celebrate.js, js/shiv.js. */
window.ED = window.ED || {};
ED.FXG = { w: %d, h: %d, src: 'icons/shiv.webp', s: %s, m: %s };
"""%(W,H,js(S).replace('],','],\n'),js(mk)))
c=J('k_marks.json'); B36=lambda v:np.base_repr(min(1295,max(0,int(v))),36).lower().rjust(2,'0'); K=[[z,''.join(B36(a)+B36(b) for a,b in r)] for z,r in c['c'] if len(r)>7]; p=J('symbol.json')
open(os.path.join(E,'js','shivdata.js'),'w').write("""/* E-Diary — numbers for js/shiv.js, made by tools/fx/shiv/pack4.py: ED.SHIV = { p: points of the places as parts of the picture, k: Kailash
   (its summit, its shore, its level lines: [height, x and y in base 36, two letters each]), s: the signs — trishul, damru, crescent, 108 beads —
   as points of light (x, y, z · 10000 as 16-bit numbers; class · 32 + shade) }. Fetched only when one of the shows plays. */
ED.SHIV = { p: %s,
  k: { top: %s, shore: %s, c: %s },
  s: { n: %d, xyz: '%s', c: '%s' } };
"""%(js(P),json.dumps(c['top']),c['shore'],json.dumps(K,separators=(',',':')),p['n'],p['xyz'],p['c'])); print('shivdata',os.path.getsize(os.path.join(E,'js','shivdata.js'))//1024,'KB',len(K))
