"""The 3D models behind icons/fx.webp (celebrations). Needs Blender as a module: pip install bpy (and pillow, numpy).
   python3 models.py [name ...]  → out/<name>.png · then python3 pack.py → icons/fx.webp and js/fxatlas.js
   Fonts deva.ttf / guru.ttf (Noto Serif Devanagari, Noto Sans Gurmukhi) are needed only for the gold signs; flag.png is made by pack.py --flag."""
import sys,time,random; from lib import *
R=random.uniform; M={}
def m(n,px=128,el=0,view=None,samples=None):
    def d(f): M[n]=(f,px,el,view,samples); return f
    return d
# ---------- puja
def diya():
    clay=mat('#a8481f',.62,col2='#7c3214',nscale=5,bump=.35,bscale=14)
    P=[(0,-.42),(.3,-.42),(.42,-.38),(.62,-.2),(.82,.06),(.93,.22),(.9,.26),(.84,.22),(.7,.06),(.4,-.12),(0,-.16)]
    def wob(a,j): d=(a+pi/2+pi)%(2*pi)-pi; return .34*math.exp(-(d/.33)**2)*max(0,(j if j<.6 else 1.2-j))
    lathe(P,clay,96,wob); oil=mat('#c98a12',.05,col2=None,coat=1,trans=.3); ball(.76,(0,0,.04),oil,(1,1,.06))
    dot=mat('#fff3d6',.5); red=mat('#c5161d',.5)
    for i in range(22):
        a=2*pi*i/22; r=.735; ball(.035,(r*cos(a),r*sin(a),-.06),dot if i%2 else mat('#ffc02e',.4),seg=8)
    w=mat('#e9dcc0',.9); tube([(0,.1,.07),(0,-.4,.1),(0,-.85,.2),(0,-1.06,.33),(0,-1.09,.42)],.055,w); ball(.06,(0,-1.09,.43),mat('#1a1210',.9),seg=10)
m('diya',224,26,(0,0,38))(diya)
def mari(c1,c2,c3):
    ma=mat(c1,.65,grad=[(0,c3),(.5,c1),(1,c2)],ss=.2,sheen=.25); random.seed(4); sh=lambda v:min(1,v*3.2)**.8*(1-max(0,v-.86)*2.2)
    for k,(n,p,r,z,L) in enumerate([(24,2,.42,-.12,.56),(24,14,.4,-.05,.54),(22,27,.35,.03,.5),(20,40,.28,.11,.46),(17,53,.2,.18,.42),(12,66,.12,.24,.36),(8,80,.05,.27,.3),(5,95,.02,.27,.26)]):
        for q in range(3):
            o=petal(L,.36,ma,shape=sh,cup=.5,curl=-.22,ruf=.2,seed=k*3+q,nu=12,nv=10)
            for i in range(q,n,3): a=360*i/n+k*13+R(-6,6); dup(o,T((0,0,z))@Rz(a)@T((0,r,0))@Rx(p+R(-8,8))@S(R(.9,1.08)))
            drop(o)
    ball(.3,(0,0,.05),mat(c3,.8),(1,1,.8)); lathe([(0,-.62),(.12,-.6),(.2,-.45),(.3,-.25),(.4,-.12)],mat('#4d7c22',.6))
m('mari_o',112,62)(lambda:mari('#f26a00','#ff9a1f','#a52c00')); m('mari_o2',112,15,(0,18,0))(lambda:mari('#f26a00','#ff9a1f','#a52c00')); m('mari_y',112,62)(lambda:mari('#f7b500','#ffdc3d','#c96a00'))
def rose(c1,c2):
    ma=mat(c1,.5,grad=[(0,c2),(.7,c1),(1,c1)],ss=.15,sheen=.5); random.seed(2); sh=lambda v:min(1,v*2.4+.25)**.8*(1-max(0,v-.8)*1.4)
    a=0
    for k in range(26):
        t=k/25; o=petal(.42+.4*t,.42+.62*t,ma,shape=sh,cup=.75-.35*t,curl=-.12-.38*t**2,ruf=.03+.05*t,seed=k,nu=14,nv=14); a+=137.5; dup(o,T((0,0,-.35-.05*t))@Rz(a)@T((0,.03+.13*t,0))@Rx(94-60*t**1.25)); drop(o)
    for i in range(5): o=petal(.55,.16,mat('#3f7a24',.6),curl=-.4); dup(o,T((0,0,-.4))@Rz(72*i)@Rx(-8)); drop(o)
m('rose',128,64)(lambda:rose('#c8102e','#7d0016')); m('rose_p',112,58)(lambda:rose('#f27fa5','#d9487a'))
@m('hibiscus',128,66)
def _():
    ma=mat('#d8121f',.5,grad=[(0,'#5c0010'),(.25,'#b30b1c'),(1,'#e9303a')],ss=.2,bump=.15,bscale=9)
    sh=lambda v:min(1,v*1.5+.12)**.9*(1-max(0,v-.82)*1.6)
    for i in range(5): o=petal(1.05,.98,ma,shape=sh,cup=.1,curl=-.25,ruf=.2,seed=i,nu=22,nv=20); dup(o,T((0,0,.01*i))@Rz(72*i)@Rx(24)@Ry(9)); drop(o)
    tube([(0,0,0),(.03,-.05,.4),(.1,-.18,.8),(.16,-.3,1.0)],.045,mat('#e2475a',.5)); y=mat('#ffd23c',.5); random.seed(1)
    for i in range(42): t=R(.45,.98); a=R(0,6.3); ball(.032,(.16*t+.1*cos(a),-.3*t**1.3+.1*sin(a),t*1.0),y,seg=8)
    for i in range(5): a=1.26*i; ball(.045,(.17+.07*cos(a),-.33+.07*sin(a),1.06),mat('#b5101e',.4),seg=8)
def lot(c1,c2,c3='#fff2f6'):
    ma=mat(c1,.45,grad=[(0,c3),(.45,c3),(1,c2)],ss=.25); sh=lambda v:sin(pi*min(1,v*.86+.14))**.75
    for n,p,r,z,L,o0 in [(10,6,.2,-.06,1.05,0),(10,26,.18,0,1.0,18),(9,46,.14,.05,.92,8),(8,64,.1,.08,.8,30),(6,78,.06,.1,.62,0)]:
        o=petal(L,.42,ma,shape=sh,cup=.55,curl=.22,nu=12,nv=16); ring(o,n,p,r,z,o0,1,5); drop(o)
    lathe([(0,.3),(.17,.32),(.2,.28),(.1,0)],mat('#d8b22a',.5)); y=mat('#ffcf33',.5)
    for i in range(26): a=2*pi*i/26; tube([(.12*cos(a),.12*sin(a),.1),(.27*cos(a),.27*sin(a),.36)],.012,y)
m('lotus',176,30)(lambda:lot('#f48fb1','#e0447f')); m('lotus_t',128,62)(lambda:lot('#f48fb1','#e0447f'))
@m('plumeria',104,68)
def _():
    ma=mat('#fffaf0',.45,grad=[(0,'#ffb300'),(.22,'#ffd95e'),(.5,'#fffbf0'),(1,'#ffffff')],ss=.2)
    for i in range(5): o=petal(1,.62,ma,shape=lambda v:sin(pi*min(1,v*.75+.1))**.8,cup=.25,curl=-.18); dup(o,Rz(72*i)@Rx(18)@Ry(16)); drop(o)
def flat(L,W,ma,**k): o=petal(L,W,ma,**k); o.location=(0,-L/2,0); return o
m('p_rose',64,90)(lambda:flat(1,.95,mat('#c8102e',.5,grad=[(0,'#f3c0b4'),(.18,'#a80d26'),(1,'#d92240')],ss=.2),shape=lambda v:max(.05,sin(pi*min(1,.12+v*.86)))**.42,cup=.5,curl=.35,ruf=.06,nu=20,nv=20))
m('p_pink',64,90)(lambda:flat(1,.8,mat('#f8bbd0',.5,grad=[(0,'#fffdf5'),(.4,'#fbd3e0'),(1,'#e85a93')],ss=.2),cup=.55,curl=.3,nu=20,nv=20))
m('p_mari',56,90)(lambda:flat(1,.6,mat('#f57c00',.6,grad=[(0,'#a52c00'),(.5,'#f26a00'),(1,'#ff9d2a')],ss=.2),shape=lambda v:max(.05,sin(pi*min(1,.1+v**.8*.87)))**.5,cup=.7,curl=.3,ruf=.12,nu=20,nv=20))
m('p_yel',56,90)(lambda:flat(1,.6,mat('#fbc02d',.6,grad=[(0,'#c96a00'),(.5,'#f7b500'),(1,'#ffe04a')],ss=.2),shape=lambda v:max(.05,sin(pi*min(1,.1+v**.8*.87)))**.5,cup=.7,curl=.3,ruf=.12,nu=20,nv=20))
m('p_white',56,90)(lambda:flat(1,.6,mat('#fffdf7',.5,grad=[(0,'#ffe9a8'),(.3,'#fffbf0'),(1,'#ffffff')],ss=.2),cup=.6,curl=.3,nu=20,nv=20))
# ---------- leaves
def leaf(L,W,c1,c2,sh,cup=.35,curl=.12,vein='#b7cf6a',nv_=9,stem=.3,ang=.55,coat=.35):
    ma=mat(c1,.38,col2=c2,nscale=3,coat=coat,ss=.05); o=petal(L,W,ma,shape=sh,cup=cup,curl=curl,nu=24,nv=36); o.location=(0,-L/2,0); v=mat(vein,.5)
    z=lambda s,t:cup*W*s*s*(.3+.7*t)+curl*L*t*t; y=lambda t:L*t*(1-.12*abs(curl)*t)-L/2
    tube([(0,-L/2-stem*(1-i/4),0) for i in range(5)]+[(0,y(t/20),z(0,t/20)+.004) for t in range(1,20)],.018*L**.5,v,[1.2]*5+[1.1-.9*t/20 for t in range(1,20)])
    for i in range(1,nv_):
        t0=i/(nv_+.3)
        for s in(-1,1):
            P=[]
            for q in range(7):
                f=q/6*.88; t=min(.98,t0+f*ang*W*sh(t0)/L*.8); P.append((s*f*W*sh(t)/2,y(t),z(s*f,t)+.004))
            tube(P,.007*L**.5,v,[1-.8*q/6 for q in range(7)],res=3)
oval=lambda v:sin(pi*min(1,v*.94+.03))**.8
m('l_mango',112,90)(lambda:leaf(2,.52,'#1f6b1c','#2f8a2a',oval,nv_=16,ang=1.2))
m('l_tulsi',64,90)(lambda:leaf(1,.62,'#2f7d2b','#4c9a3a',lambda v:oval(v)*(1+.05*sin(v*60)),nv_=6))
m('l_peepal',112,90)(lambda:leaf(2,1.5,'#3c8f2c','#5aa93a',lambda v:max(.012,(sin(pi*min(1,max(0,v*1.32+.1)))**.7 if v<.68 else .04*(1-v)*3+.0)),cup=.12,curl=.08,nv_=8,stem=.55,vein='#dce89a',ang=.7))
@m('l_bel',112,90)
def _():
    sh=lambda v:sin(pi*min(1,v*.9+.06))**.85; ma=mat('#3f8a26',.38,col2='#62a83a',nscale=3,coat=.35); v=mat('#c9dc85',.5); o=petal(1,.62,ma,shape=sh,cup=.25,curl=.1,nu=20,nv=26)
    for a,s,r in((0,1.08,.18),(68,.92,.02),(-68,.92,.02)):
        X=T((0,0,0))@Rz(a)@T((0,r,0))@S(s); dup(o,X)
        for t in [tube([(0,y/12,.1*(y/12)**2+.006) for y in range(12)],.013,v,[1.2-.09*y for y in range(12)])]+[tube([(sg*f*.62*sh(t0+f*.16)/2*.85,t0+f*.16,.25*.62*(f*.85)**2*(.3+.7*t0)+.1*(t0+f*.16)**2+.006) for f in(0,.33,.66,1)],.006,v,res=3) for t0 in(.15,.28,.41,.54,.67) for sg in(-1,1)]: dup(t,X); drop(t)
    drop(o); tube([(0,.2,.005),(0,-.3,0),(.03,-.62,.03)],.022,mat('#7a8f3a',.6))
def maple(c1,c2):
    ma=mat(c1,.55,col2=c2,nscale=2.2,ss=.1); v=mat('#7a2e0e',.6)
    for a,L in((0,1.05),(48,.92),(-48,.92),(100,.62),(-100,.62)):
        o=petal(L,.62*L+.1,ma,shape=lambda v:max(.02,(1-v)**.7*min(1,v*4+.5)*(1+.22*sin(v*19))),cup=.1,curl=.12,nu=14,nv=40); o.rotation_euler=(0,0,rad(a)); o.location=(0,0,.002*abs(a)/50)
        t=tube([(0,L*.9*i/8,.12*L*(i/8)**2+.012) for i in range(9)],.014,v,[1.2-.12*i for i in range(9)]); t.rotation_euler=(0,0,rad(a))
    tube([(0,0,.01),(.03,-.4,.02),(.1,-.75,.08)],.02,v)
m('l_maple1',96,90)(lambda:maple('#d1390f','#f08a1d')); m('l_maple2',96,90)(lambda:maple('#e8a317','#b8570e'))
# ---------- gold, coins
def coin():
    g=mat('#ffc93c',.42,metal=.82,bump=.06,bscale=30); lathe([(0,-.07),(.93,-.07),(1,-.04),(1,.04),(.95,.08),(.9,.08),(.88,.045),(0,.045)],g,96)
    for i in range(48): a=2*pi*i/48; ball(.022,(.82*cos(a),.82*sin(a),.05),g,seg=8)
    text('श्री'if 0 else 'ॐ' if 0 else '',"deva.ttf",.1,g) if 0 else None
    for n,p,L,W,z in((8,3,.62,.34,.05),(8,8,.46,.28,.07),(6,14,.3,.2,.09)):
        o=petal(L,W,g,cup=.3,curl=.05); ring(o,n,p,.05,z,0 if n==8 and L>.5 else 22); drop(o)
    ball(.11,(0,0,.1),g,(1,1,.6))
m('coin',88,90,(0,14,0))(coin); m('coin2',88,90,(58,0,20))(coin)
@m('kalash',224,14)
def _():
    c=mat('#e08a3c',.22,metal=1,bump=.06,bscale=6); lathe([(0,-1),(.38,-1),(.42,-.94),(.3,-.86),(.45,-.78),(.72,-.52),(.8,-.22),(.72,.08),(.48,.27),(.4,.34),(.44,.42),(.6,.48),(.62,.52),(.56,.53),(.36,.44),(0,.4)],c,96)
    red=mat('#c2121d',.6); tube([(.45*cos(a/24*2*pi),.45*sin(a/24*2*pi),.32) for a in range(24)],.035,red,cyc=True); tube([(.43*cos(a/24*2*pi),.43*sin(a/24*2*pi),.38) for a in range(24)],.03,mat('#f2c01e',.6),cyc=True)
    ma=mat('#1f6b1c',.35,col2='#358f2c',nscale=3,coat=.4); o=petal(.95,.34,ma,shape=oval,cup=.35,curl=-.3); ring(o,9,38,.3,.44,10,1,7); drop(o)
    ball(.4,(0,0,.86),mat('#6b4423',.9,col2='#8f6236',nscale=9,bump=1,bscale=24),(1,1,1.12))
    for i in range(16): a=R(0,6.3); tube([(0,0,1.28),(.07*cos(a),.07*sin(a),1.36),(.13*cos(a),.13*sin(a),R(1.36,1.5))],.014,mat('#8f6236',.9))
    k=mat('#c2121d',.5)
    for x,z,q in((0,-.2,.085),(-.24,-.2,.04),(.24,-.2,.04),(0,.02,.04),(0,-.42,.04),(-.16,-.05,.03),(.16,-.05,.03),(-.16,-.36,.03),(.16,-.36,.03)): ball(q,(x,-(.80**2-x*x)**.5+(.03 if abs(z+.2)>.1 else 0),z),k,(1,.35,1),seg=12)
    ball(.045,(0,-.415,.93),k,(1,.4,1))
@m('trishul',224,4,(0,0,14))
def _():
    g=mat('#d9a441',.25,metal=1); tube([(0,0,-1.7),(0,0,.35)],.045,g); bl=lambda P,w:tube(P,.06,g,w)
    bl([(0,0,.3),(0,0,.7),(0,0,1.15),(0,0,1.4)],[.7,1.5,.9,.05])
    for s in(-1,1): bl([(0,0,.3),(s*.25,0,.3),(s*.44,0,.45),(s*.46,0,.7),(s*.38,0,.95),(s*.42,0,1.2)],[.9,1,1.1,1.2,.8,.05])
    ball(.1,(0,0,.3),g); ball(.075,(0,0,.12),g)
    w=mat('#7a3b16',.4,coat=.5); lathe([(.24,-.24),(.2,-.18),(.07,0),(.2,.18),(.24,.24)],w).matrix_world=T((.0,-.12,-.18))@Ry(90)
    for x in(-.24,.24): q=lathe([(0,0),(.24,0),(.25,.015),(.24,.03),(0,.03)],mat('#efe3c8',.7)); q.matrix_world=T((x,-.12,-.18))@Ry(90)
    tube([(0,-.2,-.18),(.1,-.36,-.3),(.13,-.36,-.38)],.014,mat('#c2121d',.6)); ball(.035,(.13,-.36,-.4),w)
    tube([(-.1,-.04,-.1),(-.3,-.05,-.7),(-.22,-.05,-1.0),(-.16,-.05,-.7),(-.05,-.05,-.1)],.02,mat('#c2121d',.6))
m('om',224,0,(0,0,-14))(lambda:text('ॐ','deva.ttf',2,GOLD(),.16,.035)); m('ekonkar',224,0,(0,0,-14))(lambda:text('ੴ','guru.ttf',2,GOLD(),.16,.03))
@m('chakra',192,0,(0,0,-18))
def _():
    g=GOLD(); 
    for r,w in((1,.1),(.82,.035)): o=tube([(r*cos(a/60*2*pi),0,r*sin(a/60*2*pi)) for a in range(60)],w,g,cyc=True)
    for i in range(8): a=i*pi/4; tube([(.15*cos(a),0,.15*sin(a)),(.5*cos(a),0,.5*sin(a)),(.95*cos(a),0,.95*sin(a))],.05,g,[1.1,.7,1.1]); ball(.1,(1.14*cos(a),0,1.14*sin(a)),g); ball(.075,(.52*cos(a),0,.52*sin(a)),g)
    ball(.2,(0,0,0),g,(1,.7,1))
# ---------- sweets & food
@m('modak',96,16)
def _():
    lathe([(0,-.75),(.55,-.72),(.8,-.5),(.82,-.25),(.62,.1),(.3,.42),(.1,.68),(0,.86)],mat('#fff3dc',.45,ss=.35),128,lambda a,j:-.1*abs(sin(a*7))**.6*(1 if j>.12 else 0)*(1-j*.4)); 
    for i in range(3): tube([(0,0,.8),(.03*(i-1),.0,.9),(.09*(i-1),-.03,.98)],.012,mat('#d9480f',.5))
@m('ladoo',88,18)
def _():
    random.seed(3); ms=[mat(c,.35,coat=.4,ss=.1) for c in('#f59a0c','#ffb52e','#e07b00','#ffc44d')]; ball(.8,(0,0,0),ms[2])
    for i in range(520): z=1-2*(i+.5)/520; r=(1-z*z)**.5; a=i*2.39996; q=.82+R(-.02,.03); ball(R(.055,.08),(q*r*cos(a),q*r*sin(a),q*z),random.choice(ms),seg=6)
    for i in range(5): a=R(-1,1); b=petal(.24,.13,mat(random.choice(['#8fbf4d','#f7e6b8']),.5),cup=.1); b.matrix_world=T((.5*sin(a),-.55,.5+R(-.3,.2)))@Rx(40)@Rz(R(0,360))
@m('jalebi',96,72)
def _():
    P=[]; 
    for i in range(150): t=i/149; a=t*2*pi*3.4; r=.16+.72*t; P.append((r*cos(a)*(1+.05*sin(a*3)),r*sin(a)*(1+.05*cos(a*2)),.04*sin(a*2.3)))
    P+=[(.75*cos(x),.75*sin(x)*.5,.17) for x in[2.6+q*.2 for q in range(8)]]; tube(P,.1,mat('#ee6a00',.12,coat=1,ss=.3,trans=.25,col2='#ff9a1a',nscale=5))
@m('barfi',88,38,(0,0,28))
def _(): box((1.3,1.3,.3),(0,0,0),mat('#f7edd8',.6,ss=.2,bump=.15,bscale=18),.05); box((1.24,1.24,.015),(0,0,.158),mat('#e9ecef',.3,metal=1,bump=.25,bscale=3),.0); q=petal(.5,.24,mat('#8fbf4d',.6),cup=.1); q.location=(0,-.25,.2)
@m('peanut',80,40,(0,0,24))
def _(): lathe([(0,-1),(.25,-.95),(.42,-.7),(.44,-.45),(.3,-.08),(.31,.05),(.43,.4),(.42,.65),(.24,.92),(0,1)],mat('#d3a566',.85,col2='#b9874a',nscale=5,bump=.8,bscale=9),64,lambda a,j:.05*sin(a*9)+.02*sin(j*40)).rotation_euler=(pi/2,0,.9)
@m('popcorn',80,30)
def _():
    random.seed(8); w=mat('#fff9e8',.75,ss=.4,col2='#ffe9a8',nscale=2.5,mix=.62,bump=.3,bscale=6)
    for i in range(20): v=Vector((R(-1,1),R(-1,1),R(-1,1))).normalized()*R(.25,.6); ball(R(.24,.42),v,w,(1,R(.7,1),R(.7,1)),seg=16)
@m('rewri',72,40)
def _():
    random.seed(5); ball(.8,(0,0,0),mat('#e2b56b',.3,coat=.6),(1,1,.45)); s=mat('#fbf0d8',.5)
    for i in range(330): z=1-2*(i+.5)/330; r=(1-z*z)**.5; a=i*2.39996; o=ball(.055,(.8*r*cos(a),.8*r*sin(a),.36*z),s,(1,.55,.45),seg=6,rot=(R(0,3),R(0,3),R(0,3)))
@m('rice',40,60,(0,0,30))
def _(): lathe([(0,-1),(.12,-.94),(.23,-.6),(.26,0),(.22,.6),(.1,.95),(0,1)],mat('#fffaf0',.35,ss=.4)).rotation_euler=(pi/2,0,0)
# ---------- instruments, Krishna, Ram, Saraswati
@m('feather',224,90)
def _():
    random.seed(6); g=[mat(c,.35,metal=.35,sheen=.3) for c in('#1f7a3a','#2f9a44','#5aa52e','#8a9a24')]; tube([(.0,-1.7,.0),(0,-.6,.05),(0,.9,.05)],.02,mat('#e8dcb0',.5),[1.4,1,.4])
    for i in range(230):
        t=i/229; y=-1.1+2.15*t; s=1 if i%2 else -1; L=(.16+.5*sin(pi*min(1,t*.86+.12))); a=.75+.35*t; P=[(s*L*q/5*sin(a+.0*q)*(1),y+L*q/5*cos(a)*(1.1-.25*q/5),.02+R(0,.05)+.03*q/5) for q in range(6)]; tube(P,.011,random.choice(g[:3] if t>.3 else g),[1.1,1.1,1,1,.8,.3],res=2)
    for r,c,z in((.44,'#b8932a',.09),(.36,'#2a9d6a',.1),(.29,'#12a5b8',.115),(.2,'#123a9c',.13),(.12,'#120a45',.145)): ball(r,(0,.78-(.44-r)*.22,z),mat(c,.3,metal=.5,sheen=.4),(.84,1,.05))
@m('flute',224,10,(0,18,0))
def _():
    b=mat('#c8904a',.4,col2='#a86f30',nscale=3,coat=.4); tube([(-1.6,0,0),(1.6,0,0)],.1,b); k=mat('#20120a',.9); r=mat('#c2121d',.5); y=GOLD()
    for x in(-1.1,-.3,-.05,.2,.45,.7,.95): ball(.04,(x,-.098,.015),k,(1.1,.3,1),seg=12)
    for x in(-1.35,-.75,1.25): tube([(x+.02*cos(a/12*2*pi)*0,.115*cos(a/12*2*pi),.115*sin(a/12*2*pi)) for a in range(12)],.035,r,cyc=True); tube([(x+.05,.112*cos(a/12*2*pi),.112*sin(a/12*2*pi)) for a in range(12)],.02,y,cyc=True)
    for q in(-.03,0,.03): tube([(1.25,-.1,-.1),(1.25+q,-.12,-.35),(1.25+q*2.5,-.12,-.6)],.014,r)
@m('matki',192,16)
def _():
    c=mat('#a8481f',.6,col2='#86381a',nscale=4,bump=.25,bscale=12); lathe([(0,-.8),(.35,-.78),(.7,-.5),(.86,-.1),(.78,.28),(.5,.5),(.42,.56),(.46,.64),(.62,.7),(.6,.74),(.4,.68),(0,.62)],c,96); w=mat('#fffdf5',.35,ss=.5); random.seed(2)
    ball(.4,(0,0,.74),w,(1.1,1.1,.6)); [ball(R(.16,.26),(R(-.25,.25),R(-.25,.2),.86+R(-.05,.1)),w,seg=16) for i in range(7)]; [tube([(x,-.45,.74),(x,-.62,.68),(x*1.08,-.66,.6),(x*1.1,-.62,.6-l)],.06,w,[1,1,1,1.2]) for x,l in((-.18,.12),(.08,.2),(.26,.06))]
    for i in range(18): a=2*pi*i/18; ball(.045,(.865*cos(a),.865*sin(a),-.05),mat('#fff3d6',.5),seg=8); ball(.035,(.8*cos(a+.17),.8*sin(a+.17),.2),mat('#ffc02e',.5),seg=8)
@m('bow',224,0,(0,0,10))
def _():
    g=mat('#c98a2e',.3,metal=.8); P=[(-.55*cos((t/40-.5)*2.5)+.35,0,1.45*sin((t/40-.5)*2.6)) for t in range(41)]; tube(P,.06,g,[.35+.9*sin(pi*t/40)**.5 for t in range(41)]); tube([(P[0][0],0,P[0][2]),(.38,0,0),(P[-1][0],0,P[-1][2])],.012,mat('#f4ead0',.6)); tube([(-.24,0,-.2),(-.24,0,.2)],.085,mat('#8b1c1c',.7))
    tube([(-1.2,-.05,0),(.4,-.05,0)],.028,mat('#a9743a',.5)); q=lathe([(0,.0),(.1,.0),(0,.34)],mat('#cfd6dc',.2,metal=1),4); q.matrix_world=T((-1.18,-.05,0))@Ry(-90)
    for a in(0,120,240): f=petal(.36,.2,mat('#d9480f',.6),cup=0,curl=0); f.matrix_world=T((.4,-.05,0))@Rx(a)@Rz(90)
@m('dhol',192,16,(0,0,24))
def _():
    w=mat('#a4381c',.35,coat=.6,col2='#8a2a14',nscale=3); o=lathe([(.48,-.95),(.62,-.4),(.64,0),(.62,.4),(.48,.95)],w); o.rotation_euler=(0,pi/2,0); sk=mat('#f3e6cc',.7,ss=.2); y=mat('#f2c01e',.5)
    for s in(-1,1): q=lathe([(0,0),(.5,0),(.54,.03),(.5,.06)],sk); q.matrix_world=T((s*.95,0,0))@Ry(90*s); tube([(s*.93,.54*cos(a/40*2*pi),.54*sin(a/40*2*pi)) for a in range(40)],.05,y,cyc=True)
    for i in range(16):
        a=2*pi*i/16; b=a+pi/16; f=lambda x,t:(x,(.66-.14*abs(x)**2)*cos(t),(.66-.14*abs(x)**2)*sin(t)); tube([f(-.9,a),f(-.3,a+.06),f(.3,b-.06),f(.9,b)],.016,mat('#fff6df',.6)); tube([f(-.9,a),f(-.3,a-.06),f(.3,a-pi/16+.06),f(.9,a-pi/16)],.016,mat('#fff6df',.6))
def pages(c):
    p=mat('#fbf4e2',.7); return p
@m('book_open',192,42,(0,0,12))
def _():
    p=mat('#fdf6e3',.75,ss=.05); c=mat('#8a1c1c',.5); k=mat('#5a4a3a',.8)
    h=lambda x:.26*sin(min(1,abs(x)*1.9)*pi*.62)*(1-abs(x)*.42)+.04
    surf(lambda u,v:((2*u-1)*1.05,(v-.5)*1.45,h(2*u-1)),p,60,4); surf(lambda u,v:((2*u-1)*1.05,-.725,h(2*u-1)*v),mat('#e9dcc0',.8),60,3); box((2.2,1.55,.05),(0,0,-.01),c,.02)
    for s in(-1,1):
        for i in range(11): L=.62 if i not in(0,10) else .36; tube([(s*(.2+L*q/6),.5-i*.1,h(.2+L*q/6)+.006) for q in range(7)],.008,k,res=2)
    tube([(0,.72,.06),(.02,0,.1),(.03,-.75,.05),(.08,-.95,-.02)],.02,mat('#d4a017',.4))
@m('book',144,28,(0,0,-28))
def _():
    for i,(c,a,w) in enumerate((('#1f4e9c',0,1.5),('#b3261e',9,1.4),('#e0a100',-7,1.25))):
        for q in(box((w,1.05,.05),(0,0,i*.3-.12),mat(c,.45),.015),box((w,1.05,.05),(0,0,i*.3+.12),mat(c,.45),.015),box((.05,1.05,.26),(-w/2,0,i*.3),mat(c,.45),.02),box((w-.08,.98,.2),(0.01,0,i*.3),mat('#f7eed8',.85,bump=.5,bscale=60),0)): q.rotation_euler=(0,0,rad(a)); q.location=Matrix.Rotation(rad(a),3,'Z')@q.location
# ---------- kites, balloons, party
def kite(c1,c2,c3):
    w=1.0; V=[(0,0,1),(w,.0,.12),(0,0,-1),(-w,0,.12)]
    def f(u,v): a=(1-u)*(1-v); return None
    ms=[mat(c,.6,ss=.1,bump=.1,bscale=5) for c in(c1,c2)]
    def pt(s,t): # s across -1..1 on t
        z=1-2*t; half=(1-z)/(1-.12)*w if z>.12 else (z+1)/1.12*w; return (s*half,-.12*(1-s*s)+.02,z)
    surf(lambda u,v:pt(-u,v),ms[0],12,30); surf(lambda u,v:pt(u,v),ms[1],12,30)
    ball(.24,(0,-.12,.12),mat(c3,.6),(1,.03,1)); b=mat('#c9a05a',.5); tube([(0,-.12,1.02),(0,-.13,-1.02)],.018,b); tube([(-1.02,.02,.12),(-.5,-.09,.42),(0,-.12,.5),(.5,-.09,.42),(1.02,.02,.12)],.014,b)
    q=mesh([(0,-.1,-.88),(.3,0,-1.28),(-.3,0,-1.28)],[(0,1,2)],mat(c3,.6),smooth=False)
for n,c in(('kite1',('#d81b1b','#ffd21f','#1450b8')),('kite2',('#1450b8','#ffffff','#e5371f')),('kite3',('#0f8f4a','#ffd21f','#d81b1b')),('kite4',('#ffc400','#ff8a00','#c2185b'))): m(n,128,0,(0,0,-16))(lambda c=c:kite(*c))
def balloon(c):
    ma=mat(c,.12,coat=1,ss=.3,trans=.12); lathe([(0,.0)]+[(.86*sin(pi*t/40)*(1-.18*(1-t/40)**2*1.2),1.0-1.0*cos(pi*t/40)*(1.12 if t<20 else 1)) for t in range(2,41)],ma,72); lathe([(.09,-.2),(.04,-.13),(.06,-.02)],ma)
for n,c in(('bal_r','#d3141f'),('bal_b','#1565d8'),('bal_y','#f8b500'),('bal_p','#e83e8c'),('bal_g','#12a150'),('bal_v','#7b2fd0')): m(n,144,4)(lambda c=c:balloon(c))
@m('bal_h',144,0,(0,0,18))
def _(): 
    ma=mat('#d3102a',.14,metal=.25,coat=1)
    def f(u,v): a=2*pi*u; b=pi*v; x=16*sin(a)**3/17; z=(13*cos(a)-5*cos(2*a)-2*cos(3*a)-cos(4*a))/17; s=sin(b)**.55; return (x*s,.42*cos(b),z*s)
    surf(f,ma,120,40)
def gift(c1,c2):
    a=mat(c1,.35,coat=.3); r=mat(c2,.25,metal=.3,coat=.5); box((1.3,1.3,1),(0,0,-.1),a,.03); box((1.38,1.38,.3),(0,0,.45),a,.03); box((.24,1.41,1.21),(0,0,0),r,.01); box((1.41,.24,1.21),(0,0,0),r,.01)
    for i in range(8): z=45*i; surf(lambda u,v:(((u-.5)*.22)*cos(rad(z))-(.05+.5*sin(pi*v))*sin(rad(z)),((u-.5)*.22)*sin(rad(z))+(.05+.5*sin(pi*v))*cos(rad(z)),.62+.34*sin(pi*v*2)*.6+.32*v),r,4,24)
m('gift1',160,24,(0,0,32))(lambda:gift('#b3121d','#f3c04a')); m('gift2',160,24,(0,0,32))(lambda:gift('#1b5fc1','#f5f7fa'))
@m('cake',224,20)
def _():
    cr=mat('#fff4e6',.45,ss=.3); ch=mat('#f7a8c4',.4,ss=.3); lathe([(0,-1),(1.25,-1),(1.27,-.97),(1.25,-.94),(0,-.94)],mat('#e8ecf0',.1,metal=.6)); lathe([(0,-.94),(.98,-.94),(1,-.9),(1,-.4),(.96,-.34),(0,-.34)],cr); lathe([(0,-.34),(.64,-.34),(.66,-.3),(.66,.12),(.62,.18),(0,.18)],ch)
    for r,z,n,b in((1,-.36,34,.075),(1.0,-.88,34,.08),(.66,.16,24,.06),(.68,-.29,24,.06)):
        for i in range(n): a=2*pi*i/n; ball(b,(r*cos(a),r*sin(a),z),cr if r>.7 or z<0 else cr,seg=10)
    for i in range(8): a=2*pi*i/8+.2; ball(.09,(.82*cos(a),.82*sin(a),-.24),mat('#b80f1f',.12,coat=1))
    for i,c in enumerate(('#3aa0ff','#ffd23c','#ff5a7a','#58c46a','#b06bff')): a=2*pi*i/5-.3; x,y=.38*cos(a),.38*sin(a); tube([(x,y,.15),(x,y,.7)],.042,mat(c,.4,ss=.3)); tube([(x,y,.7),(x,y,.78)],.01,mat('#222222',.9))
@m('rings',128,36,(0,0,20))
def _():
    g=GOLD(); 
    for x,rx in((-.42,14),(.42,-12)): o=tube([(.75*cos(a/64*2*pi),.75*sin(a/64*2*pi),0) for a in range(64)],.1,g,cyc=True); o.location=(x,0,0); o.rotation_euler=(rad(rx),rad(rx),0)
    d=lathe([(0,-.2),(.24,.02),(.16,.12),(0,.12)],mat('#ffffff',.0,trans=1,ior=2.4),8,); d.location=(.42,-.75,.15); d.rotation_euler=(rad(70),0,0)
# ---------- rakhi, lanterns, Eid, Christmas, others
def rakhi(c1,c2):
    th=mat(c1,.6); y=GOLD(); [tube([(-2+4*t/40,.05*sin(t*.9+q*2.1),.05*cos(t*.9+q*2.1)) for t in range(41)],.035,mat(c,.6)) for q,c in enumerate((c1,'#f2c01e',c1))]; o=petal(.62,.34,mat(c2,.5,sheen=.4),cup=.3,curl=.1); ring(o,14,10,.12,.0); drop(o); o=petal(.44,.28,mat(c1,.5,sheen=.4),cup=.3,curl=.1); ring(o,12,16,.1,.07,12); drop(o)
    lathe([(0,.1),(.24,.1),(.24,.17),(.18,.2),(0,.2)],y); ball(.13,(0,0,.22),mat('#d0102a',.05,coat=1,trans=.4),(1,1,.7)); [ball(.05,(.24*cos(i*pi/6),.24*sin(i*pi/6),.17),mat('#fffdf5',.15,coat=1),seg=12) for i in range(12)]
    for s in(-1,1): [ball(.09,(s*x,0,0),y if q%2 else mat('#fffdf5',.2,coat=1),seg=14) for q,x in enumerate((.95,1.12,1.28))]
m('rakhi1',224,70)(lambda:rakhi('#c8102e','#f59e0b')); m('rakhi2',224,70)(lambda:rakhi('#7b2fd0','#ff6fa8')); m('rakhi3',224,70)(lambda:rakhi('#0b7a4b','#ffd23c'))
@m('lantern',160,-6)
def _():
    p=mat('#ff9a3c',.8,grad=[(0,'#ffe08a'),(.25,'#ffb347'),(.7,'#f27a1a'),(1,'#c9500c')],emit='#ff8a2a',es=.55,bump=.25,bscale=5); lathe([(.52,-1),(.6,-.7),(.72,0),(.7,.55),(.5,.85),(.2,.96),(0,.98)],p,64,lambda a,j:.025*sin(a*4)); tube([(.52*cos(a/40*2*pi),.52*sin(a/40*2*pi),-1) for a in range(40)],.025,mat('#8a5a2a',.7),cyc=True)
@m('fanous',224,8,(0,0,16))
def _():
    g=mat('#c9922e',.25,metal=1); gl=mat('#ffb52e',.3,emit='#ff9a1f',es=1.1,alpha=.95); gb=mat('#22a6b3',.3,emit='#1aa3b0',es=.5); n=8
    q=lathe([(.38,-.55),(.62,-.1),(.55,.5),(.3,.72)],gl,n); q.data.polygons.foreach_set('use_smooth',[False]*len(q.data.polygons))
    for i in range(n):
        a=2*pi*i/n; tube([(.385*cos(a),.385*sin(a),-.55),(.63*cos(a),.63*sin(a),-.1),(.56*cos(a),.56*sin(a),.5),(.3*cos(a),.3*sin(a),.72)],.03,g); a+=pi/n; s=petal(.42,.3,g,cup=.0,curl=0); s.matrix_world=T((.6*cos(a),.6*sin(a),0))@Rz(math.degrees(a)-90)@Rx(88)@T((0,-.05,0)); ball(.09,(.62*cos(a),.62*sin(a),-.12),gb,seg=12)
    for r,z in((.39,-.55),(.62,-.1),(.56,.5)): tube([(r*cos(2*pi*i/n),r*sin(2*pi*i/n),z) for i in range(n)],.035,g,cyc=True)
    lathe([(0,-.95),(.2,-.95),(.24,-.88),(.12,-.8),(.28,-.66),(.42,-.55)],g); lathe([(.32,.72),(.36,.78),(.34,.95),(.2,1.15),(.06,1.3),(.05,1.4),(0,1.42)],g); tube([(.12*cos(a/20*2*pi),0,1.53+.12*sin(a/20*2*pi)) for a in range(20)],.025,g,cyc=True)
def moon(ph):
    w=bpy.context.scene.world.node_tree.nodes['Background'].inputs; w[1].default_value=.02
    for l in [o for o in bpy.context.scene.collection.objects if o.type=='LIGHT']: bpy.data.objects.remove(l)
    l=bpy.data.lights.new('s','SUN'); l.energy=6 if ph else 3.9; l.angle=.02; o=link(bpy.data.objects.new('s',l)); o.rotation_euler=(rad(84),0,rad(-9)) if not ph else (rad(96),0,rad(118))
    random.seed(12); mm=mat('#ece7d8',.95,col2='#8f8c86',nscale=1.35,bump=.16 if not ph else .3,bscale=11,mix=.55); b=ball(1,(0,0,0),mm,seg=160)
    vs=b.data.vertices; cr=[(Vector((R(-1,1),R(-1,1),R(-1,1))).normalized(),R(.02,.11)) for _ in range(260)]
    for v in vs:
        n=v.co.normalized(); d=0
        for c,r in cr:
            q=(n-c).length/r
            if q<1.35: d+=r*(.3 if not ph else .8)*(.16*(max(0,1.35-q)*(1 if q>1 else 0))-(.13*(1-q*q) if q<1 else 0))
        v.co=n*(1+d)
m('moon',256,0)(lambda:moon(0)); m('crescent',224,0)(lambda:moon(1))
@m('tree',256,8)
def _():
    random.seed(7); ms=[mat(c,.7) for c in('#1c5a2a','#246b33','#15471f')]; tube([(0,0,-1.6),(0,0,-1.1)],.13,mat('#5b3a1e',.9,bump=.6))
    for i in range(2600):
        t=R(0,1)**.75; z=1.35-2.55*t; r=(.06+.98*t)*(1-.16*((t*7)%1)); a=R(0,6.3); q=R(.75,1); L=R(.1,.2); x,y=r*q*cos(a),r*q*sin(a); tube([(x*.75,y*.75,z+.08),(x,y,z),(x+L*cos(a),y+L*sin(a),z-.07)],.016,random.choice(ms),[1.2,1,.2],res=1)
    cs=[('#c8102e',0),('#f3b52e',1),('#1f6fd0',0),('#e9edf2',1)]
    bm=[mat(c,.12,metal=.7,coat=1) for c,_ in cs]
    for i in range(46): t=(i+.7)/46; z=1.25-2.4*t; a=i*2.4; r=.1+.98*t; ball(.075,(r*cos(a),r*sin(a),z),bm[i%4],seg=16)
    for i in range(90): t=(i+.5)/90; z=1.3-2.45*t; a=t*2*pi*6; r=.09+1.0*t; ball(.022,(r*cos(a),r*sin(a),z),mat('#fff2b0',.5,emit='#ffd76a',es=5),seg=8)
    star5(.26,(0,-.02,1.52))
def star5(r,loc):
    V=[(0,-.12*r*2.2,0),(0,.12*r*2.2,0)]+[((r if i%2==0 else r*.42)*sin(i*pi/5),0,(r if i%2==0 else r*.42)*cos(i*pi/5)) for i in range(10)]; F=[(0,2+i,2+(i+1)%10) for i in range(10)]+[(1,2+(i+1)%10,2+i) for i in range(10)]; o=mesh(V,F,GOLD(),smooth=False); o.location=loc
m('star3d',112,0,(0,0,18))(lambda:star5(1,(0,0,0)))
def bauble(c): ball(.9,(0,0,0),mat(c,.1,metal=.65,coat=1),seg=64); lathe([(0,.86),(.17,.86),(.17,1.04),(0,1.05)],GOLD()); tube([(.09*cos(a/16*2*pi),0,1.12+.09*sin(a/16*2*pi)) for a in range(16)],.02,GOLD(),cyc=True)
m('bauble_r',112,4)(lambda:bauble('#c8102e')); m('bauble_g',112,4)(lambda:bauble('#e2a21c'))
@m('bell',144,6)
def _():
    g=GOLD(); lathe([(.82,-.72),(.8,-.66),(.62,-.4),(.5,0),(.44,.35),(.3,.58),(0,.64)],g); ball(.15,(0,0,-.74),g); [ball(.17,(s*.24,-.1,.72),mat('#c8102e',.15,coat=1)) for s in(-1,1)]; ma=mat('#1c5a2a',.3,coat=.5)
    for s in(-1,1): o=petal(.85,.42,ma,shape=lambda v:max(.04,sin(pi*v)**.8*(1+.35*sin(v*22))),cup=.3); o.matrix_world=T((0,-.06,.7))@Ry(s*68)@Rx(90)
@m('snowman',224,6)
def _():
    s=mat('#f6faff',.8,ss=.4,bump=.35,bscale=9); k=mat('#15161a',.6); ball(.72,(0,0,-.75),s,(1,1,.92)); ball(.52,(0,0,.22),s); ball(.37,(0,0,.94),s)
    lathe([(0,1.24),(.46,1.24),(.46,1.28),(.29,1.29),(.27,1.72),(0,1.73)],k); tube([(.285*cos(a/30*2*pi),.285*sin(a/30*2*pi),1.34) for a in range(30)],.045,mat('#c8102e',.6),cyc=True)
    [ball(.04,(x,-.335,1.03),k,seg=10) for x in(-.13,.13)]; [ball(.045,(0,-.5+.02*i,.4-.22*i),k,seg=10) for i in range(3)]; [ball(.022,(.17*sin(a),-.345-.0*a,.86-.12*cos(a)+.02),k,seg=8) for a in(-.9,-.45,0,.45,.9)]
    q=lathe([(.055,0),(.04,.18),(0,.4)],mat('#ee6a00',.6)); q.matrix_world=T((0,-.34,.94))@Rx(90); r=mat('#c8102e',.85,sheen=.6,bump=.4,bscale=30); tube([(.36*cos(a/30*2*pi),.36*sin(a/30*2*pi)-.02,.62) for a in range(30)],.1,r,cyc=True); tube([(.16,-.42,.6),(.2,-.55,.35),(.18,-.58,.05)],.09,r)
    w=mat('#5b3a1e',.9); [tube([(x*.45,0,.3),(x*.95,-.1,.6),(x*1.12,-.1,.78)],.03,w) for x in(-1,1)]; [tube([(x*.95,-.1,.6),(x*1.15,-.1,.6)],.02,w) for x in(-1,1)]
@m('cross',192,4,(0,0,20))
def _(): w=mat('#7a4a24',.6,col2='#5a3216',nscale=3,bump=.3,bscale=8); box((.3,.24,2.3),(0,0,0),w,.03); box((1.4,.25,.3),(0,0,.45),w,.03)
def egg(c1,c2,c3):
    ma=mat(c1,.25,coat=.6,grad=[(0,c1),(.3,c1),(.32,c2),(.4,c2),(.42,c3),(.56,c3),(.58,c2),(.66,c2),(.68,c1),(1,c1)]); lathe([(.74*sin(pi*t/50)*(1-.17*cos(pi*(1-t/50))*1.0),-cos(pi*t/50)*1.0) for t in range(51)],ma,72); [ball(.05,(.735*cos(a),.735*sin(a),-.03),mat('#ffffff',.3),seg=10) for a in[2*pi*i/14 for i in range(14)]]
m('egg1',112,4,(0,14,0))(lambda:egg('#7ec8f0','#ffffff','#f58fb8')); m('egg2',112,4,(0,-12,0))(lambda:egg('#ffd86b','#ffffff','#7fc46b'))
@m('tulip',192,10)
def _():
    g=mat('#3f8a2e',.5); tube([(0,0,-1.5),(.04,0,-.6),(0,0,.2)],.05,g); ma=mat('#e23b5a',.4,grad=[(0,'#ffd86b'),(.25,'#e8506a'),(1,'#c81f48')],ss=.2)
    for n,o0,s in((3,0,1),(3,60,1.04)): o=petal(.95,.82,ma,shape=lambda v:sin(pi*min(1,v*.88+.12))**.6,cup=.75,curl=.1); ring(o,n,82,.06 if s==1 else .1,.15,o0,s); drop(o)
    for a,L in((20,1.2),(200,1.0)): o=petal(L,.3,g,shape=oval,cup=.6,curl=-.25); o.matrix_world=T((0,0,-1.45))@Rz(a+70)@Rx(68)
# ---------- national, harvest, fire, sky
def cloth(tex,w,h,amp=.12):
    im=bpy.data.images.load(os.path.abspath(tex)); ma=mat('#ffffff',.75); nt=ma.node_tree; t=nt.nodes.new('ShaderNodeTexImage'); t.image=im; nt.links.new(t.outputs[0],nt.nodes['Principled BSDF'].inputs[0]); return surf(lambda u,v:(u*w,amp*u**.6*sin(u*8.5+v*1.2)*1.3,(v-.5)*h-.05*u*u+.02*sin(u*7)),ma,70,24)
@m('flag',256,4)
def _(): f=cloth('flag.png',1.8,1.2); f.location=(.05,0,.9); tube([(0,0,-1.7),(0,0,1.62)],.045,mat('#c9cdd2',.25,metal=.9)); ball(.08,(0,0,1.66),GOLD())
@m('dhwaj',224,4)
def _():
    ma=mat('#ff7a00',.75,grad=[(0,'#d94f00'),(.12,'#ff8a1a'),(.88,'#ff8a1a'),(1,'#d94f00')]); f=surf(lambda u,v:(u*1.7,.16*u**.6*sin(u*8.5)*1.3,(v-.5)*1.15*(1-u*.0)*1.0*(1 if True else 0)*(1-abs(.0))),ma,70,24)
    for v in f.data.vertices: u=v.co.x/1.7; k=(v.co.z/.575); v.co.x*= (1-.42*(1-abs(k))*1) ; 
    f.location=(.05,0,.95); tube([(0,0,-1.7),(0,0,1.62)],.045,mat('#8a5a2a',.5)); q=lathe([(0,.0),(.07,.05),(.05,.12),(0,.3)],GOLD()); q.location=(0,0,1.6)
@m('wheat',192,0,(0,10,0))
def _():
    random.seed(4); g=[mat(c,.55,ss=.1) for c in('#e2ab3c','#f0c25a','#cf9428')]; tube([(0,0,-1.7),(.02,0,-.3),(0,0,1.1)],.028,g[2],[1.2,1,.6])
    for i in range(26):
        z=-.3+1.5*i/26; s=1 if i%2 else -1; o=ball(.16,(s*.1,R(-.06,.06),z),random.choice(g),(.5,.5,1),seg=14,rot=(0,rad(s*24),0)); tube([(s*.14,0,z+.12),(s*.26,R(-.1,.1),z+.55),(s*.34,R(-.1,.1),z+.85)],.007,g[1],[1,.8,.2],res=2)
    o=petal(1.1,.16,g[1],shape=oval,cup=.5,curl=-.4); o.matrix_world=T((0,0,-1.1))@Ry(24)@Rx(82)
@m('cane',192,0,(0,16,0))
def _(): 
    c=mat('#7f9a3a',.35,col2='#a88a3a',nscale=2,coat=.4); [tube([(0,0,-1.6+i*.5),(0,0,-1.13+i*.5)],.12,c) for i in range(5)]; [tube([(.125*cos(a/20*2*pi),.125*sin(a/20*2*pi),-1.13+i*.5+.015) for a in range(20)],.022,mat('#d9cf9a',.5),cyc=True) for i in range(5)]; g=mat('#3f8f2c',.5)
    for i in range(7): o=petal(R(1.0,1.4),.17,g,shape=oval,cup=.5,curl=-.75); o.matrix_world=T((0,0,.8))@Rz(i*51)@Rx(66)
@m('logs',256,14)
def _():
    random.seed(9)
    for i in range(9): a=2*pi*i/9+R(-.1,.1); b=mat('#4a2c17',.95,col2='#23130a',nscale=4,bump=1,bscale=9); tube([(1.05*cos(a),1.05*sin(a),-.5),(.5*cos(a),.5*sin(a),.12),(.05*cos(a)-.1*cos(a),.05*sin(a)-.1*sin(a),.72)],.13,b,[1.1,1,.85]); 
    e=mat('#ff5a0a',.8,emit='#ff4a06',es=3,col2='#5a1204',nscale=6); [ball(R(.12,.2),(R(-.5,.5),R(-.6,.3),-.5+R(0,.12)),e,(1,1,.6),seg=12) for i in range(20)]; [ball(R(.12,.17),(1.18*cos(2*pi*i/20),1.18*sin(2*pi*i/20),-.55),mat('#7a746c',.9,bump=.5),(1,1,.75),seg=14) for i in range(20)]
@m('anar',128,12,(0,0,20))
def _():
    import os; ma=mat('#c2121d',.4,grad=[(0,'#7a0c14'),(.08,'#f3c04a'),(.16,'#c2121d'),(.45,'#1b3fa0'),(.55,'#f3c04a'),(.62,'#c2121d'),(.9,'#f3c04a'),(1,'#5a3a10')]); lathe([(.7,-.7),(.62,-.4),(.32,.35),(.17,.62),(.1,.66)],ma,72); lathe([(0,-.74),(.72,-.74),(.74,-.7),(.7,-.68)],mat('#d9b98a',.8)); [star5(.11,(.54*sin(a),-.54*cos(a),-.25)) for a in(-.8,0,.8)]
@m('chakri',96,60)
def _(): tube([((.08+.12*t/60*3.6/3.6*4.2*.42)*cos(t*.42),(.08+.12*t/60*4.2*.42)*sin(t*.42),0) for t in range(100)],.034,mat('#b3121d',.6,col2='#8a5a2a',nscale=9)); ball(.1,(0,0,.02),mat('#1b3fa0',.4),(1,1,.5))
@m('boat',192,24,(0,0,22))
def _():
    ma=mat('#4f7d2a',.5,col2='#7a9a3e',nscale=3,ss=.1); f=lambda u,v:((v-.5)*2.2,(2*u-1)*.62*sin(pi*v)**.6,.42*(2*u-1)**2*sin(pi*v)**.4+.5*abs(v-.5)**2*1.4-.3); surf(f,ma,20,40,.03)
    random.seed(2); 
    for c in('#f26a00','#f7b500','#c8102e'):
        o=petal(.26,.18,mat(c,.6,ss=.2),cup=.5,ruf=.1)
        for i in range(26): dup(o,T((R(-.7,.7),R(-.28,.28),-.16+R(0,.08)))@Rz(R(0,360))@Rx(R(10,60)))
        drop(o)
    k=lathe([(0,-.12),(.16,-.12),(.27,.06),(.25,.07),(.12,-.02),(0,-.02)],mat('#a8481f',.6)); k.location=(0,0,.08); tube([(0,0,.08),(0,-.02,.24)],.025,mat('#e9dcc0',.9))
@m('fly1',128,90)
def _(): fly('#f28c0f','#201008')
@m('fly2',128,90)
def _(): fly('#2a7de1','#0a1026')
def fly(c,k):
    a=mat(c,.45,grad=[(0,k),(.1,c),(.72,c),(.86,k),(1,k)],sheen=.3); w=mat('#fff7e6',.5); b=mat(k,.7); v=mat(k,.6)
    for s in(-1,1):
        for L,W,an,sh in((1.15,1.0,52,lambda v:min(1,v*1.25+.06)**1.1*(1-max(0,v-.82)*2.2)),(.88,.9,118,lambda v:min(1,v*1.5+.08)*(1-max(0,v-.7)*1.6))):
            o=petal(L,W,a,shape=sh,cup=0,curl=.05,nu=20,nv=24); X=T((s*.05,.05 if an<90 else -.05,.02 if an<90 else 0))@Rz(-s*an); o.matrix_world=X
            for q in range(5): t=tube([(((q-2)/2.4)*W*sh(y/8)*.5,L*y/8,.05*L*(y/8)**2+.012) for y in range(9)],.009,v,[1.3-.1*y for y in range(9)],res=2); t.matrix_world=X
            for q in range(5): d=ball(.034,(((q-2)/2.5)*W*sh(.9)*.5,L*.92,.06),w,(1,1,.3),seg=8); d.matrix_world=X@d.matrix_basis
    lathe([(0,-.5),(.05,-.42),(.075,-.1),(.09,.1),(.06,.25),(0,.32)],b).rotation_euler=(-pi/2,0,0)
    for s in(-1,1): tube([(0,.28,.03),(s*.12,.55,.08),(s*.2,.72,.08)],.01,b)
for i,fl in enumerate((52,20,-14,-38)):
    def dove(fl=fl):
        w=mat('#fbfbf8',.7,ss=.15,sheen=.3); ball(.34,(0,0,0),w,(1.75,.8,.8),rot=(0,rad(-10),0)); ball(.2,(.62,0,.24),w,(1.1,.9,.95)); q=lathe([(.05,0),(.0,.17)],mat('#e0a08a',.5)); q.matrix_world=T((.8,0,.22))@Ry(98); [ball(.028,(.71,s*.15,.3),mat('#111111',.2,coat=1),seg=8) for s in(-1,1)]
        for a in(-24,-12,0,12,24): o=petal(.72,.2,w,shape=lambda v:min(1,v*2+.4)*(1-max(0,v-.9)*3),cup=0,curl=0); o.matrix_world=T((-.45,0,.02))@Rz(90+a)
        for s in(-1,1):
            for i in range(11): o=petal(.62+.65*sin(pi*(i+2)/14),.21,w,shape=lambda v:min(1,v*3+.4)*(1-max(0,v-.88)*4),cup=.1,curl=.12); t=i/10; o.matrix_world=T((.12,0,.12))@Matrix.Rotation(rad(s*fl),4,'X')@T((.18-.35*t*.4,s*(.12+.62*t),.01*i))@Rz((0 if s>0 else 180)+s*(72-62*t))
    m('dove%d'%(i+1),144,12,(0,0,-34))(dove)
@m('note1',88,0,(0,0,14))
def _(): k=mat('#16171c',.12,coat=1); ball(.3,(-.45,0,-.7),k,(1.15,.5,.8),rot=(0,rad(-20),0)); ball(.3,(.55,0,-.55),k,(1.15,.5,.8),rot=(0,rad(-20),0)); tube([(-.15,0,-.65),(-.15,0,.75)],.05,k); tube([(.85,0,-.5),(.85,0,.95)],.05,k); mesh([(-.2,-.06,.55),(.9,-.06,.75),(.9,-.06,1.0),(-.2,-.06,.8),(-.2,.06,.55),(.9,.06,.75),(.9,.06,1.0),(-.2,.06,.8)],[(0,1,2,3),(7,6,5,4),(0,4,5,1),(3,2,6,7),(1,5,6,2),(0,3,7,4)],k,smooth=False)
@m('note2',88,0,(0,0,14))
def _(): k=mat('#d49a1e',.18,metal=1); ball(.32,(-.2,0,-.7),k,(1.15,.5,.8),rot=(0,rad(-20),0)); tube([(.12,0,-.65),(.12,0,1)],.05,k); tube([(.12,0,.98),(.3,0,.6),(.55,0,.35),(.5,0,-.05)],.07,k,[1.6,1.3,.9,.1])
@m('fir',160,90)
def _():   # fir twig for the Christmas garland
    random.seed(3); ms=[mat(c,.65) for c in('#1c5a2a','#2a7a3a','#174a22')]; tube([(-1.2,0,0),(1.2,0,0)],.04,mat('#5b3a1e',.9))
    for i in range(520): x=R(-1.25,1.15); a=R(0,6.3); L=R(.28,.5); tube([(x,0,0),(x+L*.45,L*cos(a),L*sin(a))],.014,random.choice(ms),[1,.25],res=1)
    for i,x in enumerate((-.3,.05,-.1)): ball(.13,(x,[.1,.05,-.16][i],.42),mat('#c8102e',.12,coat=1))
@m('holly',112,90)
def _():
    ma=mat('#17602b',.25,coat=.8,col2='#237a38'); 
    for a in(60,-60): o=petal(1.1,.62,ma,shape=lambda v:max(.03,sin(pi*v)**.8*(1+.3*sin(v*24))),cup=.3); o.rotation_euler=(0,0,rad(a))
    [ball(.17,(x,y,.16),mat('#c8102e',.1,coat=1)) for x,y in((-.14,-.05),(.15,-.03),(0,.17))]
if __name__=='__main__':
    want=sys.argv[1:]; 
    for n,(f,px,el,v,sm) in M.items():
        if want and n not in want: continue
        t=time.time(); reset(); random.seed(1)
        try: f(); shot(n,px,el,v,samples=sm); print('DONE',n,round(time.time()-t,1),flush=True)
        except Exception as e: import traceback; print('ERR',n,repr(e),traceback.format_exc()[-400:],flush=True)
