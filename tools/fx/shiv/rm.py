"""tools for the pictures of the Shiv shows: meshes from arrays, the trident, the drum, the beads"""
import sys,os; sys.path.insert(0,'..'); import numpy as np, lib; from lib import *; import advanced as AD; from advanced import area,cam
def meshnp(v,f,m,cols=None):
    me=bpy.data.meshes.new('x'); me.vertices.add(len(v)); me.vertices.foreach_set('co',v.ravel()); me.loops.add(f.size); me.loops.foreach_set('vertex_index',f.ravel()); me.polygons.add(len(f)); me.polygons.foreach_set('loop_start',np.arange(0,f.size,3)); me.polygons.foreach_set('loop_total',np.full(len(f),3)); me.materials.append(m); me.update(calc_edges=True); me.polygons.foreach_set('use_smooth',[True]*len(f))
    if cols is not None: a=me.color_attributes.new('Col','FLOAT_COLOR','POINT'); a.data.foreach_set('color',cols.astype(np.float32).ravel())
    return link(bpy.data.objects.new('x',me))
def vcol(rough=.5,**k):
    m=mat('#ffffff',rough,**k); N=m.node_tree.nodes; a=N.new('ShaderNodeVertexColor'); a.layer_name='Col'; m.node_tree.links.new(a.outputs[0],N['Principled BSDF'].inputs['Base Color']); return m
def bead(m,seg=14):
    o=ball(1,(0,0,0),m,seg=seg); return o
def trident(m,rd,h=2.6,s=1):
    """stands at the origin, points up; returns the three points"""
    tube([(0,0,0),(0,0,h-.62*s)],.021*s,m); [lay2(P,m,(0,0,z)) for P,z in(([(0,-.03),(.03,-.02),(.036,0),(.03,.02),(0,.03)],h-.95*s),([(0,-.05),(.03,-.045),(.05,-.02),(.055,0),(.05,.02),(.03,.045),(0,.05)],h-.62*s),([(0,-.02),(.034,-.01),(.034,.01),(0,.02)],h-.72*s))]
    P=[(0,0,h-.62*s),(0,0,h-.3*s)]; tube(P,.018*s,m); blade(m,(0,0,h-.33*s),0,.33*s,.062*s)
    for q in(-1,1):
        C=[(0,0,-.60),(.07,0,-.585),(.15,0,-.54),(.205,0,-.455),(.215,0,-.36),(.195,0,-.27)]; C=[(q*x*s,y,h+z*s) for x,y,z in C]; import numpy as np; from sculpt import bez; B=[tuple(p) for p in bez(C,6)]; tube(B,.0165*s,m,[1.25-.35*i/(len(B)-1) for i in range(len(B))]); blade(m,(q*.197*s,0,h-.285*s),q*-7,.25*s,.05*s); tube([tuple(p) for p in bez([(q*.12*s,0,h-.565*s),(q*.17*s,0,h-.60*s),(q*.20*s,0,h-.56*s),(q*.175*s,0,h-.535*s)],5)],.008*s,m)
def lay2(P,m,at,n=28): o=lathe(P,m,n); o.location=at; return o
def blade(m,at,tilt,L,W):
    V=[];F=[]; n=18
    for i in range(n+1):
        t=i/n; w=W*(sin(pi*min(1,t*1.18+.02))**.8 if t<.62 else (1-t)/.38*sin(pi*(.62*1.18+.02))**.8)*.5+.0006; d=.016*(1-t*.8); V+=[(-w,0,L*t),(0,-d,L*t),(w,0,L*t),(0,d,L*t)]
    for i in range(n): a=4*i; F+=[(a+j,a+(j+1)%4,a+4+(j+1)%4,a+4+j) for j in range(4)]
    o=mesh(V,F,m,smooth=False); o.matrix_world=T(at)@Ry(tilt); return o
def damru(M,at,rx=0,ry=0,s=1):
    k=len(bpy.context.scene.collection.objects); lathe([(.0,-.115),(.088,-.115),(.092,-.10),(.075,-.075),(.03,-.012),(.026,0),(.03,.012),(.075,.075),(.092,.10),(.088,.115),(0,.115)],M['wood'],40); [lathe([(0,q*.117),(.084,q*.117)],M['drum'],40) for q in(-1,1)]; [tube([(.09*cos(a),.09*sin(a),q*.1) for a in [2*pi*i/40 for i in range(40)]],.006,M['gold'],cyc=True) for q in(-1,1)]; [tube([(.09*cos(a),.09*sin(a),-.1),(.03*cos(a+.2),.03*sin(a+.2),0),(.09*cos(a+.4),.09*sin(a+.4),.1)],.0028,M['cord']) for a in [2*pi*i/12 for i in range(12)]]; [tube([(.032*cos(a),.032*sin(a),0) for a in [2*pi*i/24 for i in range(24)]],.008,M['red'],cyc=True)]
    import defence as DF; o=DF.group_from(k); o.matrix_world=T(at)@Ry(ry)@Rx(rx)@S(s); return o
def mats(): return {'wood':mat('#5a2a14',.35,coat=.4),'drum':mat('#efe0c0',.6),'gold':mat('#e8b23a',.24,metal=1),'cord':mat('#e9d8b0',.7),'red':mat('#b01d22',.7),'bead':mat('#6e3018',.55,col2='#9a4a26',nscale=9,bump=.9,bscale=16),'steel':mat('#c9d3df',.22,metal=1)}
