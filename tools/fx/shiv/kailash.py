"""Kailash across Manasarovar, by moonlight and at first light: python kailash.py [quick] [night|dawn]"""
import sys,os,json; sys.path.insert(0,'..'); from rm import *; import numpy as np
QK='quick' in sys.argv; MODE=[a for a in sys.argv[1:] if a in('night','dawn')] or ['night','dawn']
def vnoise(x,y,seed):
    r=np.random.RandomState(seed); P=r.permutation(512); G_=r.uniform(-1,1,(512,2)); xi=np.floor(x).astype(int); yi=np.floor(y).astype(int); xf=x-xi; yf=y-yi; u=xf**3*(xf*(6*xf-15)+10); v=yf**3*(yf*(6*yf-15)+10)
    g=lambda a,b,dx,dy:(lambda k:G_[k,0]*dx+G_[k,1]*dy)(P[(P[(xi+a)&511]+yi+b)&511]); n0=g(0,0,xf,yf)*(1-u)+g(1,0,xf-1,yf)*u; n1=g(0,1,xf,yf-1)*(1-u)+g(1,1,xf-1,yf-1)*u; return (n0*(1-v)+n1*v)*1.5
def fbm(x,y,o,s,ridge=False):
    a=.5;t=0;w=1
    for i in range(o):
        n=vnoise(x,y,s+i)
        if ridge: n=1-np.abs(n)*2; n=np.clip(n,0,1)**1.6*w; w=np.clip(n*1.6,0,1); t=t+a*n
        else: t=t+a*n
        x=x*2.03+17.1; y=y*2.03+9.7; a*=.5
    return t
def height(x,y):
    """x across, y away from the eye; the summit at (0,0)"""
    wx=x+.10*fbm(x*1.3,y*1.3,4,3); wy=y+.10*fbm(x*1.3+7,y*1.3,4,5); c,s=cos(rad(8)),sin(rad(8)); a=np.abs(wx*c+wy*s); b=np.abs(-wx*s+wy*c)
    r=(a**1.75+(b*1.02)**1.75)**(1/1.75); R=2.05; t=r/R; t0=.64; F=lambda t:1-.99*t**1.46+.03*t**4; f=F(np.minimum(t,t0)); f0=F(t0); f=np.where(t<t0,f,f0*np.exp(-(t-t0)*3.3)); h=2.95*f
    rg=fbm(x*1.15+3,y*1.15+1,7,21,True); h=h+(.10+.55*np.clip(1-f*1.3,0,1))*(rg-.35)*np.clip(t*1.5,0,1.1)
    e=h*7.5+.95*fbm(x*.9,y*.9,4,41); k=np.floor(e); q=e-k; q=np.clip((q-.28)/.52,0,1); q=q*q*(3-2*q); h=h*.54+.46*((k+q-.95*fbm(x*.9,y*.9,4,41))/7.5)       # the level beds of the rock, with ledges that hold the snow
    g=np.exp(-((wx+.03*np.sin(h*7))/.055)**2)*np.clip((h-.95)/.5,0,1)*np.clip((2.8-h)/.5,0,1)*(y<.0); h=h-.15*g      # the great cleft of the south face
    for (px,py,H,W,sd) in((-4.6,1.6,1.55,2.0,51),(4.9,1.9,1.70,2.1,57),(-8.2,3.6,1.9,2.8,61),(8.8,3.4,1.8,2.7,67),(-2.7,3.4,1.35,1.6,71),(2.9,3.8,1.4,1.7,73)):
        d=np.sqrt(((x-px)/W)**2+((y-py)/W)**2+.05)-.12; h=np.maximum(h,H*np.exp(-d*1.25)*(.60+.85*fbm(x*.62+sd,y*.62,6,sd,True)**1.0))
    sh=-2.95+.35*np.sin(x*.55+1)+.25*fbm(x*.7,y*.7,3,81); low=np.clip((y-sh)/1.6,-.25,1); h=np.where(y<sh+1.6,h*np.clip(low,0,1)**.8+np.minimum(0,low)*.6,h); h=h+.035*fbm(x*4,y*4,4,91)*np.clip(low+.3,0,1)
    return h
def terrain(n=(1100,760)):
    if QK: n=(620,430)
    X=np.linspace(-9.5,9.5,n[0]); Y=-3.6+(np.linspace(0,1,n[1])**1.12)*9.2; x,y=np.meshgrid(X,Y); h=height(x,y); return X,Y,h
def scene(mode,W,H,sm):
    s=AD.base(W,H,sm,(.05,.08,.18,1),1.0); X,Y,h=terrain(); nx,ny=len(X),len(Y); x,y=np.meshgrid(X,Y); V=np.stack([x,y,h],-1).reshape(-1,3).astype(np.float32); i=np.arange((ny-1)*nx).reshape(ny-1,nx)[:,:-1].ravel(); F=np.r_[np.c_[i,i+1,i+nx+1],np.c_[i,i+nx+1,i+nx]].astype(np.int32)
    N_=mat('#4a4650',.95,col2='#6b5f5c',nscale=1.1,bump=.55,bscale=13); nt=N_.node_tree; N=nt.nodes; L=nt.links; b=N['Principled BSDF']; geo=N.new('ShaderNodeNewGeometry'); sp=N.new('ShaderNodeSeparateXYZ'); L.new(geo.outputs['Normal'],sp.inputs[0]); pz=N.new('ShaderNodeSeparateXYZ'); L.new(geo.outputs['Position'],pz.inputs[0])
    ma=N.new('ShaderNodeMath'); ma.operation='MULTIPLY_ADD'; ma.inputs[1].default_value=.17; ma.inputs[2].default_value=-.07; L.new(pz.outputs[2],ma.inputs[0]); ad=N.new('ShaderNodeMath'); ad.operation='ADD'; L.new(sp.outputs[2],ad.inputs[0]); L.new(ma.outputs[0],ad.inputs[1]); nn=N.new('ShaderNodeTexNoise'); nn.inputs['Scale'].default_value=3.2; nn.inputs['Detail'].default_value=8; tc=N.new('ShaderNodeTexCoord'); L.new(tc.outputs['Object'],nn.inputs['Vector']); a3=N.new('ShaderNodeMath'); a3.operation='MULTIPLY_ADD'; a3.inputs[1].default_value=.34; L.new(nn.outputs[0],a3.inputs[0]); L.new(ad.outputs[0],a3.inputs[2])
    rr=N.new('ShaderNodeValToRGB'); rr.color_ramp.elements[0].position=.735; rr.color_ramp.elements[1].position=.83; L.new(a3.outputs[0],rr.inputs[0]); mx=N.new('ShaderNodeMix'); mx.data_type='RGBA'; src=b.inputs['Base Color'].links[0].from_socket; L.new(rr.outputs[0],mx.inputs[0]); L.new(src,mx.inputs[6]); mx.inputs[7].default_value=rgb('#f3f7fc'); L.new(mx.outputs[2],b.inputs['Base Color'])
    meshnp(V,F,N_)
    wt=mat('#0a1830' if mode=='night' else '#27405e',.045,spec=.9); nw=wt.node_tree; bu=nw.nodes.new('ShaderNodeBump'); bu.inputs['Strength'].default_value=.045; bu.inputs['Distance'].default_value=.02; no=nw.nodes.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value=1; no.inputs['Detail'].default_value=3; mp=nw.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(5,22,1); t2=nw.nodes.new('ShaderNodeTexCoord'); nw.links.new(t2.outputs['Object'],mp.inputs[0]); nw.links.new(mp.outputs[0],no.inputs['Vector']); nw.links.new(no.outputs[0],bu.inputs['Height']); nw.links.new(bu.outputs[0],nw.nodes['Principled BSDF'].inputs['Normal'])
    mesh([(-30,-14,0),(30,-14,0),(30,6,0),(-30,6,0)],[(0,1,2,3)],wt)
    # the sky that the lake and the snow see: a gradient by height (the camera sees none of it)
    w=s.world.node_tree; tcw=w.nodes.new('ShaderNodeTexCoord'); sw=w.nodes.new('ShaderNodeSeparateXYZ'); w.links.new(tcw.outputs['Generated'],sw.inputs[0]); cr=w.nodes.new('ShaderNodeValToRGB'); w.links.new(sw.outputs[2],cr.inputs[0]); E=cr.color_ramp.elements
    stops=[(0,'#2c4478'),(.18,'#1b2f60'),(.6,'#0a1433')] if mode=='night' else [(0,'#ffb27a'),(.10,'#f39a86'),(.30,'#8d86b8'),(.75,'#35568f')]
    while len(E)<len(stops): E.new(.5)
    for e_,(p,c) in zip(E,stops): e_.position=p; e_.color=rgb(c)
    w.links.new(cr.outputs[0],w.nodes['Background'].inputs[0]); w.nodes['Background'].inputs[1].default_value=.75 if mode=='night' else .62
    l=bpy.data.lights.new('sun','SUN'); l.angle=rad(.6); o=bpy.data.objects.new('sun',l); s.collection.objects.link(o)
    if mode=='night': l.energy=3.0; l.color=(.66,.78,1); o.rotation_euler=Vector((-.62,.42,-.66)).to_track_quat('-Z','Y').to_euler()
    else: l.energy=5.2; l.color=(1,.56,.24); o.rotation_euler=Vector((.93,.34,-.20)).to_track_quat('-Z','Y').to_euler()
    cam(s,(0,-10.6,.62),(90,0,0),1.02,.158); s.camera.data.shift_y=.158*1.0
    s.render.film_transparent=True; s.render.image_settings.color_mode='RGBA'; return s,(X,Y,h)
if __name__=='__main__':
    from bpy_extras.object_utils import world_to_camera_view as wc
    for mode in MODE:
        s,(X,Y,h)=scene(mode,*((750,470,10) if QK else (1500,940,48))); bpy.context.view_layer.update(); out='k_%s%s.png'%(mode,'_q' if QK else '')
        s.render.filepath=os.path.abspath(out); bpy.ops.render.render(write_still=True); print('DONE',mode,flush=True)
        if mode==MODE[0]:      # the level lines of the mountain, as the camera sees them
            from skimage.measure import find_contours
            dg=bpy.context.evaluated_depsgraph_get(); cl=s.camera.matrix_world.translation; J=[]
            for z in np.arange(.18,3.05,.19 if QK else .165):
                for C in find_contours(h,z):
                    if len(C)<26: continue
                    C=C[::3 if QK else 4]; P=[Vector((float(np.interp(c[1],range(len(X)),X)),float(np.interp(c[0],range(len(Y)),Y)),float(z))) for c in C]; run=[]
                    for p in P:
                        q=wc(s,s.camera,p); d=p-cl; vis=-.02<q.x<1.02 and -.02<q.y<1.02 and abs(p.x)<2.9 and p.y<1.6
                        if vis: hit=s.ray_cast(dg,cl,d.normalized()); vis=(not hit[0]) or (hit[1]-cl).length>d.length-.06
                        if vis: run.append((round(q.x*1500),round((1-q.y)*940)))
                        else:
                            if len(run)>5: J.append([round(float(z),2),run])
                            run=[]
                    if len(run)>5: J.append([round(float(z),2),run])
            pk=np.unravel_index(np.argmax(h),h.shape); top=wc(s,s.camera,Vector((float(X[pk[1]]),float(Y[pk[0]]),float(h.max())))); json.dump({'c':J,'top':[round(top.x,4),round(1-top.y,4)],'shore':round(1-wc(s,s.camera,Vector((0,-2.2,0))).y,4)},open('k_marks.json','w')); print('contours',len(J),sum(len(q[1]) for q in J),'top',top.x,1-top.y)
