"""The models for the computing and science shows of 1.26.17.22: quantum computer, AI data centre, fusion chamber, particle detector.
   python3 advanced.py [qfridge|detector|dc|tokamak] [quick] -> outr/<name>.png, then pack2.py"""
import sys,time,random; import lib; from lib import *; import defence as DF; from defence import lay,cyl
lib.OUT='outr'
def qfridge():      # the gilded stages of a dilution refrigerator, hanging one below the other
    g=mat('#e2ae4c',.24,metal=1,col2='#d39c3c',nscale=3); g2=mat('#c98f35',.3,metal=1); c=mat('#c77a4a',.3,metal=1); s=mat('#d4d9de',.22,metal=1); k=mat('#23262b',.4)
    Z=[2.5,1.55,.62,-.22,-1.0]; Rr=[1.12,1.0,.86,.72,.6]
    for z,r in zip(Z,Rr):
        lay([(0,0),(r-.02,0),(r,.02),(r,.07),(r-.02,.09),(0,.09)],g,T((0,0,z)),72)
        for i in range(28): a=2*pi*i/28; ball(.022,((r-.07)*cos(a),(r-.07)*sin(a),z+.095),s,seg=8)
    for i in range(4):
        for j in range(6): a=2*pi*(j+.5*(i%2))/6; r=Rr[i+1]*.82; tube([(r*cos(a),r*sin(a),Z[i]),(r*cos(a),r*sin(a),Z[i+1]+.08)],.026,s)
        n=16-i*2
        for j in range(n):
            a=2*pi*j/n+.1; r=Rr[i+1]*.56; L=Z[i]-Z[i+1]-.08; P=[]
            for u in range(33): v=u/32; w=.05*math.exp(-((v-.5)/.22)**2); q=2*pi*3*v; P.append(((r+w*cos(q))*cos(a)-w*sin(q)*sin(a),(r+w*cos(q))*sin(a)+w*sin(q)*cos(a),Z[i]-L*v))
            tube(P,.011,g2 if j%3 else c)
        for j in range(5): a=2*pi*j/5+.5; r=Rr[i+1]*.3; box((.12,.12,.2),(r*cos(a),r*sin(a),Z[i+1]+.2),g if j%2 else s,.015)
    cyl(.17,.5,s,T((.18,.1,-.92))); cyl(.13,.42,g,T((-.24,-.12,-.92)))
    cyl(.3,.95,g,T((0,0,-2.02)),64,.05); lay([(.3,0),(.33,.01),(.33,.05),(.3,.06)],g2,T((0,0,-1.12)),64); tube([(0,0,-1.0),(0,0,-1.1)],.1,s)
    [tube([(.4*cos(a),.4*sin(a),-1.0),(.34*cos(a),.34*sin(a),-1.5),(.27*cos(a),.27*sin(a),-1.75)],.009,c) for a in [2*pi*i/10 for i in range(10)]]
    for i in range(6): a=2*pi*i/6; tube([(.9*cos(a),.9*sin(a),2.58),(.9*cos(a),.9*sin(a),3.1)],.035,s)
    mark('chip',(0,0,-1.6)); [mark('p%d'%i,(0,0,z)) for i,z in enumerate(Z)]
def detector():     # a barrel detector seen along the beam, ring within ring
    X=Rx(90); rd=mat('#b23a2c',.5,col2='#a03325',nscale=2); si=mat('#c5ccd3',.28,metal=.9); dk=mat('#2a3038',.5); gr=mat('#3c7a62',.45); go=mat('#d8a544',.3,metal=1); bl=mat('#3b5f8f',.45)
    def wedge(r0,r1,n,ma,gap,y,th,off=0):
        for i in range(n):
            a=2*pi*(i+off)/n; h=pi/n; g_=gap/2; w0=r0*math.tan(h)-g_; w1=r1*math.tan(h)-g_
            V=[(-w0,-th/2,r0),(w0,-th/2,r0),(w1,-th/2,r1),(-w1,-th/2,r1)]; V+=[(x,th/2,z) for x,_,z in V]
            o=mesh(V,[(0,1,2,3),(7,6,5,4),(0,4,5,1),(1,5,6,2),(2,6,7,3),(3,7,4,0)],ma,smooth=False); o.matrix_world=T((0,y,0))@Ry(deg(a))
    deg=lambda a:a*180/pi
    for i,(r0,r1) in enumerate(((2.35,2.7),(2.85,3.2),(3.35,3.75))): wedge(r0,r1,12,rd,.06,-.1*i,.6); wedge(r1+.03,r1+.12,12,si,.1,-.1*i-.05,.5)
    wedge(1.95,2.25,36,dk,.03,.05,.6); wedge(1.55,1.9,48,go,.03,.12,.5); wedge(1.2,1.5,60,bl,.02,.2,.5); wedge(.85,1.15,40,gr,.02,.28,.5)
    for r in(.8,.62,.46,.32): lay([(r,0),(r+.03,0),(r+.03,.4),(r,.4)],si,T((0,.4,0))@X,64)
    for i in range(12):
        a=2*pi*(i+.5)/12; [tube([(r0*cos(a),-.42,r0*sin(a)),(r1*cos(a),-.42,r1*sin(a))],.035,m_) for r0,r1,m_ in((1.95,3.8,go),)]; ball(.08,(3.55*cos(a),-.45,3.55*sin(a)),si)
    lay([(.1,0),(.13,0),(.13,1.4),(.1,1.4)],si,T((0,.5,0))@X,32); mark('c',(0,0,0)); mark('r',(3.87,0,0))
def rack():         # one server cabinet
    k=mat('#1b212a',.35,metal=.5); f=[mat('#39434f',.35,metal=.6),mat('#46515e',.35,metal=.6)]; box((1.0,.9,2.3),(0,0,0),k,.03)
    for u in range(15): z=-1.0+u*.142; box((.86,.06,.118),(0,-.46,z),f[u%2],.008); [box((.026,.02,.026),(-.36+j*.06,-.495,z),mat('#40ff9a' if (u*3+j)%4 else '#53b4ff',.4,emit='#2cff8c' if (u*3+j)%4 else '#3aa0ff',es=5),0) for j in range(5)]; box((.42,.012,.05),(.16,-.492,z),mat('#1a2028',.5),0)
    box((.94,.02,.03),(0,-.47,1.12),mat('#58b8ff',.4,emit='#3da6ff',es=6),0)
def neural():       # a network of glass beads
    C=[mat('#7b5cff',.12,coat=1,emit='#5a36ff',es=.5),mat('#2fd5c4',.12,coat=1,emit='#12b8a6',es=.45),mat('#ffb547',.15,coat=1,emit='#ff9b1f',es=.45)]; w=mat('#b9b4e6',.3,metal=.5); L=[(-1.5,3),(-.5,5),(.5,5),(1.5,2)]; Q=[[(x,.25*((i+j)%2),(i-(n-1)/2)*.62) for i in range(n)] for j,(x,n) in enumerate(L)]
    for j in range(3):
        for a in Q[j]:
            for b in Q[j+1]: tube([a,b],.016,w)
    [ball(.19,q,C[min(2,j if j<3 else 2)]) for j,l in enumerate(Q) for q in l]
def torus():        # a tokamak cut open: coils round a glowing ring
    g=mat('#c9ced6',.28,metal=.9); cu=mat('#c67a42',.3,metal=1); pl=mat('#ff7ad9',.4,emit='#ff4fc8',es=3.2); 
    surf(lambda u,v:((1.5+.36*cos(2*pi*v))*cos(2*pi*u),(1.5+.36*cos(2*pi*v))*sin(2*pi*u),.52*sin(2*pi*v)),pl,64,28)
    for i in range(14): a=2*pi*(i+.5)/14; tube([((1.5+(.62+.05*cos(t))*cos(t)*1.05)*cos(a),(1.5+(.62+.05*cos(t))*cos(t)*1.05)*sin(a),.92*sin(t)) for t in [2*pi*k/28 for k in range(28)]],.075,g if i%2 else cu,cyc=True)
    cyl(.42,1.9,cu,T((0,0,-.95)),48,.04); [lay([(r,0),(r+.09,0),(r+.09,.1),(r,.1)],cu,T((0,0,z)),72) for r,z in((2.3,.35),(2.3,-.45),(1.4,1.02),(1.4,-1.12))]
def base(W,H,samples,bg=(.05,.07,.1,1),st=.3):
    bpy.ops.wm.read_factory_settings(use_empty=True); s=bpy.context.scene; s.render.engine='CYCLES'; s.cycles.samples=samples; s.cycles.use_denoising=True; s.cycles.max_bounces=7; s.view_settings.view_transform='Standard'; s.view_settings.look='None'; s.render.image_settings.file_format='PNG'
    w=bpy.data.worlds.new('w'); s.world=w; w.use_nodes=True; B=w.node_tree.nodes['Background']; B.inputs[0].default_value=bg; B.inputs[1].default_value=st; s.render.resolution_x=W; s.render.resolution_y=H; return s
def area(s,loc,rot,sx,sy,e,c):
    l=bpy.data.lights.new('l','AREA'); l.shape='RECTANGLE'; l.size=sx; l.size_y=sy; l.energy=e; l.color=c; o=bpy.data.objects.new('l',l); o.location=loc; o.rotation_euler=[rad(v) for v in rot]; o.visible_camera=False; s.collection.objects.link(o)
def cam(s,loc,rot,f,sy=0):
    c=bpy.data.cameras.new('c'); c.sensor_width=36; c.lens=36*f; c.shift_y=sy; c.clip_end=400; o=bpy.data.objects.new('c',c); o.location=loc; o.rotation_euler=[rad(v) for v in rot]; s.collection.objects.link(o); s.camera=o
SP={'qfridge':(700,-5,None),'detector':(640,0,None),'rack':(260,8,(0,0,28)),'neural':(260,8,(0,0,14)),'torus':(300,24,None)}
DZ=.46; DF_=.8; DE=1.75       # horizon, focal length in widths, height of the eye: js/advanced.js uses the same numbers
def dc(W=1500,H=940,samples=44):
    """a cold aisle between two rows of racks"""
    s=base(W,H,samples,(.1,.16,.28,1),.25); fl=mat('#c9d2db',.16,coat=.4); jt=mat('#7f8b98',.5); bk=mat('#12161c',.35,metal=.4); fr=mat('#1c222a',.3,metal=.6); sv=[mat('#2a313a',.35,metal=.6),mat('#343d48',.35,metal=.6)]; wh=mat('#e8eef5',.5); blu=mat('#58b8ff',.4,emit='#3da6ff',es=5); tray=mat('#aab4be',.35,metal=.7); cab=[mat('#2f7fd6',.5),mat('#e0a32e',.5),mat('#38a169',.5)]
    N=16; D=1.0; X=1.55
    box((6,N*D+6,.2),(0,N*D/2,-.1),fl,0); [box((6,.012,.004),(0,y*.6,.002),jt,0) for y in range(0,34)]; [box((.012,N*D+6,.004),(x*.6,N*D/2,.002),jt,0) for x in range(-4,5)]
    for q in(-1,1):
        for i in range(N):
            y=1+i*D; box((1.1,D-.02,2.35),(q*(X+.56),y,1.175),bk,.01); [box((.05,.05,2.3),(q*(X+.02),y+a*(D/2-.05),1.17),fr,.005) for a in(-1,1)]
            for u in range(20): box((.05,D-.16,.088),(q*(X+.03),y,.16+u*.106),sv[(u*7+i*3)%2],.004); box((.01,D-.3,.03),(q*(X+.002),y,.16+u*.106),fr,0)
            box((.02,D-.1,.025),(q*(X-.005),y,2.32),blu,0)
        box((.5,N*D+2,.05),(q*1.05,N*D/2,2.75),tray,.01); [tube([(q*(.88+j*.055),0,2.81+.02*(j%2)),(q*(.88+j*.055),N*D+1,2.81+.02*(j%2))],.022,cab[j%3]) for j in range(7)]
    box((6,N*D+6,.1),(0,N*D/2,3.25),mat('#4b5663',.7),0); [box((.16,N*D,.03),(0,N*D/2,3.18),mat('#ffffff',.5,emit='#dff0ff',es=9),0)]
    box((6,.2,3.4),(0,N*D+1.6,1.6),mat('#25303d',.5),0); box((1.6,.1,2.3),(0,N*D+1.45,1.15),mat('#8fcfff',.2,emit='#4aa8ee',es=1.2),.01); [box((.05,.14,2.4),(q*.82,N*D+1.42,1.2),fr,.01) for q in(-1,0,1)]
    for y in range(1,17,3): area(s,(0,y,3.1),(0,0,0),.6,2.4,30,(.86,.94,1))
    cam(s,(0,-1.3,DE),(90,0,0),DF_,(DZ-.5)*H/W); s.render.filepath=os.path.abspath('outr/hangar_dc.png'); bpy.ops.render.render(write_still=True)
R0,A0,K0=3.0,1.25,1.5        # the chamber: large radius, small radius, how much taller than wide
def tokamak(W=1500,H=940,samples=44):
    """inside the ring-shaped chamber of a fusion machine, tiled in carbon and steel"""
    s=base(W,H,samples,(.3,.22,.4,1),.12); T1=[mat('#4a4f57',.32,metal=.6),mat('#595f68',.3,metal=.6),mat('#3e434a',.35,metal=.6)]; cu=mat('#b0703f',.3,metal=1); dk=mat('#14161a',.5); port=mat('#7f8a96',.25,metal=.9)
    NP,NT=72,40; V=lambda p,t,a: ((R0+a*cos(t))*cos(p),(R0+a*cos(t))*sin(p),K0*a*sin(t))
    for i in range(NP):
        for j in range(NT):
            t0=2*pi*j/NT+.012; t1=2*pi*(j+1)/NT-.012; p0=2*pi*i/NP+.006; p1=2*pi*(i+1)/NP-.006; tm=(t0+t1)/2
            if i%9==4 and abs(math.sin(tm))<.28 and math.cos(tm)>0: continue
            ma=T1[(i*5+j*3)%3] if not 2.3<abs(tm-0)<0 else cu
            if 4.35<tm<5.1: ma=cu if j%2 else T1[2]
            mesh([V(p0,t0,A0),V(p1,t0,A0),V(p1,t1,A0),V(p0,t1,A0)],[(3,2,1,0)],ma,smooth=False)
    surf(lambda u,v:V(2*pi*u,2*pi*v,A0+.05),dk,96,48)
    for i in range(4,NP,9):
        p=2*pi*(i+.5)/NP; o=lay([(.26,0),(.34,0),(.34,.12),(.26,.12)],port,Rz(p*180/pi)@T((R0+A0-.02,0,0))@Ry(90),32)
    for i in range(6): p=2*pi*i/6+.3; l=bpy.data.lights.new('l','POINT'); l.energy=55; l.color=(1,.55,.85); l.shadow_soft_size=.5; o=bpy.data.objects.new('l',l); o.location=(R0*cos(p),R0*sin(p),0); s.collection.objects.link(o)
    cam(s,(2.75,-2.55,.12),(90,0,14),.62); s.render.filepath=os.path.abspath('outr/hangar_tokamak.png'); bpy.ops.render.render(write_still=True)
if __name__=='__main__':
    q='quick' in sys.argv
    for n in [a for a in sys.argv[1:] if a!='quick']:
        t=time.time(); random.seed(2)
        if n in SP: reset(); lib.MARK.clear(); globals()[n](); shot(n,*SP[n],samples=16 if q else 48)
        else: globals()[n](*((600,376,14) if q else ()))
        print('DONE',n,round(time.time()-t),flush=True)
