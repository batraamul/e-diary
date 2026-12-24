"""shapes joined smoothly (a signed distance field), evaluated by ./sdf, made into meshes by marching cubes"""
import numpy as np, subprocess, os, math
from math import sin,cos,pi,radians as rad
D=os.path.dirname(os.path.abspath(__file__)); EYE=np.eye(3)
def rot(rx=0,ry=0,rz=0):
    a,b,c=map(rad,(rx,ry,rz)); X=np.array([[1,0,0],[0,cos(a),-sin(a)],[0,sin(a),cos(a)]]); Y=np.array([[cos(b),0,sin(b)],[0,1,0],[-sin(b),0,cos(b)]]); Z=np.array([[cos(c),-sin(c),0],[sin(c),cos(c),0],[0,0,1]]); return Z@Y@X
class G:
    def __init__(s): s.L=[]; s.lo=np.full(3,1e9); s.hi=np.full(3,-1e9); s.M=None
    def _add(s,op,t,k,c,br,p):
        c=np.array(c,float); s.L.append((op,t,k,*c,br,p))
        if op==0 and br>0: s.lo=np.minimum(s.lo,c-br); s.hi=np.maximum(s.hi,c+br)
        return s
    def _t(s,c,R): return (s.M[0]@np.array(c,float)*s.M[2]+s.M[1], s.M[0]@R, s.M[2]) if s.M else (np.array(c,float),R,1)
    def ell(s,c,r,k=0,R=EYE,op=0): c,R,q=s._t(c,R); r=np.array(r,float)*q; return s._add(op,0,k*q,c,max(r)*1.02,[*c,*r,*R.T.flatten()])
    def cone(s,a,b,ra,rb=None,k=0,op=0): a,_,q=s._t(a,EYE); b,_,_=s._t(b,EYE); rb=ra if rb is None else rb; ra*=q; rb*=q; return s._add(op,1,k*q,(a+b)/2,np.linalg.norm(a-b)/2+max(ra,rb),[*a,*b,ra,rb])
    def chain(s,P,r,k=0,op=0): r=r if hasattr(r,'__len__') else [r]*len(P); [s.cone(P[i],P[i+1],r[i],r[i+1],k if i==0 else max(k*.25,min(r[i],r[i+1])*.35),op) for i in range(len(P)-1)]; return s
    def torus(s,c,Rr,r,k=0,R=EYE,amp=0,n=0,m=0,op=0): c,R,q=s._t(c,R); return s._add(op,2,k*q,c,(Rr+r*(1+amp))*q,[*c,Rr*q,r*q,amp,*R.T.flatten(),n,m])
    def box(s,c,h,rr=.02,k=0,R=EYE,op=0): c,R,q=s._t(c,R); h=np.array(h,float)*q; return s._add(op,3,k*q,c,float(np.linalg.norm(h)),[*c,*h,*R.T.flatten(),rr*q])
    def cut(s,n,d,k=0): n=np.array(n,float); n/=np.linalg.norm(n); return s._add(2,4,k,(0,0,0),0,[*n,d])     # keeps the side where n·p < d
    def sub(s,f,*a,**k): return getattr(s,f)(*a,op=1,**k)
    def grid(s,h,pad=.03):
        lo=s.lo-pad; n=np.ceil((s.hi+pad-lo)/h).astype(int)+1; t='%s/_%d'%(D,os.getpid()); open(t,'w').write('%d\n'%len(s.L)+'\n'.join(' '.join('%d'%v if i<2 else '%.6g'%v for i,v in enumerate(q[:7]))+' %d '%len(q[7])+' '.join('%.6g'%v for v in q[7]) for q in s.L))
        subprocess.check_call([D+'/sdf',t,t+'r',*map(str,n),*('%.7g'%v for v in lo),'%.7g'%h]); a=np.fromfile(t+'r',np.float32).reshape(n[2],n[1],n[0]); os.remove(t); os.remove(t+'r'); return a,lo,h
    def mesh(s,h,pad=.03):
        from skimage.measure import marching_cubes
        a,lo,h=s.grid(h,pad); v,f,nn,_=marching_cubes(a,0); return (v[:,::-1]*h+lo).astype(np.float32),f[:,::-1].astype(np.int32)
def bez(P,n=16):      # a smooth curve through the points (Catmull–Rom)
    P=[np.array(p,float) for p in P]; Q=[2*P[0]-P[1]]+P+[2*P[-1]-P[-2]]; out=[]
    for i in range(1,len(Q)-2):
        a,b,c,d=Q[i-1:i+3]
        for j in range(n): t=j/n; out.append(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    return out+[P[-1]]
