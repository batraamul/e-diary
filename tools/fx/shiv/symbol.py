"""the signs of Mahadev as points of light — trishul, damru, crescent, a ring of 108 beads (no figure): python symbol.py → symbol.json"""
import sys,json,base64; from rm import *; import numpy as np
from sculpt import bez
reset(); M=mats(); R_=np.random.RandomState(4); CLS={'gold':2,'wood':5,'drum':3,'cord':3,'red':4,'moon':3}
M={k:mat('#ffffff') for k in CLS}; [setattr(m,'name',k) for k,m in M.items()]; g=M['gold']
trident(g,None,3.62,1.95); damru(M,(0,-.13,1.45),0,62,2.5)
for P in([(0,-.05,1.98),(.17,-.17,1.88),(.25,-.18,1.55),(.18,-.14,1.22),(.27,-.12,.88)],[(0,-.05,1.98),(-.13,-.17,1.82),(-.23,-.16,1.50),(-.15,-.12,1.16),(-.22,-.10,.95)]):
    B=bez(P,8); n=len(B); surf(lambda u,v:(lambda p:(p[0]+(u-.5)*.13*(1+.25*sin(v*9)),p[1]+.03*sin(u*6+v*11),p[2]))(B[min(n-1,int(v*(n-1)))]),M['red'],6,n-1)
# the crescent, a cup that holds the trishul: between two circles, a little thick
CZ=2.55; V=[];Fc=[]; nn=70
for i in range(nn+1):
    a=-pi/2+(i/nn-.5)*2*1.669; o=(1.02*cos(a),1.02*sin(a)); b=-pi/2+(i/nn-.5)*2*1.348; w=(1.0408*cos(b),.33+1.0408*sin(b)); [V.append((x,y,CZ+z)) for (x,z) in(o,w) for y in(-.045,.045)]
for i in range(nn): k=4*i; Fc+=[(k,k+4,k+6,k+2),(k+1,k+3,k+7,k+5),(k,k+1,k+5,k+4),(k+2,k+6,k+7,k+3)]
mesh(V,Fc,M['moon'],smooth=False)
bpy.context.view_layer.update(); dg=bpy.context.evaluated_depsgraph_get(); P=[];C=[];S_=[]; L=np.array((-.45,-.72,.55)); L/=np.linalg.norm(L); T_={}
for o in bpy.context.scene.collection.objects:
    if o.type not in('MESH','CURVE'): continue
    e=o.evaluated_get(dg); me=e.to_mesh(); me.calc_loop_triangles(); v=np.array([tuple(e.matrix_world@q.co) for q in me.vertices]); f=np.array([t.vertices[:] for t in me.loop_triangles]); nm=(o.material_slots[0].material.name if o.material_slots else 'gold').split('.')[0]; T_.setdefault(nm,[]).append((v,f)); e.to_mesh_clear()
def samp(L_,n,rad_,cl):
    a=np.concatenate([v[f[:,0]] for v,f in L_]); b=np.concatenate([v[f[:,1]] for v,f in L_]); c=np.concatenate([v[f[:,2]] for v,f in L_]); q=np.cross(b-a,c-a); A=np.linalg.norm(q,axis=1); i=R_.choice(len(a),n*16,p=A/A.sum()); r1=np.sqrt(R_.rand(len(i)))[:,None]; r2=R_.rand(len(i))[:,None]; p=a[i]*(1-r1)+b[i]*r1*(1-r2)+c[i]*r1*r2; q=q[i]/A[i][:,None]; G_={}; out=[]
    for k in range(len(p)):
        g_=tuple(np.floor(p[k]/rad_).astype(int)); near=[o for dx in(-1,0,1) for dy in(-1,0,1) for dz in(-1,0,1) for o in G_.get((g_[0]+dx,g_[1]+dy,g_[2]+dz),())]
        if near and (((p[near]-p[k])**2).sum(1)<rad_*rad_).any(): continue
        G_.setdefault(g_,[]).append(k); out.append(k)
        if len(out)>=n: break
    P.append(p[out]); C.append(np.full(len(out),cl)); S_.append(np.clip(.5+.5*np.abs(q[out]@L),.3,1)); print(cl,len(out))
samp(T_['gold'],1150,.028,2); samp(T_['moon'],760,.034,3); samp(T_['wood'],240,.036,5); samp(T_['drum']+T_['cord'],260,.030,3); samp(T_['red'],260,.036,4)
def line(p,n,cl,sh): P.append(np.array(p)); C.append(np.full(len(p),cl)); S_.append(np.full(len(p),sh))
RZ=2.62; RR=1.58      # 108 beads, each a small ring of points round a bright one
for i in range(108): a=2*pi*i/108; c=np.array((RR*sin(a),0,RZ+RR*cos(a))); line([c],1,2,1); u=np.array((sin(a),0,cos(a))); w=np.array((0,1,0)); w2=np.array((cos(a),0,-sin(a))); line([c+.034*(u*cos(t)+w2*sin(t)) for t in(0,1.57,3.14,4.71)],4,1,.8)
P=np.concatenate(P); C=np.concatenate(C).astype(int); S_=np.concatenate(S_); P[:,2]-=2.62; print(len(P),P.min(0),P.max(0)); i=np.argsort(C,kind='stable'); P=P[i];C=C[i];S_=S_[i]
json.dump({'n':len(P),'xyz':base64.b64encode(np.round(np.clip(P,-3.2,3.2)*10000).astype('<i2').tobytes()).decode(),'c':base64.b64encode((C*32+np.round(S_*31).astype(int)).astype(np.uint8).tobytes()).decode()},open('symbol.json','w'))
from PIL import Image; W=640; A=np.zeros((W,W,3)); K=np.array([(150,200,255),(150,175,235),(255,205,110),(255,255,255),(255,90,60),(255,160,70)])
for p,c,sh in zip(P,C,S_): x=int(W*.5+p[0]*W*.2); y=int(W*.42-p[2]*W*.2); A[max(0,y):y+2,x:x+2]+=K[c]*sh
Image.fromarray(np.clip(A,0,255).astype(np.uint8)).save('t.png')
