import bpy, math, random, os
from math import sin, cos, pi, radians as rad
from mathutils import Vector, Matrix, Euler
OUT='out'; os.makedirs(OUT,exist_ok=True)
def rgb(h):
    h=h.lstrip('#'); f=lambda c:(c/12.92 if c<=.04045 else ((c+.055)/1.055)**2.4)
    return tuple(f(int(h[i:i+2],16)/255) for i in (0,2,4))+(1,)
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True); s=bpy.context.scene
    s.render.engine='CYCLES'; s.cycles.samples=56; s.cycles.use_denoising=True; s.cycles.max_bounces=6
    s.render.film_transparent=True; s.view_settings.view_transform='Standard'; s.view_settings.look='None'
    s.render.image_settings.file_format='PNG'; s.render.image_settings.color_mode='RGBA'
    w=bpy.data.worlds.new('w'); s.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.9,.95,1,1); w.node_tree.nodes['Background'].inputs[1].default_value=.34
    def area(loc,e,size,col):
        l=bpy.data.lights.new('a','AREA'); l.energy=e; l.size=size; l.color=col; o=bpy.data.objects.new('a',l); o.location=loc; o.rotation_euler=(-Vector(loc)).to_track_quat('-Z','Y').to_euler(); s.collection.objects.link(o)
    area((-3.2,-4,5),420,1.8,(1,.95,.86)); area((4,-1.5,1.5),70,3,(.85,.92,1)); area((2,4,4),190,2,(1,.97,.92))
def mat(col,rough=.5,metal=0,col2=None,nscale=6,bump=0,bscale=20,grad=None,ss=0,coat=0,trans=0,emit=None,es=0,sheen=0,alpha=1,ior=1.45,spec=.5,mix=.5,wave=None):
    """col2: noise mix; grad: [(pos,hex)..] along UV v; wave: (scale,hex,axis) bands"""
    m=bpy.data.materials.new('m'); m.use_nodes=True; nt=m.node_tree; N=nt.nodes; L=nt.links; b=N['Principled BSDF']; I=b.inputs
    I['Base Color'].default_value=rgb(col); I['Roughness'].default_value=rough; I['Metallic'].default_value=metal; I['IOR'].default_value=ior; I['Specular IOR Level'].default_value=spec
    I['Subsurface Weight'].default_value=ss; I['Subsurface Radius'].default_value=(.3,.15,.08); I['Subsurface Scale'].default_value=.3
    I['Coat Weight'].default_value=coat; I['Coat Roughness'].default_value=.05; I['Transmission Weight'].default_value=trans; I['Alpha'].default_value=alpha; I['Sheen Weight'].default_value=sheen
    if emit: I['Emission Color'].default_value=rgb(emit); I['Emission Strength'].default_value=es
    src=None
    if grad:
        uv=N.new('ShaderNodeUVMap'); sp=N.new('ShaderNodeSeparateXYZ'); r=N.new('ShaderNodeValToRGB'); L.new(uv.outputs[0],sp.inputs[0]); L.new(sp.outputs[1],r.inputs[0])
        e=r.color_ramp.elements
        while len(e)<len(grad): e.new(.5)
        for x,(p,h) in zip(e,grad): x.position=p; x.color=rgb(h)
        src=r.outputs[0]
    tc=N.new('ShaderNodeTexCoord')
    if col2:
        n=N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=nscale; n.inputs['Detail'].default_value=5; L.new(tc.outputs['Object'],n.inputs['Vector'])
        r=N.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position=mix-.15; r.color_ramp.elements[1].position=mix+.15; L.new(n.outputs[0],r.inputs[0])
        x=N.new('ShaderNodeMix'); x.data_type='RGBA'; L.new(r.outputs[0],x.inputs[0])
        if src: L.new(src,x.inputs[6])
        else: x.inputs[6].default_value=rgb(col)
        x.inputs[7].default_value=rgb(col2); src=x.outputs[2]
    if src:
        L.new(src,I['Base Color'])
        if emit=='self': pass
    if bump:
        n=N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=bscale; n.inputs['Detail'].default_value=6; L.new(tc.outputs['Object'],n.inputs['Vector'])
        bu=N.new('ShaderNodeBump'); bu.inputs['Strength'].default_value=bump; bu.inputs['Distance'].default_value=.05; L.new(n.outputs[0],bu.inputs['Height']); L.new(bu.outputs[0],I['Normal'])
    return m
GOLD=lambda **k: mat('#f3b52e',rough=.24,metal=1,**k)
def link(o): bpy.context.scene.collection.objects.link(o); return o
def mesh(V,F,m,uv=None,smooth=True):
    me=bpy.data.meshes.new('x'); me.from_pydata(V,[],F); me.materials.append(m)
    if uv:
        l=me.uv_layers.new()
        for p in me.polygons:
            for li,vi in zip(p.loop_indices,p.vertices): l.data[li].uv=uv[vi]
    if smooth: me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
    me.update(); return link(bpy.data.objects.new('x',me))
def surf(fn,m,nu=14,nv=24,thick=0):
    V=[];F=[];uv=[]
    for j in range(nv+1):
        for i in range(nu+1): V.append(fn(i/nu,j/nv)); uv.append((i/nu,j/nv))
    for j in range(nv):
        for i in range(nu): a=j*(nu+1)+i; F.append((a,a+1,a+nu+2,a+nu+1))
    o=mesh(V,F,m,uv)
    if thick: d=o.modifiers.new('s','SOLIDIFY'); d.thickness=thick
    return o
def lathe(P,m,n=72,wob=None):
    V=[];F=[];uv=[];k=len(P)
    for j,(r,z) in enumerate(P):
        for i in range(n): a=2*pi*i/n; q=r*(1+(wob(a,j/(k-1)) if wob else 0)); V.append((q*cos(a),q*sin(a),z)); uv.append((i/n,j/(k-1)))
    for j in range(k-1):
        for i in range(n): b=(i+1)%n; F.append((j*n+i,j*n+b,(j+1)*n+b,(j+1)*n+i))
    return mesh(V,F,m,uv)
def ball(r,loc,m,sc=(1,1,1),seg=32,rot=(0,0,0)):
    o=lathe([(r*sin(pi*i/seg),-r*cos(pi*i/seg)) for i in range(seg+1)],m,seg*2); o.location=loc; o.scale=sc; o.rotation_euler=rot; return o
def tube(P,r,m,radii=None,cyc=False,res=8):
    c=bpy.data.curves.new('c','CURVE'); c.dimensions='3D'; s=c.splines.new('POLY'); s.points.add(len(P)-1)
    for i,p in enumerate(P): s.points[i].co=(*p,1); s.points[i].radius=radii[i] if radii else 1
    s.use_cyclic_u=cyc; c.bevel_depth=r; c.bevel_resolution=res; c.use_fill_caps=True; s.use_smooth=True; c.materials.append(m); return link(bpy.data.objects.new('t',c))
def box(sz,loc,m,bev=.04,rot=(0,0,0)):
    x,y,z=[a/2 for a in sz]; o=mesh([(a*x,b*y,c*z) for a in(-1,1) for b in(-1,1) for c in(-1,1)],[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)],m,smooth=False); o.location=loc; o.rotation_euler=rot
    if bev: d=o.modifiers.new('b','BEVEL'); d.width=bev; d.segments=4
    return o
def text(t,font,size,m,ext=.08,bev=.015,loc=(0,0,0),rot=(pi/2,0,0)):
    c=bpy.data.curves.new('f','FONT'); c.body=t; c.font=bpy.data.fonts.load(os.path.abspath(font)); c.size=size; c.extrude=ext; c.bevel_depth=bev; c.bevel_resolution=3; c.align_x='CENTER'; c.align_y='CENTER'; c.materials.append(m); o=link(bpy.data.objects.new('f',c)); o.location=loc; o.rotation_euler=rot; return o
def dup(o,M): n=o.copy(); n.matrix_world=M; return link(n)
T=Matrix.Translation; Rz=lambda d:Matrix.Rotation(rad(d),4,'Z'); Rx=lambda d:Matrix.Rotation(rad(d),4,'X'); Ry=lambda d:Matrix.Rotation(rad(d),4,'Y'); S=lambda s:Matrix.Scale(s,4)
def petal(L,W,m,shape=lambda v:sin(pi*min(1,v*.92+.08))**.7,cup=.2,curl=.3,ruf=0,seed=0,nu=12,nv=16):
    """a petal lying along +Y from the origin, facing +Z"""
    ph=seed*1.7
    def f(u,v):
        s=2*u-1; w=W*shape(v)/2; e=v*v*ruf
        return (s*w, L*v*(1-.12*abs(curl)*v), cup*W*s*s*(.3+.7*v)+curl*L*v*v+e*sin(s*7+ph)*.5+e*.4*sin(v*9+ph)*s)
    return surf(f,m,nu,nv)
def drop(o): bpy.data.objects.remove(o)
def ring(o,n,pitch,r=0,z=0,off=0,sc=1,jit=0,rnd=random):
    for i in range(n):
        a=360*i/n+off+rnd.uniform(-jit,jit); dup(o,T((0,0,z))@Rz(a)@T((0,r,0))@Rx(pitch+rnd.uniform(-jit,jit)*.6)@S(sc*(1+rnd.uniform(-jit,jit)*.008)))
def group():   # everything that is not a light → parent it for turning
    e=link(bpy.data.objects.new('g',None))
    for o in list(bpy.context.scene.collection.objects):
        if o is not e and o.type in('MESH','CURVE','FONT') and not o.parent: o.parent=e
    return e
MARK={}
def mark(n,p): MARK[n]=Vector(p)
def shot(name,px=160,el=0,view=None,spin=None,py=None,scale=None,samples=None):
    """el: camera elevation in degrees (90 = from the top). fits the camera to the objects"""
    s=bpy.context.scene; g=group()
    if view: g.rotation_euler=Euler([rad(a) for a in view])
    bpy.context.view_layer.update()
    dg=bpy.context.evaluated_depsgraph_get(); R=Matrix.Rotation(rad(90-el),4,'X'); inv=R.inverted(); lo=[9,9,9]; hi=[-9,-9,-9]
    for o in s.collection.objects:
        if o.type in('MESH','CURVE','FONT') and not o.hide_render:
            ev=o.evaluated_get(dg); me=ev.to_mesh()
            for v in me.vertices:
                p=inv@(ev.matrix_world@v.co)
                for i in range(3): lo[i]=min(lo[i],p[i]); hi[i]=max(hi[i],p[i])
            ev.to_mesh_clear()
    w,h=(hi[0]-lo[0])*1.05,(hi[1]-lo[1])*1.05; cx,cy=(hi[0]+lo[0])/2,(hi[1]+lo[1])/2
    c=bpy.data.cameras.new('c'); c.type='ORTHO'; c.ortho_scale=max(w,h); o=bpy.data.objects.new('c',c); s.collection.objects.link(o); s.camera=o
    o.matrix_world=R@T((cx,cy,20)); s.render.resolution_x=max(8,round(px*w/max(w,h))); s.render.resolution_y=max(8,round(px*h/max(w,h)))
    if samples: s.cycles.samples=samples
    if MARK:
        import json; q={}; vw,vh=c.ortho_scale*(w/max(w,h)),c.ortho_scale*(h/max(w,h))
        for k,p in MARK.items(): t=inv@(g.matrix_world@p); q[k]=[(t.x-cx)/vw+.5,.5-(t.y-cy)/vh]
        json.dump({'px':[s.render.resolution_x,s.render.resolution_y],'m':q},open(f'{OUT}/{name}.json','w')); MARK.clear()
    s.render.filepath=os.path.abspath(f'{OUT}/{name}.png'); bpy.ops.render.render(write_still=True)
    for x in (o,): bpy.data.objects.remove(x)
    for x in list(s.collection.objects):
        if x.parent is g: x.parent=None
    bpy.data.objects.remove(g)
