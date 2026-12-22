"""Basant Panchami: Gurdwara Nirmal Takht Baba Budha Sahib Ji at Dakoha, Jalandhar, with its mela, and the Saraswati puja.
   python3 basant.py [name ...] → outb/<name>.png + .json · then python3 pack.py"""
import sys,time,random; import lib; from lib import *
from forces import plate,hullx,spline
lib.OUT='outb'; os.makedirs('outb',exist_ok=True)
R=random.uniform; M={}
def m(n,px,el=0,view=None,samples=None):
    def d(f): M[n]=(f,px,el,view,samples); return f
    return d
def arch(w,h,n=18,cusp=0):
    """outline of a pointed (and cusped) arch, foot to foot, in x, z"""
    s=h-w*.62; P=[(-w/2,0),(-w/2,s)]
    for i in range(1,n): t=i/n; a=pi*t; x=-w/2*cos(a)*(1-cusp*abs(sin(a*4.5))*.5); z=s+w*.62*sin(a)**.78*(1-cusp*abs(sin(a*4.5))*.35); P.append((x,z))
    return P+[(w/2,s),(w/2,0)]
def panel(P,y,ma,t=.01,x=0,z=0,X=None): o=plate(P,t,ma); o.matrix_world=(X or Matrix())@T((x,y,z))@Rx(90); return o
def frame(P,y,r,ma,x=0,z=0,X=None): o=tube([(a+x,y,b+z) for a,b in P],r,ma,res=3); o.matrix_world=(X or Matrix()); return o
def ribdome(r,x,y,z,ma,h=1.0,n=22):
    """a ribbed onion dome on a lotus neck, with its finial"""
    P=[(.80,0),(.90,.05),(1.0,.2),(1.04,.38),(1.0,.56),(.88,.74),(.68,.9),(.44,1.04),(.2,1.16),(.06,1.27)]; Q=[]
    for i in range(len(P)*4-3): j=min(i//4,len(P)-2); f=(i-4*j)/4; Q.append((r*(P[j][0]+(P[j+1][0]-P[j][0])*f),r*h*(P[j][1]+(P[j+1][1]-P[j][1])*f)))
    lathe(Q,ma,n*6,lambda a,j:.028*abs(sin(a*n/2))**.6-.014).location=(x,y,z)
    lathe([(r*.7,-.02*r),(r*.98,0),(r*1.02,.04*r),(r*.86,.09*r)],ma,48).location=(x,y,z); o=petal(r*.34,r*.2,ma,cup=.3,curl=.5,nu=6,nv=6)
    for i in range(20): dup(o,T((x,y,z+r*h*1.02))@Rz(18*i)@T((0,r*.12,0))@Rx(-38))
    drop(o); g=GOLD(); tube([(x,y,z+r*h*1.24),(x,y,z+r*h*1.75)],r*.028,g); [ball(r*q,(x,y,z+r*h*k),g,seg=12) for q,k in((.085,1.34),(.06,1.5),(.04,1.64))]
W0=lambda: mat('#e9e6f0',.7,col2='#dcd8e8',nscale=1.4,bump=.05,bscale=40)
@m('gurdwara',940,4)
def _():
    w=W0(); sh=mat('#c9c5da',.75); d=mat('#3a3f4c',.55); dr=mat('#6b4a32',.6); wh=mat('#f6f4fa',.6); gr=mat('#7f9a92',.5)
    # ---- the middle: three bays, the centre one a tall arch
    box((3.0,1.2,4.1),(0,.6,2.05),w,.02)
    for x in(-1.5,-.62,.62,1.5):
        tube([(x,-.04,0),(x,-.04,4.1)],.085,w); [tube([(x-.1,-.06,z),(x+.1,-.06,z)],.05,wh) for z in(.3,1.45,3.55)]; [ball(.022,(x+q,-.12,.4+i*.105),sh,seg=6) for i in range(29) for q in(-.035,.035)]
        ribdome(.13,x,-.03,4.42,wh,1.05,10); lathe([(.09,0),(.15,.02),(.15,.05),(.08,.08),(.08,.26),(.15,.29),(.16,.32)],w,20).location=(x,-.03,4.1)
    for z,q in((1.42,.1),(3.62,.1),(4.08,.16)): box((3.24,.22+q,.07),(0,-.02,z),wh,.02)
    for i in range(24): x=-1.44+i*.125; panel(arch(.1,.15,6),-.1,sh,.02,x,3.9)
    # balustrade on the roof
    for i in range(15): x=-1.33+i*.19; tube([(x,-.05,4.12),(x,-.05,4.34)],.018,w)
    tube([(-1.42,-.05,4.35),(1.42,-.05,4.35)],.03,wh)
    A=arch(.98,2.35,26,.16); panel(A,-.05,sh,.05,0,1.35); frame(A,-.1,.035,wh,0,1.35); frame(arch(1.14,2.52,20),-.1,.022,w,0,1.35); panel(arch(.86,2.15,26,.16),-.07,mat('#d9d5e6',.75),.04,0,1.37)
    def jharokha(x,z,s,n=3):
        """a bay window on brackets"""
        for i in range(5): t=i/4; box((s*(.5+.62*t),.1+.2*t,.05*s),(x,-.08-.09*t,z-.34*s+.085*s*i),wh if i%2 else w,.01)
        box((1.2*s,.36,.05),(x,-.2,z+.03),wh,.01); box((1.12*s,.3,.82*s),(x,-.17,z+.46*s),w,.02)
        for i in range(n):
            xx=x+(i-(n-1)/2)*.36*s; panel(arch(.29*s,.66*s,12,.14),-.325,d,.02,xx,z+.1*s); frame(arch(.31*s,.68*s,12,.14),-.335,.014*s,wh,xx,z+.1*s); box((.26*s,.02,.2*s),(xx,-.345,z+.2*s),gr,0)
        for i in range(n+1): tube([(x+(i-n/2)*.36*s,-.34,z+.06*s),(x+(i-n/2)*.36*s,-.34,z+.84*s)],.022*s,wh)
        q=surf(lambda u,v:(x+(u-.5)*1.3*s,-.17-.3*sin(pi*v)*1,z+.88*s+.13*s*(1-abs(2*v-1))**.6*(1-.75*(2*u-1)**2)),wh,16,10); box((1.34*s,.44,.045*s),(x,-.19,z+.87*s),wh,.01)
    jharokha(0,1.95,.72); jharokha(-1.06,1.98,.5); jharokha(1.06,1.98,.5)
    for x in(-1.06,1.06):
        [panel([(-.27,0),(.27,0),(.27,.34),(-.27,.34)],-.03,sh,.02,x,z) for z in(3.15,)]; frame([(-.27,0),(.27,0),(.27,.34),(-.27,.34),(-.27,0)],-.05,.013,wh,x,3.15); jharokha(x,.62,.36)
    P=arch(.5,1.06,12,.1); panel(P,-.07,dr,.04,0,.16); frame(arch(.56,1.12,12,.1),-.1,.026,wh,0,.16); [panel(arch(.24,.8,10,.1),-.07,dr,.04,x,.16) for x in(-.5+.08,.5-.08)]; [frame(arch(.27,.84,10,.1),-.1,.018,wh,x,.16) for x in(-.42,.42)]; box((1.24,.3,.05),(0,-.15,1.33),wh,.01)
    # ---- the kiosk on the roof and its dome
    for i in range(8): a=pi/8+i*pi/4; tube([(.42*cos(a),.5+.42*sin(a),4.1),(.42*cos(a),.5+.42*sin(a),4.86)],.035,wh)
    lathe([(.5,0),(.5,.08),(.44,.1)],w,8).location=(0,.5,4.1); lathe([(.42,0),(.62,.0),(.64,.04),(.46,.12)],wh,48).location=(0,.5,4.86)
    for i in range(8): a=i*pi/4; X=T((.41*cos(a),.5+.41*sin(a),4.2))@Rz(math.degrees(a)+90); frame(arch(.28,.62,10,.1),0,.02,w,0,0,X)
    box((.5,.5,.6),(0,.5,4.45),d,0); ribdome(.45,0,.5,4.95,w,1.0,20)
    # ---- wings with arched galleries
    for s in(-1,1):
        box((.62,.9,2.95),(s*1.78,.85,1.47),w,.01); box((.66,1.0,.06),(s*1.78,.82,2.95),wh,.01); box((.66,1.02,.05),(s*1.78,.82,1.45),wh,.01)
        for z in(.2,1.6): [ (panel(arch(.2,.86,10,.1),.38,d,.03,s*1.78+q,z),frame(arch(.22,.9,10,.1),.36,.016,wh,s*1.78+q,z)) for q in(-.12,.12)]
        for i in range(7): x=s*1.78-.27+i*.09; tube([(x,.36,2.98),(x,.36,3.16)],.014,w)
        tube([(s*1.78-.28,.36,3.17),(s*1.78+.28,.36,3.17)],.022,wh)
        # ---- the round towers
        cx,cy=s*2.62,.55; lathe([(.62,0),(.66,.0),(.66,.22),(.6,.26),(.6,1.4),(.68,1.43),(.68,1.5),(.6,1.53),(.6,3.05),(.7,3.1),(.7,3.2),(.62,3.24),(.62,3.56),(.74,3.62),(.74,3.7),(.6,3.74)],w,64).location=(cx,cy,0)
        for a in(-128,-90,-52):
            X=T((cx,cy,0))@Rz(a+90); [ (panel(arch(.26,.7,10,.1),-.605,sh,.02,0,z,X),frame(arch(.28,.74,10,.1),-.62,.014,wh,0,z,X)) for z in(.42,1.95)]; panel(arch(.13,.4,8),-.615,d,.02,0,2.05,X); box((.02,.02,.02),(0,0,0),w,0)
        for i in range(26): a=pi+pi*i/25; X=T((cx+.625*cos(a),cy+.625*sin(a),3.28))@Rz(math.degrees(a)+90); panel(arch(.1,.22,6),0,sh,.02,0,0,X)
        ribdome(.64,cx,cy,3.74,w,1.02,26)
    # ---- marble steps
    for i in range(5): box((2.1+.22*(4-i),1.0,.06),(0,-.35-.1*(4-i),.03+.045*i),mat('#dedbe2',.35,coat=.3),.005)
    box((7.0,2.4,.05),(0,.4,.0),mat('#cfcbd6',.6),0); mark('gr',(0,-.8,0))
@m('tree1',300,6)
def _():
    random.seed(5); tk=mat('#5a4430',.9,bump=.6); tube([(0,0,-2),(.05,0,-.9),(-.05,0,0),(.05,0,.7)],.16,tk,[1.3,1,.8,.4]); [tube([(0,0,-.4+i*.2),(R(-.9,.9),R(-.6,.6),.5+i*.18)],.07,tk,[1,.3]) for i in range(6)]
    ms=[mat(c,.65,ss=.1) for c in('#3f6b2a','#54843a','#2f5520','#6b9a44')]; o=[petal(.24,.13,q,cup=.2,curl=.15,nu=3,nv=4) for q in ms]; C=[(R(-1.05,1.05),R(-.7,.7),R(-.25,1.65),R(.4,.72)) for _ in range(24)]
    for i in range(5200): c=C[i%24]; v=Vector((R(-1,1),R(-1,1),R(-1,1))).normalized()*c[3]*R(.7,1); dup(o[i%4],T((c[0]+v.x,c[1]+v.y,c[2]+v.z*.8))@Rz(R(0,360))@Rx(R(-70,70)))
    [drop(q) for q in o]
# ---------------- the mela
@m('fw_rim',420,0)
def _():
    b=mat('#3f6fb8',.4,metal=.4); r=mat('#d8332e',.4,metal=.3); y=mat('#f2c230',.4)
    for s in(-.16,.16):
        for q in(1.0,.62): tube([(q*cos(a/72*2*pi),s,q*sin(a/72*2*pi)) for a in range(72)],.018,b if q==1 else r,cyc=True)
        for i in range(8): a=i*pi/4; tube([(0,s,0),(1.0*cos(a),s,1.0*sin(a))],.016,y if i%2 else b); tube([(.62*cos(a),s,.62*sin(a)),(1.0*cos(a+pi/8),s,1.0*sin(a+pi/8)),(.62*cos(a+pi/4),s,.62*sin(a+pi/4))],.009,r)
    for i in range(8): a=i*pi/4; tube([(cos(a),-.18,sin(a)),(cos(a),.18,sin(a))],.02,y)
    for i in range(32): a=i*pi/16; ball(.026,(1.0*cos(a),-.2,1.0*sin(a)),mat(['#fff2b0','#ff6b5a','#8fe08f','#8fc4ff'][i%4],.3,emit=['#ffe27a','#ff5a4a','#7ae07a','#7ab8ff'][i%4],es=1.2),seg=8)
    ball(.1,(0,0,0),y,(1,2.4,1))
@m('fw_stand',420,0)
def _():
    b=mat('#8a939c',.4,metal=.7); [tube([(s*.72,q,-1.42),(0,q*.6,0),],.035,b) for s in(-1,1) for q in(-.3,.3)]; [tube([(-.4,q,-.8),(.4,q,-.8)],.018,b) for q in(-.2,.2)]; ball(.06,(0,0,.0),b); box((1.7,.7,.06),(0,0,-1.44),mat('#6a5a48',.8),.01); mark('hub',(0,0,0)); mark('gr',(0,0,-1.45))
def car(c1,c2):
    a=mat(c1,.45,coat=.4); b=mat(c2,.45,coat=.4); d=mat('#4a4f55',.5,metal=.5); lathe([(.0,-.62),(.24,-.6),(.33,-.5),(.36,-.32),(.33,-.3),(.3,-.48),(0,-.54)],a,8); [tube([(.31*cos(q),.31*sin(q),-.32),(.3*cos(q),.3*sin(q),-.02)],.014,d) for q in(pi/4,3*pi/4,5*pi/4,7*pi/4)]; lathe([(.38,-.04),(.4,-.02),(.2,.1),(0,.16)],b,8); tube([(0,0,.12),(0,0,.26)],.02,d)
    for i,(x,c,t) in enumerate(((-.12,'#d98c2b','#ffc22e'),(.12,'#b5447a','#d8332e'))): ball(.1,(x,-.02,-.36),mat(c,.8),(1,.8,1.1)); ball(.062,(x,-.04,-.22),mat('#a9714b',.6)); ball(.075,(x,-.02,-.175),mat(t,.7),(1,1,.75))
    mark('pin',(0,0,.26))
for n,c in(('fw_car1',('#d8332e','#f2c230')),('fw_car2',('#2f7fd0','#f4f4f4')),('fw_car3',('#2f9a4f','#f28c1e'))): m(n,96,4)(lambda c=c:car(*c))
def stall(c1,c2,goods):
    w=mat('#7a5a38',.8); a=[mat(c1,.75),mat(c2,.75)]; box((2.4,.7,.85),(0,0,.42),mat(goods[0],.8),.02)
    for x in(-1.2,1.2): [tube([(x,y,0),(x,y,1.9+.25*(y>0))],.03,w) for y in(-.45,.45)]
    for i in range(12): x=-1.35+i*.225; plate([(0,-.75),(.226,-.75),(.226,.55),(0,.55)],.012,a[i%2],T((x,0,2.02))@Rx(13)); panel([(0,0),(.226,0),(.226,-.14),(.113,-.24),(0,-.14)],-.735,a[i%2],.01,x,1.86)
    random.seed(len(c1)+ord(c2[1])); cs=[mat(q,.5,coat=.3) for q in goods[1:]]
    for i in range(46): x=-1.1+(i%16)*.147; y=-.26+.22*(i//16); ball(R(.055,.085),(x,y,.9+.02*(i//16)),cs[i%len(cs)],(1,1,R(.7,1.3)),seg=10)
    for i in range(9): x=-1.05+i*.26; tube([(x,-.45,1.8),(x,-.45,1.62)],.006,w); ball(.075,(x,-.45,1.54),cs[(i*2)%len(cs)],seg=10)
m('stall1',260,8,(0,0,8))(lambda:stall('#f2b90f','#fff6df',('#b8432f','#f59a0c','#ffc44d','#e85a2a','#f7edd8','#c8102e'))); m('stall2',260,8,(0,0,-8))(lambda:stall('#d8332e','#fff6df',('#2f6fa8','#ff5aa0','#ffd23c','#58c46a','#3aa0ff','#ffffff')))
def person(kind,c1,c2,c3,pose=0,s=1):
    """someone of the sangat, seen from behind"""
    k=mat(c1,.85,sheen=.3,bump=.1,bscale=14); l=mat(c2,.85); h=mat(c3,.8,sheen=.3); sk=mat('#a9714b',.6,ss=.15); sho=mat('#3a2618',.6)
    lathe([(.0,.62),(.23,.6),(.27,.66),(.23,.95),(.2,1.12),(.235,1.34),(.22,1.44),(.09,1.52),(0,1.53)] if kind!='w' else [(0,.4),(.27,.38),(.3,.44),(.24,.85),(.18,1.1),(.215,1.32),(.2,1.42),(.085,1.5),(0,1.51)],k,40).scale=(1,.68,1)
    for q in(-1,1): tube([(q*.1,0,.66),(q*.11,0,.36),(q*.115,0,.06)],.082 if kind!='w' else .09,l,[1.1,.95,.8]); ball(.075,(q*.12,-.0,.04),sho,(.8,1.5,.6),seg=12)
    def arm(q,P): tube([(q*x,y,z) for x,y,z in P],.056,k,[1.1,1,.85]); ball(.05,(q*P[-1][0],P[-1][1],P[-1][2]),sk,seg=10)
    dn=[(.22,0,1.38),(.29,.02,1.12),(.27,.1,.88)]; upa=[(.22,0,1.38),(.33,.1,1.56),(.24,.2,1.84)]; fold=[(.22,0,1.38),(.27,.1,1.12),(.05,.26,1.22)]
    for q in(-1,1): arm(q,{0:dn,1:fold,2:upa if q>0 else [(.22,0,1.38),(.3,.1,1.2),(.16,.24,1.42)],3:upa}[pose])
    tube([(0,0,1.48),(0,0,1.6)],.055,sk); ball(.105,(0,0,1.68),sk,(.92,1,1.12))
    if kind=='m':
        ball(.142,(0,0,1.76),h,(1,1.06,.74)); [tube([(.138*cos(a/20*2*pi)*(1-.05*i),.146*sin(a/20*2*pi)*(1-.05*i),1.69+.034*i+.02*sin(a/20*2*pi+i)) for a in range(20)],.024,h,cyc=True,res=4) for i in range(5)]
    elif kind=='w':
        ball(.128,(0,-.01,1.7),h,(1,1.08,1.14)); surf(lambda u,v:((u-.5)*(.24+.34*min(1,v*2.2)),-.13-.07*sin(pi*min(1,v*1.4))-.02*sin(u*22)*v,1.72-.86*v),h,16,16)
    else: ball(.112,(0,-.01,1.71),h,(1,1.05,.98))
    mark('hand',(.24 if pose in(2,3) else .2,.2,1.86)); mark('gr',(0,0,0))
    if pose==2: g=mat('#c98a3a',.5); X=T((-.16,.24,1.42)); q=lathe([(.045,-.09),(.075,-.09),(.075,-.075),(.045,-.06),(.045,.06),(.075,.075),(.075,.09),(.045,.09)],mat('#f7f1e4',.7),20); q.matrix_world=X@Ry(90); q=tube([(-.2,0,0),(.2,0,0)],.013,g); q.matrix_world=X
for n,a in {'p1':('m','#f3ead6','#f7f4ea','#ffc21a',1),'p2':('w','#f5b919','#e09a12','#ffd84a',1),'p3':('m','#3f6fa8','#efe9dc','#f59a0c',0),'p4':('w','#c8386a','#f0d28a','#ffcf33',0),'p5':('m','#e8b21a','#fbf7ec','#d8332e',2),'p6':('c','#2f9a6a','#3a4a7a','#20140c',2),'p7':('w','#2f8f7a','#f3e6b8','#f2a81a',1),'p8':('m','#8a5a9a','#efe9dc','#ffd23c',3)}.items(): m(n,150,5)(lambda a=a:person(*a))
@m('sarson',210,4)
def _():
    random.seed(8); g=[mat(c,.6,ss=.15) for c in('#5f8f2c','#7aa83a','#4d7a24')]; y=[mat(c,.5,ss=.2,emit=c,es=.42) for c in('#ffd60a','#ffe338','#ffc800')]; fl=[petal(.095,.082,q,cup=.2,curl=.1,nu=4,nv=4) for q in y]; lf=[petal(.55,.2,q,shape=lambda v:sin(pi*min(1,v*.9+.08))**.7,cup=.3,curl=-.45,nu=6,nv=8) for q in g]
    for i in range(24):
        x,yy=R(-1.05,1.05),R(-.4,.4); h=R(.95,1.45); t=R(-.12,.12); tube([(x,yy,-.7),(x+t*.4,yy,-.7+h*.55),(x+t,yy,-.7+h)],.014,g[i%3],[1.3,1,.6]); [dup(lf[(i+j)%3],T((x+t*.3*j/3,yy,-.62+h*.17*j))@Rz(R(0,360))@Rx(R(18,50))@S(1.05-.18*j)) for j in range(4)]
        for j in range(38):
            q=j/38; a=j*2.4; r=.035+.12*(1-q)**.7; P=Vector((x+t+r*cos(a),yy+r*sin(a),-.7+h-.24+.32*q)); 
            for k in range(4): dup(fl[(i+j)%3],T(P)@Rz(math.degrees(a)+90*k)@Rx(R(8,34)))
    [drop(o) for o in fl+lf]
@m('sarson_f',56,74)
def _():
    y=mat('#ffd60a',.5,grad=[(0,'#d9c21a'),(.35,'#ffd000'),(1,'#ffe64a')],ss=.3); o=petal(1,.86,y,shape=lambda v:max(.05,sin(pi*min(1,.06+v**.85*.86)))**.6,cup=.2,curl=-.12); [dup(o,Rz(90*i+R(-5,5))@Rx(14)) for i in range(4)]; drop(o); g=mat('#a8b52a',.5); [tube([(0,0,0),(.13*cos(i*pi/3),.13*sin(i*pi/3),.3)],.03,g) for i in range(6)]; [ball(.055,(.14*cos(i*pi/3),.14*sin(i*pi/3),.32),mat('#ffb700',.5),seg=8) for i in range(6)]; ball(.07,(0,0,.3),g,seg=8)
@m('hedge',260,10)
def _():
    random.seed(3); g=[mat(c,.65) for c in('#3f7a24','#2f6420','#57923a')]; o=[petal(.2,.08,q,cup=.2,nu=3,nv=4) for q in g]; [dup(o[i%3],T((R(-1.5,1.5),R(-.3,.3),R(-.3,.12)))@Rz(R(0,360))@Rx(R(0,80))) for i in range(1500)]; [drop(q) for q in o]
    for c in('#f26a00','#ffc400','#ff9a1f'):
        ma=mat(c,.65,ss=.2,sheen=.3); p=petal(.075,.05,ma,cup=.5,ruf=.2,nu=4,nv=4)
        for i in range(30):
            x,y,z=R(-1.45,1.45),R(-.34,.1),R(-.05,.26)
            for k,(n,a) in enumerate(((12,10),(10,38),(7,66))): [dup(p,T((x,y,z))@Rx(28)@Rz(360*j/n+k*11)@T((0,.045-.014*k,.012*k))@Rx(a)) for j in range(n)]
        drop(p)
@m('nishan',420,0)
def _():
    o=mat('#f07a00',.75,sheen=.4,col2='#e06a00',nscale=3); tube([(0,0,-3),(0,0,2.9)],.05,o); [tube([(-.055,-.02,z),(.055,-.03,z+.09)],.012,mat('#ffb040',.7)) for z in[-2.9+i*.24 for i in range(24)]]; s=mat('#dfe4ea',.15,metal=1); hullx([(0,0,.02,.02)]*2,s,8) if 0 else None
    b=petal(.5,.13,s,shape=lambda v:max(.03,sin(pi*min(1,v*.8+.2))),cup=.1,curl=0); b.matrix_world=T((0,0,2.92))@Rx(90); [tube([(0,0,2.98),(q*.12,0,3.0)],.02,s) for q in(-1,1)]; box((.7,.7,.28),(0,0,-3.05),mat('#e6e3ee',.6),.03); mark('top',(0,0,2.72)); mark('gr',(0,0,-3.18))
# ---------------- the puja
@m('frame',720,0)
def _():
    g=mat('#e2a42c',.3,metal=1,bump=.12,bscale=16); g2=mat('#f4c65a',.22,metal=1); W,H=1.0,1.5
    for q,r,ma in((0,.075,g),(.1,.05,g2),(-.075,.028,g2)): tube([(-W-q,0,-H-q),(W+q,0,-H-q),(W+q,0,H+q),(-W-q,0,H+q)],r,ma,cyc=True)
    p=petal(.17,.1,g2,cup=.3,curl=.2,nu=6,nv=6)
    for i in range(26): 
        for s in(-1,1):
            z=-H+(i+.5)/26*2*H; dup(p,T((s*(W+.045),-.07,z))@Rx(90)@Rz(45 if i%2 else -45)@T((0,-.08,0)))
            if i<18: x=-W+(i+.5)/18*2*W; dup(p,T((x,-.07,s*(H+.045)))@Rx(90)@Rz(45 if i%2 else -45)@T((0,-.08,0)))
    drop(p); q=petal(.42,.2,g2,cup=.35,curl=.15)
    for a in(-72,-48,-24,0,24,48,72): dup(q,T((0,-.06,H+.12))@Rx(90)@Rz(a)@S(1 if abs(a)<50 else .8))
    drop(q); ball(.1,(0,-.12,H+.16),mat('#c2121d',.08,coat=1,trans=.3)); [ball(.075,(s*(W+.05),-.1,z),g2) for s in(-1,1) for z in(-H-.05,H+.05)]; mark('a',(-W+.05,0,H-.05)); mark('b',(W-.05,0,-H+.05))
@m('chowki',640,12)
def _():
    y=mat('#ffc61a',.7,col2='#f7b300',nscale=2,sheen=.5,bump=.08,bscale=10); r=mat('#c2121d',.6,sheen=.3); g=GOLD(bump=.2,bscale=30); w=mat('#7a3b16',.35,coat=.6)
    box((5.0,1.9,.12),(0,0,.0),y,.03); surf(lambda u,v:((u-.5)*5.0,-.96-.05*sin(u*58)*v-.03*v,.05-.86*v),y,240,10); surf(lambda u,v:((u-.5)*5.0,-.975-.05*sin(u*58)*(.72+.13*v)-.03,.05-.86*(.72+.13*v)),g,240,4); surf(lambda u,v:((u-.5)*5.0,-.975-.05*sin(u*58)*(.86+.14*v)-.03,.05-.86*(.86+.14*v)),r,240,4); surf(lambda u,v:((u-.5)*4.98,-.94+.14*v,.066),g,40,2)
    [lathe([(.1,-1.12),(.13,-1.06),(.08,-.98),(.12,-.86)],w).__setattr__('location',(s*2.3,-.75,0)) for s in(-1,1)]; mark('top',(0,-.1,.06)); mark('front',(0,-.9,.06))
@m('veena',460,8,(0,0,0))
def _():
    w=mat('#7a3512',.22,coat=.9,col2='#5a240a',nscale=2.5); w2=mat('#c98a3a',.35,coat=.5); g=GOLD(); iv=mat('#f6edd8',.3); X=Ry(-16)
    A=[tube([(-1.5,0,0),(1.9,0,.02)],.1,w,[1.1,.95])]+[ball(.52,(-1.6,.05,-.1),w,(1.05,.8,.95),seg=40),ball(.36,(1.05,.1,-.36),mat('#c2571a',.3,coat=.8,col2='#8f3a0e',nscale=3),seg=36)]
    q=lathe([(0,0),(.4,0),(.42,.02),(.4,.04),(0,.05)],w2,48); q.matrix_world=T((-1.55,-.36,.06))@Rx(90); A.append(q); [A.append(box((.02,.09,.035),(-.95+i*.112,-.1,.02),g,0)) for i in range(24)]; [A.append(tube([(-1.75,-.42,.02+q*.035),(-1.5,-.43,.02+q*.035),(2.0,-.13,.03+q*.026)],.0055,g,res=2)) for q in(-1.5,-.5,.5,1.5)]; A.append(box((.05,.07,.26),(-1.5,-.4,.03),iv,.01))
    [A.append(tube([(1.45+i*.14,-.02,.02),(1.45+i*.14,-.02,(.3 if i%2 else -.26))],.022,iv,[1,1.5])) for i in range(4)]; A.append(tube([(1.88,0,.02),(2.15,0,.1),(2.28,0,.3),(2.14,0,.44),(2.0,0,.36)],.085,w,[1.1,1.1,1,.8,.5])); A.append(ball(.05,(2.05,-.07,.38),g,seg=10)); [A.append(tube([(x,.105*cos(a/16*2*pi),.105*sin(a/16*2*pi)) for a in range(16)],.014,g,cyc=True)) for x in(-1.02,.7,1.4,1.85)]
    for o in A: o.matrix_world=X@o.matrix_basis
@m('swan',260,6,(0,0,16))
def _():
    w=mat('#fdfcf8',.55,ss=.25,sheen=.3); o=mat('#f28a1a',.4); k=mat('#1a1614',.4); ball(.6,(0,0,0),w,(1.35,.75,.72)); Q=spline([(.6,0,.1,1.6),(.98,0,.36,1.12),(.96,0,.74,.84),(.72,0,1.04,.8),(.7,0,1.32,.86),(.92,0,1.43,1.0)],40); tube([q[:3] for q in Q],.12,w,[q[3] for q in Q]); ball(.145,(.92,0,1.42),w,(1.2,.85,.9)); q=lathe([(.07,0),(.05,.16),(0,.3)],o,16); q.matrix_world=T((1.05,0,1.4))@Ry(104); [ball(.045,(1.05,s*.085,1.44),k,seg=10) for s in(-1,1)]
    f=petal(.62,.2,w,shape=lambda v:sin(pi*min(1,v*.75+.2))**.6,cup=.25,curl=.25)
    for s in(-1,1):
        for r in range(4): [dup(f,T((.35-.17*i-.04*r,s*(.36+.035*r),.12+.1*r-.0*i))@Rz(90+s*6)@Ry(s*68)@Rx(8+6*r)@S(1.15-.12*r)) for i in range(5)]
    [dup(f,T((-.62,.1*(i-2),.1))@Rz(90+(i-2)*9)@Rx(26)) for i in range(5)]; drop(f)
@m('bell2',150,2)
def _():
    g=mat('#dfa52e',.22,metal=1); lathe([(.6,-.85),(.58,-.78),(.42,-.55),(.34,-.2),(.28,.02),(.12,.12),(0,.13)],g); ball(.1,(0,0,-.88),g); lathe([(.05,.12),(.08,.2),(.045,.3),(.075,.42),(.045,.55),(.07,.68),(.03,.76)],g,24); w=petal(.36,.2,g,cup=.1,curl=.2); [dup(w,T((s*.03,0,.86))@Ry(s*42)@Rx(90)) for s in(-1,1)]; drop(w); ball(.09,(0,0,.86),g); mark('grip',(0,0,.9))
@m('aarti',230,24)
def _():
    g=mat('#e8b03a',.2,metal=1); lathe([(0,0),(.92,0),(1.0,.08),(1.04,.09),(1.02,.05),(.94,-.03),(0,-.03)],g,80)
    for i in range(5): a=-pi/2+(i-2)*.62; x,y=.6*cos(a),.6*sin(a); lathe([(0,.02),(.1,.02),(.15,.14),(.14,.15),(.08,.06),(0,.06)],g,24).location=(x,y,0); tube([(x,y,.1),(x,y-.02,.2)],.02,mat('#efe3c8',.9)); mark('f%d'%i,(x,y-.02,.2))
    r=mat('#c2121d',.8); ball(.13,(-.28,.32,.03),r,(1,1,.5)); ball(.13,(.05,.42,.03),mat('#f7b500',.8),(1,1,.5)); ball(.13,(.36,.3,.03),mat('#fffaf0',.7,bump=1,bscale=40),(1,1,.45)); p=petal(.2,.13,mat('#ffb900',.6,ss=.2),cup=.4); [dup(p,T((R(-.4,.4),R(-.1,.2),.04))@Rz(R(0,360))@Rx(R(5,40))) for i in range(26)]; drop(p)
@m('halwa',190,20)
def _():
    g=mat('#d9dee3',.15,metal=1); lathe([(0,-.32),(.36,-.32),(.6,-.1),(.72,.12),(.76,.13),(.7,.08)],g,64); y=mat('#ffb81a',.35,coat=.4,ss=.35,col2='#ff9a0a',nscale=6,bump=.7,bscale=9); ball(.66,(0,0,.1),y,(1,1,.5)); random.seed(2); a=mat('#f3dfb8',.5); [ball(.06,(R(-.4,.4),R(-.45,.1),.37+R(-.06,.03)),a if i%2 else mat('#7a9a3a',.5),(1.6,.8,.5),seg=8,rot=(0,0,R(0,3))) for i in range(12)]
@m('fruit',250,16)
def _():
    g=mat('#e8b03a',.2,metal=1); lathe([(0,-.1),(.7,-.1),(1.0,.05),(1.04,.06),(1.0,.02),(.7,-.14),(0,-.14)],g,64); y=mat('#ffd22e',.4,coat=.2,col2='#e8b81a',nscale=2); 
    for i in range(4): a=(i-1.5)*.2; tube([(-.62+.1*i,-.1-.0*i,.12+.1*i),(-.2,-.34+.12*i,.16+.1*i),(.28,-.36+.12*i,.24+.1*i),(.62,-.16+.1*i,.42+.09*i)],.105,y,[.45,1.1,1.1,.4])
    [ball(.25,(x,q,z),mat('#c4161f',.15,coat=.9,col2='#e8a02a',nscale=1.4,mix=.68)) for x,q,z in((-.42,.3,.22),(.42,.36,.24))]; [ball(.24,(x,q,z),mat('#f28a12',.45,bump=.25,bscale=40)) for x,q,z in((.0,.42,.26),)]; random.seed(4); [ball(.085,(-.55+R(-.12,.16),-.2+R(-.1,.1),.16+R(0,.2)),mat('#6b1f3f',.2,coat=.6),seg=12) for i in range(12)]
@m('ink',120,14)
def _():
    b=mat('#1b3fa0',.08,coat=1,trans=.2); lathe([(0,-.5),(.42,-.5),(.46,-.4),(.44,-.05),(.2,.1),(.18,.24),(.24,.26),(.24,.31),(0,.31)],b,48); g=GOLD(); tube([(.18*cos(a/20*2*pi),.18*sin(a/20*2*pi),.2) for a in range(20)],.02,g,cyc=True); w=mat('#fbf8ee',.6,ss=.2); q=petal(1.25,.3,w,shape=lambda v:max(.05,min(1,v*3)**.7*(1-max(0,v-.8)*3)),cup=.2,curl=.25,nu=10,nv=24); q.matrix_world=T((.02,0,.34))@Ry(16)@Rx(84); drop(q) if 0 else None; tube([(.02,0,.15),(.06,0,.5)],.022,w)
@m('incense',190,6)
def _():
    g=mat('#dfa52e',.22,metal=1); lathe([(0,-1),(.36,-1),(.4,-.94),(.2,-.86),(.12,-.74),(.22,-.62),(.2,-.55),(0,-.52)],g,40); t=[]
    for i,(x,z) in enumerate(((-.3,.78),(0,.95),(.3,.74))): tube([(x*.2,0,-.55),(x,0,z)],.018,mat('#6a4326',.9)); ball(.03,(x,0,z),mat('#ff5a1a',.6,emit='#ff4a10',es=5),seg=8); mark('t%d'%i,(x,0,z))
@m('slate',220,8,(0,0,-10))
def _():
    w=mat('#a8682c',.45,coat=.3); X=Rx(-14); 
    for o in(box((1.7,.06,1.2),(0,0,.6),mat('#20262b',.75,bump=.1),.01),box((1.86,.1,.12),(0,0,0),w,.02),box((1.86,.1,.12),(0,0,1.2),w,.02),box((.12,.1,1.3),(-.87,0,.6),w,.02),box((.12,.1,1.3),(.87,0,.6),w,.02)): o.matrix_world=X@o.matrix_basis
    mark('a',tuple(X@Vector((-.78,-.05,1.1)))); mark('b',tuple(X@Vector((.78,-.05,.1))))
@m('shankh',170,16,(0,0,20))
def _():
    w=mat('#fff3e6',.25,coat=.7,ss=.3,col2='#f7d9c4',nscale=2); V=[]; n=150
    for i in range(n+1): t=i/n; a=t*2*pi*4.5; r=.03+.42*t**1.5; V.append((-.95+1.15*t+.0*r,r*.55*cos(a),r*.55*sin(a),.05+.36*t**1.4))
    c=tube([(x,y,z) for x,y,z,_ in V],1,w,[q for *_,q in V],res=10); hullx(spline([(-.2,0,.4,.42),(.2,0,.5,.52),(.6,0,.34,.36),(1.0,0,.12,.12),(1.2,.02,.05,.05)]),w)
if __name__=='__main__':
    want=sys.argv[1:]
    for n,(f,px,el,v,sm) in M.items():
        if want and n not in want: continue
        t=time.time(); reset(); random.seed(1); lib.MARK.clear()
        try: f(); shot(n,px,el,v,samples=sm); print('DONE',n,round(time.time()-t,1),flush=True)
        except Exception as e: import traceback; print('ERR',n,repr(e),traceback.format_exc()[-500:],flush=True)
