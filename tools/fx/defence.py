"""The models behind icons/defence.webp and the two hangar pictures (1.26.17.20: hangar, missile range, radar, airborne, valour,
   space, laboratory, flight test, electronics, astronomy, weather, Deepotsav, Rath Yatra, achievement).
   python3 defence.py [name ...] → outr/<name>.png + .json · python3 defence.py hangar → outr/hangar_n.png, hangar_d.png
   then python3 pack2.py.  +X forward, Z up; the camera looks at the −Y side."""
import sys,time,random; import lib; from lib import *
import forces as F; from forces import plate,hullx,spline,roundel,finflash,wheel,jet
lib.OUT='outr'; os.makedirs('outr',exist_ok=True); M={}
def m(n,px,el=0,view=None,samples=None):
    def d(f): M[n]=(f,px,el,view,samples); return f
    return d
def lay(P,ma,X,n=48):  o=lathe(P,ma,n); o.matrix_world=X; return o
def cyl(r,h,ma,X,n=40,b=.02): return lay([(0,0),(r-b,0),(r,b),(r,h-b),(r-b,h),(0,h)],ma,X,n)
def seg(a,b,r,ma): return tube([a,b],r,ma)
# ------------------------------------------------------------------ aircraft with their wheels down
def gear():
    d=mat('#d7dbde',.4,metal=.4); k=mat('#17191b',.8); h=mat('#aab0b5',.4,metal=.6)
    for x,y,r in((1.15,0,.1),(-.45,.42,.15),(-.45,-.42,.15)):
        seg((x,y*.75,-.05),(x-.05,y,-.52),.032,d); wheel(x-.05,y+(0 if y==0 else math.copysign(.06,y)),-.62+(.05 if y==0 else 0),r,.09,k,h)
def gjet(kind): jet(kind); gear(); 
m('jet_f',420,6,(0,0,-90))(lambda:gjet('su30')); m('jet_q',420,9,(0,0,-52))(lambda:gjet('su30')); m('jet_r',440,7,(0,0,90))(lambda:gjet('su30')); m('tej_q',360,9,(0,0,-52))(lambda:gjet('tejas'))
m('jet_away',300,-14,(0,0,90))(lambda:jet('su30'))
def ucav():
    g=mat('#6d7780',.5,col2='#626c75',nscale=2,spec=.4); d=mat('#20262b',.4); o=hullx(spline([(1.5,0,.03,.02),(1.2,.02,.2,.1),(.7,.06,.36,.2),(0,.07,.4,.22),(-.6,.04,.3,.13),(-.95,.02,.14,.05)]),g,48,.9)
    for s in(-1,1): plate([(1.0,s*.1),(-.75,s*2.05),(-1.12,s*1.98),(-.72,s*1.1),(-1.05,s*.55),(-.8,s*.05)],.05,g,T((0,0,.02)),.014); roundel(-.35,s*1.0,.03,.12,1); roundel(-.35,s*1.0,-.02,.12,-1)
    hullx([(.72,.2,.17,.05),(.55,.26,.18,.07),(.3,.27,.16,.05)],mat('#0f1316',.3),24); box((.3,.03,.03),(1.62,0,0),d,.005); ball(.09,(.85,0,-.15),mat('#0d1114',.05,coat=1)); mark('ex',(-.95,0,.02))
m('ucav',300,0,(38,0,0))(ucav); m('ucav_b',300,0,(-52,0,0))(ucav)
@m('uav',330,0,(24,0,0))
def _():     # a long-endurance twin-boom UAV
    g=mat('#d9dee2',.4,col2='#ccd2d7',nscale=2); d=mat('#23282c',.5); hullx(spline([(1.35,.02,.05,.05),(1.15,.05,.17,.17),(.8,.06,.2,.2),(.1,.03,.17,.17),(-.6,.03,.12,.13),(-.75,.03,.08,.08)]),g)
    plate([(.25,-2.9),(.33,-.2),(.33,.2),(.25,2.9),(-.02,2.9),(-.12,.2),(-.12,-.2),(-.02,-2.9)],.05,g,T((0,0,.14)),.014)
    for s in(-1,1): hullx(spline([(.42,.08,.03,.03),(.2,.08,.06,.06),(-1.9,.1,.035,.035)],12),g).location=(0,s*.62,0); plate([(-1.62,.05),(-1.95,.55),(-2.12,.55),(-2.05,.05)],.03,g,T((0,s*.62,0))@Rx(90),.008); finflash(-1.9,s*.62,.4,.6); roundel(.1,s*1.9,.17,.13,1)
    plate([(-1.85,-.62),(-1.85,.62),(-2.05,.62),(-2.05,-.62)],.03,g,T((0,0,.5)),.008); ball(.12,(.95,0,-.17),d); ball(.07,(1.0,-.05,-.2),mat('#101820',.03,coat=1)); [plate([(-.02,.03),(-.02,.5),(.02,.5),(.02,.03)],.02,d,T((-.8,0,.03))@Rz(90)@Rx(a)) for a in(20,140,260)]; mark('cam',(.95,0,-.25))
# ------------------------------------------------------------------ airborne
def man(X,c='#5b6440',h='#4b5334'):
    b=mat(c,.8,col2='#494f33',nscale=9); k=mat('#1d1f1c',.7); s=mat('#b98a64',.6)
    P=lambda p: tuple((X@Vector(p)))
    for q in(-1,1): tube([P((0,q*.1,0)),P((.05,q*.13,-.42)),P((-.04,q*.14,-.85))],.085,b,[1.1,.9,.7]); o=box((.24,.1,.09),(0,0,0),k,.03); o.matrix_world=X@T((.03,q*.14,-.9)); tube([P((0,q*.2,.52)),P((.1,q*.34,.72)),P((.04,q*.26,1.02))],.055,b,[1.1,.9,.8]); 
    o=ball(.23,(0,0,0),b,(.75,1,1.5)); o.matrix_world=X@T((0,0,.3))@Matrix.Diagonal((.75,1,1.5,1)); o=box((.26,.36,.5),(0,0,0),mat('#3f4630',.8),.07); o.matrix_world=X@T((-.2,0,.32)); o=ball(.12,(0,0,0),s); o.matrix_world=X@T((.02,0,.72)); o=ball(.155,(0,0,0),mat(h,.6)); o.matrix_world=X@T((0,0,.77))@Matrix.Diagonal((1,1,.85,1))
@m('para1',300,-6)
def _():     # round troop canopy
    a=mat('#7c8458',.75,col2='#6c744b',nscale=3,ss=.2); a2=mat('#6a7148',.75,ss=.2); n=24; R0=1.6
    for i in range(n):
        def f(u,v,i=i): A=2*pi*(i+u)/n; e=.05*sin(pi*u); r=(R0+e)*sin(v*1.62); return (r*cos(A),r*sin(A),(R0*.82)*cos(v*1.62)+e*.6)
        surf(f,a if i%2 else a2,6,16)
        A=2*pi*i/n; r=R0*sin(1.62); tube([(r*cos(A),r*sin(A),R0*.82*cos(1.62)),(.12*cos(A),.12*sin(A),-2.3)],.008,mat('#e9e7da',.7))
    man(T((0,0,-3.2)))
@m('para2',340,4,(0,0,-24))
def _():     # a ram-air canopy in the three colours
    C=[mat('#ff671f',.6,ss=.2),mat('#f6f6f2',.6,ss=.2),mat('#0a7a3e',.6,ss=.2)]; n=18
    for i in range(n):
        def f(u,v,i=i):
            y=(i+u)/n*2-1; A=y*.62; bul=.05*sin(pi*u); c=2*pi*v; th=.12*(1+.4*cos(c)); x=.62*cos(c); z=th*sin(c)*(1 if sin(c)>0 else .5)
            r=3.0+z+bul*(1 if sin(c)>0 else -.4); return (x,r*sin(A),r*cos(A)-3.0)
        surf(f,C[i*3//n],5,30)
    for i in range(0,n+1,2):
        y=i/n*2-1; A=y*.62
        for x in(.45,0,-.4): tube([(x,2.93*sin(A),2.93*cos(A)-3),(.0,.16*(1 if y>0 else -1),-2.4)],.006,mat('#dddddd',.6))
    man(T((0,0,-3.3)),'#1f3a6b','#c43a1f')
# ------------------------------------------------------------------ rockets and space
def lvcore(up,boost):
    w=mat('#eef0f1',.4,coat=.3); k=mat('#2b3035',.45); o=mat('#c96a2b',.6,col2='#b75d22',nscale=5); noz=mat('#5a4b42',.35,metal=.8); s=mat('#ff671f',.6); g=mat('#046a38',.6)
    if boost!=1:
        lay([(0,0),(.27,0),(.27,2.35),(0,2.35)],w,T((0,0,-2.3))); lay([(.274,0),(.274,.14)],k,T((0,0,-.05))); lay([(.274,0),(.274,.3)],o,T((0,0,-1.5)))
        lay([(.1,.0),(.17,-.22),(.16,-.22),(.09,0)],noz,T((0,0,-2.3)))
        if up: lay([(.27,0),(.27,1.15),(.33,1.35),(.33,1.95),(.3,2.2),(.2,2.52),(.09,2.72),(0,2.78)],w,T((0,0,.05))); lay([(.276,0),(.276,.12)],k,T((0,0,1.1))); [lay([(.334,0),(.334,.07)],c,T((0,0,1.75-i*.07))) for i,c in enumerate((s,mat('#ffffff',.5),g))]
    if boost:
        for q in((-1,1) if boost==2 else(0,)):
            X=T((q*.52,0,0)); lay([(0,0),(.22,0),(.22,2.7),(.17,3.0),(.06,3.24),(0,3.28)],w,X@T((0,0,-2.75))); [lay([(.224,0),(.224,.05)],k,X@T((0,0,-2.75+z))) for z in(.5,1.1,1.7,2.3)]; lay([(.09,0),(.17,-.26),(.16,-.26),(.08,0)],noz,X@T((0,0,-2.75)))
    mark('tail',(0,0,-3.0 if boost else -2.5)); mark('b1',(-.52,0,-3.0)); mark('b2',(.52,0,-3.0)); mark('sep',(0,0,.05))
m('lv',520,3)(lambda:lvcore(1,2)); m('lv2',420,3)(lambda:lvcore(1,0)); m('lvb',270,3)(lambda:lvcore(0,1))
@m('sat',360,12,(0,16,-28))
def _():
    g=mat('#d99a2b',.32,metal=.75,col2='#b87a1c',nscale=9,bump=.5,bscale=11); b=mat('#17306e',.18,coat=.8,col2='#1d3c86',nscale=14); fr=mat('#c9ced2',.35,metal=.8); w=mat('#f0f2f3',.4)
    box((.8,.8,1.05),(0,0,0),g,.03); box((.84,.05,.5),(0,-.42,.1),w,.01); lay([(0,.3),(.14,.29),(.3,.22),(.42,.12),(.44,.12),(.31,.2),(.15,.265),(0,.275)],w,T((.05,-.46,.02))@Rx(68)); seg((.05,-.5,.02),(.05,-.92,-.02),.012,fr); ball(.035,(.05,-.94,-.02),fr)
    for s in(-1,1):
        seg((s*.4,0,0),(s*.75,0,0),.03,fr)
        for j in range(3):
            x=s*(1.13+j*.8); box((.76,.03,.98),(x,0,0),fr,.005)
            for a in range(4):
                for c in range(5): box((.172,.034,.18),(x-.276+a*.184,-.004,-.376+c*.188),b,.002)
    seg((-.2,0,.5),(-.2,0,.9),.012,fr); seg((.2,.1,.5),(.26,.1,.8),.012,fr); lay([(0,0),(.07,0),(.1,-.12),(.09,-.12),(.06,-.01)],fr,T((.2,0,-.53)))
@m('lander',300,10,(0,0,-28))
def _():
    g=mat('#dca035',.3,metal=.75,col2='#b67a20',nscale=9,bump=.6,bscale=10); f=mat('#d4d8db',.35,metal=.7); b=mat('#1a336f',.2,coat=.7); box((1.0,1.0,.62),(0,0,.1),g,.04)
    for sx in(-1,1):
        for sy in(-1,1): seg((sx*.45,sy*.45,.2),(sx*.85,sy*.85,-.62),.035,f); seg((sx*.45,sy*.2,-.15),(sx*.8,sy*.8,-.5),.02,f); seg((sx*.2,sy*.45,-.15),(sx*.8,sy*.8,-.5),.02,f); cyl(.17,.05,f,T((sx*.87,sy*.87,-.68)))
        box((.02,.92,.5),(sx*.52,0,.12),b,.005)
    box((.8,.02,.44),(0,-.515,.12),b,.005); [lay([(.05,0),(.13,-.2),(.12,-.2),(.04,0)],mat('#6b5a4e',.4,metal=.7),T((x,y,-.2))) for x in(-.22,.22) for y in(-.22,.22)]; seg((.3,.2,.4),(.3,.2,.85),.012,f); lay([(0,.12),(.1,.1),(.2,.03),(.21,.03),(.1,.085),(0,.1)],mat('#eef0f1',.4),T((-.2,0,.46))@Rx(35)); mark('tail',(0,0,-.42)); mark('gr',(0,0,-.68))
# ------------------------------------------------------------------ ground stations
def dish(el_):
    w=mat('#eceff1',.45); f=mat('#9aa3aa',.4,metal=.5); d=mat('#5c656c',.5)
    lay([(0,0),(.75,0),(.7,.1),(.42,.2),(.36,1.1),(.42,1.2),(0,1.2)],mat('#cdd3d7',.6),T((0,0,-1.75))); box((.5,.62,.5),(0,0,-.35),d,.05); [box((.16,.12,.7),(0,s*.36,-.1),d,.03) for s in(-1,1)]
    X=T((.05,0,.12))@Ry(90-el_)@Rz(0); prof=[(r,.34*r*r) for r in[i/14*1.42 for i in range(15)]]; lay(prof+[(1.45,.34*1.42**2+.02)]+[(r,.34*r*r-.045) for r,_ in reversed(prof)],w,X@T((0,0,.12)),72)
    for i in range(16): A=i/16*2*pi; tube([tuple(X@Vector((r*cos(A),r*sin(A),.12+.34*r*r-.09))) for r in[.2,.5,.8,1.1,1.38]],.018,f)
    F0=X@Vector((0,0,1.15)); [tube([tuple(X@Vector((1.3*cos(a),1.3*sin(a),.7))),tuple(F0)],.016,f) for a in(.4,2.5,4.6)]; lay([(0,0),(.12,0),(.09,.16),(0,.18)],d,X@T((0,0,1.08))); mark('f',tuple(F0))
m('dish',340,4,(0,0,-58))(lambda:dish(38)); m('dish2',300,4,(0,0,-130))(lambda:dish(24))
@m('arrayr',330,8,(0,0,-30))
def _():     # a surveillance radar: flat antenna on its cabin
    o=mat('#6b7048',.7,col2='#5c613d',nscale=2); d=mat('#23272a',.6); a=mat('#8d9270',.6)
    box((2.2,1.0,.75),(0,0,-.35),o,.05); box((2.4,1.06,.12),(0,0,-.78),d,.02); [wheel(x,s*.5,-.95,.22,.16,mat('#17191b',.85),d) for x in(-.75,-.25,.75) for s in(-1,1)]; [box((.02,.02,.6),(x,-.51,-.35),d,0) for x in(-.7,-.1,.5)]; cyl(.2,.4,d,T((0,0,.02))); X=T((0,-.02,1.25))@Rx(-12)
    p=box((2.5,.14,1.6),(0,0,0),o,.03); p.matrix_world=X
    for i in range(16):
        for j in range(10): q=box((.115,.03,.115),(0,0,0),a,.006); q.matrix_world=X@T((-1.14+i*.152,-.08,-.69+j*.152))
    mark('c',(0,-.1,1.25))
@m('wxbal',300,0)
def _():
    lathe([(0,-1.62),(.05,-1.6),(.09,-1.42)]+[(1.06*sin(pi*(.1+.9*i/30))**.86,-1.05*cos(pi*(.1+.9*i/30))*1.12-.1*(1-i/30)) for i in range(31)],mat('#f3f1ea',.28,ss=.55,coat=.5),64); mark('tie',(0,0,-1.62))
@m('sonde',150,4,(0,0,-30))
def _():
    w=mat('#f4f5f5',.7,bump=.1,bscale=40); box((.62,.42,.9),(0,0,0),w,.09); box((.4,.02,.3),(0,-.215,.1),mat('#2b62b8',.6),.01); box((.4,.02,.05),(0,-.215,-.16),mat('#ff7a1f',.6),.005); tube([(.25,0,.4),(.45,0,.9),(.5,0,1.15)],.014,mat('#aeb6bc',.3,metal=.8)); ball(.045,(.5,0,1.18),mat('#e9edf0',.2,metal=.6)); tube([(-.1,0,-.45),(-.1,0,-1.1)],.01,mat('#3a3f44',.6)); seg((0,0,.45),(0,0,.62),.02,w); mark('top',(0,0,.62))
@m('obs',420,4,(0,0,-20))
def _():     # an observatory with its dome open
    w=mat('#e6e9ec',.5); b=mat('#cfd4d8',.65); k=mat('#15191d',.8); lay([(0,0),(1.5,0),(1.5,1.1),(1.58,1.14),(1.58,1.26),(0,1.26)],b,T((0,0,-1.5)),72); box((.5,.1,.8),(0,-1.47,-1.1),k,.02); [box((.3,.06,.36),(1.49*sin(a),-1.49*cos(a),-.85),mat('#ffd58a',.4,emit='#ffb74a',es=1.6),.01,(0,0,a)) for a in(-.6,.6,1.1)]
    n=64
    V=[];Fc=[]
    for j in range(17):
        for i in range(n+1): A=2*pi*i/n; e=j/16*pi/2; V.append((1.5*cos(e)*sin(A),-1.5*cos(e)*cos(A),-.22+1.5*sin(e)))
    for j in range(16):
        for i in range(n):
            x=(V[j*(n+1)+i][0]+V[(j+1)*(n+1)+i+1][0])/2; y=(V[j*(n+1)+i][1]+V[(j+1)*(n+1)+i+1][1])/2
            if not(abs(x)<.27 and y<.35 and j>1): Fc.append((j*(n+1)+i,j*(n+1)+i+1,(j+1)*(n+1)+i+1,(j+1)*(n+1)+i))
    o=mesh(V,Fc,w); d=o.modifiers.new('s','SOLIDIFY'); d.thickness=.05; tube([(0,.35,.0),(0,-1.25,1.15)],.2,mat('#8b949c',.35,metal=.5)); tube([(0,-1.1,1.04),(0,-1.42,1.27)],.23,mat('#39414a',.4)); mark('eye',(0,-1.42,1.3))
# ------------------------------------------------------------------ laboratory
def glassy(c='#dff1f7'): return mat(c,.03,coat=1,alpha=.22,spec=1)
@m('flask',250,6)
def _():
    P=[(0,-1),(.82,-1),(.9,-.94),(.88,-.84),(.26,.42),(.25,.95),(.31,1.0),(.31,1.05)]; lathe(P,glassy()); lathe([(0,-.96),(.8,-.96),(.84,-.9),(.82,-.82),(.52,-.18),(0,-.18)],mat('#1fb6d9',.15,emit='#17a5cf',es=.35,coat=.6)); lathe([(0,-.178),(.52,-.178)],mat('#7fe4f5',.1,emit='#59d3ec',es=.5)); [tube([(x*.98,-(.0),z),(x*.9,-.2,z)],.008,mat('#ffffff',.5)) for x,z in((.62,-.4),(.5,-.15),(.38,.1))]; mark('top',(0,0,1.05))
@m('flask2',240,6)
def _():
    lathe([(0,-.92)]+[(.72*sin(pi*(i/20*.88)),-.2-.72*cos(pi*(i/20*.88))) for i in range(1,21)]+[(.21,.9),(.27,.95),(.27,1.0)],glassy()); lathe([(0,-.89)]+[(.68*sin(pi*(i/12*.5)),-.2-.68*cos(pi*(i/12*.5))) for i in range(1,13)]+[(0,-.2)],mat('#e2559b',.15,emit='#d93b8a',es=.35,coat=.6)); lay([(.5,0),(.56,0),(.56,.08),(.5,.08)],mat('#3a3f45',.6),T((0,0,-1.0))); mark('top',(0,0,1.0))
@m('micro',330,8,(0,0,-34))
def _():
    w=mat('#e9edf0',.35,coat=.4); k=mat('#23282d',.4,coat=.3); s=mat('#c5cbd0',.25,metal=.9); box((1.3,.8,.16),(0,0,-1.3),k,.06); tube([(-.45,0,-1.22),(-.55,0,-.6),(-.42,0,.05),(-.1,0,.32)],.17,w,[1.2,1,1,.9]); box((.85,.75,.07),(.15,0,-.52),k,.02); tube([(.12,0,.5),(.12,0,.05)],.19,w); lay([(0,0),(.24,0),(.24,.1),(0,.12)],k,T((.12,0,-.08))); [tube([(.12+.13*cos(a),.13*sin(a),-.05),(.12+.2*cos(a),.2*sin(a),-.34)],.055,s) for a in(0,2.1,4.2)]; [tube([(.02,q*.1,.45),(-.42,q*.16,.98)],.1,w) for q in(-1,1)]; [tube([(-.42,q*.16,.98),(-.52,q*.175,1.1)],.115,k) for q in(-1,1)]; [lay([(0,-.06),(.17,-.06),(.17,.06),(0,.06)],k,T((-.52,q*.22,-.72))@Rx(90)) for q in(-1,1)]; ball(.1,(.15,0,-.72),mat('#bfe6ff',.1,emit='#8fd4ff',es=3)); mark('l',(.15,0,-.5))
@m('scope',380,5,(0,0,-14))
def _():     # an oscilloscope; what its screen shows is drawn by the scene
    g=mat('#d5dade',.5); k=mat('#1b2024',.4); box((2.6,.9,1.5),(0,0,0),g,.09); box((2.5,.04,1.4),(0,-.45,0),mat('#3b4349',.5),.03); box((1.5,.03,1.05),(-.42,-.475,.08),mat('#050d0c',.12,coat=1),.02); [cyl(.085,.08,k,T((.62+i*.24,-.47,.45-j*.27))@Rx(90),24) for i in range(3) for j in range(3)]; [cyl(.06,.07,mat(c,.3,metal=.4),T((-.95+i*.36,-.47,-.6))@Rx(90),20) for i,c in enumerate(('#e8c23a','#3aa0e8','#d8427a','#39b46a'))]; [box((.16,.02,.07),(.62+i*.24,-.475,-.42),mat('#8c969d',.5),.01) for i in range(3)]; mark('a',(-1.17,-.49,.6)); mark('b',(.33,-.49,.6)); mark('c',(-1.17,-.49,-.44))
@m('chip',330,46,(0,0,-22))
def _():
    k=mat('#1d2126',.42,bump=.08,bscale=60); g=GOLD(); box((1.9,1.9,.2),(0,0,.1),k,.03); box((1.15,1.15,.03),(0,0,.21),mat('#aeb5bb',.28,metal=.95),.02)
    for i in range(14):
        x=-.84+i*.129
        for s in(-1,1): tube([(x,s*.93,.09),(x,s*1.03,.09),(x,s*1.09,-.02),(x,s*1.2,-.03)],.025,g); tube([(s*.93,x,.09),(s*1.03,x,.09),(s*1.09,x,-.02),(s*1.2,x,-.03)],.025,g)
    ball(.05,(-.75,-.75,.2),mat('#4a5057',.5),(1,1,.2)); mark('c',(0,0,.23))
# ------------------------------------------------------------------ achievement
@m('cap',300,16,(0,0,-18))
def _():
    k=mat('#16181f',.75,sheen=.4); y=mat('#e0aa2e',.5); lay([(.62,-.42),(.66,-.4),(.6,.1),(0,.16),(0,.1),(.55,.04)],k,T((0,0,-.1))); o=box((1.9,1.9,.06),(0,0,.1),k,.015,(0,0,rad(45))); ball(.06,(0,0,.15),y,(1,1,.5)); tube([(0,0,.16),(.6,-.42,.15),(.92,-.66,.13),(.98,-.72,-.1),(.98,-.72,-.32)],.018,y); lay([(0,0),(.05,0),(.09,-.34),(0,-.34)],y,T((.98,-.72,-.3)))
@m('trophy',330,5)
def _():
    g=GOLD(); w=mat('#3a2014',.35,coat=.6,col2='#4c2b1b',nscale=5); lathe([(0,1.0),(.62,1.0),(.68,1.04),(.7,1.0),(.66,.6),(.5,.15),(.22,-.12),(.1,-.24),(.09,-.48),(.2,-.58),(.36,-.64),(.38,-.7),(0,-.7)],g); [tube([(s*.66,0,.86),(s*.98,0,.84),(s*1.04,0,.5),(s*.82,0,.18),(s*.5,0,.12)],.045,g) for s in(-1,1)]; box((.95,.95,.3),(0,0,-.88),w,.04); box((1.12,1.12,.12),(0,0,-1.08),w,.03); box((.5,.02,.16),(0,-.485,-.88),g,.01)
    P=[]; [P.append((.17*(1 if i%2==0 else .42)*sin(i*pi/5),.17*(1 if i%2==0 else .42)*cos(i*pi/5))) for i in range(10)]; plate(P,.04,mat('#fff1c2',.25,metal=.9),T((0,-.62,.48))@Rx(82),.006)
@m('medal',250,0)
def _():
    g=GOLD(); 
    for i,c in enumerate(('#ff671f','#ffffff','#046a38')): box((.2,.03,1.0),(-.2+i*.2,0,.72),mat(c,.7,sheen=.3),.004)
    box((.72,.07,.1),(0,0,1.22),g,.02); lay([(.0,-.05),(.52,-.05),(.6,-.03),(.6,.03),(.52,.05),(.46,.03),(0,.03)],g,T((0,0,-.38))@Rx(90),64); P=[]; [P.append((.36*(1 if i%2==0 else .42)*sin(i*pi/5),.36*(1 if i%2==0 else .42)*cos(i*pi/5))) for i in range(10)]; plate(P,.05,mat('#ffe08a',.2,metal=1),T((0,-.06,-.38))@Rx(90),.01); lay([(.05,-.02),(.09,-.02),(.09,.02),(.05,.02)],g,T((0,0,.24))@Rx(90))
@m('scroll',300,14,(0,0,-14))
def _():
    p=mat('#f4e8cb',.7,bump=.08,bscale=12); r=mat('#b3192b',.5,sheen=.3); tube([(-1.2,0,0),(1.2,0,0)],.24,p); [lay([(.03,0),(.05,.004),(.2,.004),(.235,0)],mat('#d9c79b',.7),T((s*1.205,0,0))@Ry(90*s)) for s in(-1,1)]; lay([(.25,-.09),(.262,-.09),(.262,.09),(.25,.09)],r,Ry(90)); ball(.1,(0,-.27,.02),r,(1,.7,1)); [ball(.17,(s*.19,-.27,.06),r,(1,.45,.6),rot=(0,.4*s,0)) for s in(-1,1)]; [tube([(0,-.27,0),(s*.12,-.3,-.25),(s*.22,-.27,-.48)],.045,r,[.7,1,1.1]) for s in(-1,1)]
# ------------------------------------------------------------------ festivals and remembrance
def rath(c1,c2,horse):
    r=mat(c1,.7,sheen=.4); y=mat(c2,.7,sheen=.4); wd=mat('#8d5a2c',.6,col2='#754822',nscale=6); g=GOLD(); k=mat('#5c3417',.6); W=1.15
    box((2*W,2*W,.16),(0,0,-1.15),wd,.02); box((2*W+.16,2*W+.16,.08),(0,0,-1.04),mat('#c0242b',.6),.02)
    for s in(-1,1):
        for i in range(4):
            x=-.93+i*.62; q=lathe([(0,-.05),(.07,-.09),(.09,.09),(0,.05)],k,24); q.matrix_world=T((x,s*(W+.12),-1.42))@Rx(90); q=lathe([(.29,-.045),(.36,-.045),(.36,.045),(.29,.045),(.29,-.045)],mat('#c0242b',.5),40); q.matrix_world=T((x,s*(W+.12),-1.42))@Rx(90); [tube([(x,s*(W+.12),-1.42),(x+.31*cos(a*pi/6),s*(W+.12),-1.42+.31*sin(a*pi/6))],.016,mat('#e9b43c',.5)) for a in range(12)]
    for sx in(-1,1):
        for sy in(-1,1): tube([(sx*.92,sy*.92,-1.0),(sx*.92,sy*.92,.1)],.055,mat('#d9363e',.5))
        tube([(sx*.35,-.95,-1.0),(sx*.35,-.95,.05)],.045,mat('#e9b43c',.5))
    box((1.2,.9,.5),(0,.1,-.75),mat('#7a1f24',.6),.03); [ball(.02,(0,0,0),g)]
    def cl(z0,z1,r0,r1,mm,fr=True):
        n=4; 
        for q in range(4):
            def f(u,v,q=q): a=q*pi/2+pi/4+u*pi/2; k0=1/max(abs(cos(a)),abs(sin(a))); R_=(r0+(r1-r0)*v**.75); sw=.03*sin(u*pi*7)*(1-v); b=Vector((cos(a)*k0*(R_+sw),sin(a)*k0*(R_+sw),z0+(z1-z0)*v)); return tuple(b)
            surf(f,mm if True else y,28,10)
        if fr: [ball(.035,(x*r0,-r0-.02,z0-.02),g) for x in[i/9*2-1 for i in range(10)]]
    cl(.02,.42,1.22,1.02,r); cl(.38,.95,1.04,.7,y); cl(.92,1.5,.74,.42,r); cl(1.46,2.1,.46,.14,y); 
    for i in range(9): x=-1.1+i*.275; plate([(-.1,0),(.1,0),(0,-.24)],.012,y if i%2 else mat('#ffffff',.6),T((x,-1.27,.03))@Rx(90))
    lay([(0,0),(.16,0),(.22,.08),(.1,.18),(.14,.26),(.05,.34),(0,.46)],g,T((0,0,2.05))); tube([(0,0,2.4),(0,0,3.0)],.018,g); plate([(0,0),(.62,.12),(.5,.2),(.66,.32),(0,.36)],.012,mat('#d9363e',.6),T((0,0,2.62))@Rx(90)); mark('gr',(0,0,-1.78)); mark('rope',(1.2,-.4,-1.1))
m('rath1',420,5,(0,0,-22),40)(lambda:rath('#d8232a','#f2c12e',0)); m('rath2',400,5,(0,0,-22),40)(lambda:rath('#d8232a','#12805a',0)); m('rath3',390,5,(0,0,-22),40)(lambda:rath('#d8232a','#23262e',0))
@m('mandir',460,4,(0,0,-16))
def _():
    s=mat('#d8a06c',.75,col2='#c58a57',nscale=5,bump=.25,bscale=16); s2=mat('#e3b07d',.7,bump=.2,bscale=16); g=GOLD(); k=mat('#2a120a',.9)
    def shik(cx,H,R0,z0):
        n=40
        for j in range(n):
            u=j/n; r=R0*(1-u**1.9*.72)*(1.0 if j%3 else 1.05); z=z0+H*u; box((2*r,2*r*.72,H/n*1.02),(cx,0,z),s,.01); box((2*r*.72,2*r,H/n*1.02),(cx,0,z),s,.01); 
            if j%3==0: box((2*r*.3,2*r*1.08,H/n),(cx,0,z),s2,.01)
        r=R0*.34; lay([(0,0),(r,0),(r*1.25,.09),(r,.2),(0,.24)],s2,T((cx,0,z0+H)),36); lay([(0,0),(r*.5,0),(r*.65,.1),(r*.3,.2),(r*.2,.26),(0,.42)],g,T((cx,0,z0+H+.22)),32)
    [box((4.6-i*.3,2.6-i*.3,.12),(0,0,-1.9+i*.12),s2,.01) for i in range(4)]; box((1.7,1.7,1.1),(-.9,0,-.9),s,.03); shik(-.9,2.3,.86,-.35); box((1.5,1.4,.95),(.75,0,-.97),s2,.03); shik(.75,.95,.66,-.5)
    for x in(.2,.75,1.3): tube([(x,-.78,-1.42),(x,-.78,-.62)],.07,s2); box((1.6,.4,.1),(.75,-.72,-.56),s2,.02); box((.5,.05,.75),(.75,-.71,-1.05),k,.01); box((.5,.06,.7),(-.9,-.86,-1.08),k,.01); box((.36,.04,.55),(-.9,-.9,-1.1),mat('#ffb347',.5,emit='#ff9a2e',es=2.6),.01); box((.36,.04,.6),(.75,-.735,-1.08),mat('#ffb347',.5,emit='#ff9a2e',es=2.6),.01)
    tube([(-.9,0,2.4),(-.9,0,3.0)],.016,g); plate([(0,0),(.55,-.13),(0,-.3)],.012,mat('#ff7a1f',.6),T((-.9,0,3.0))@Rx(90)); mark('gr',(0,0,-1.95))
@m('memorial',360,5,(0,0,-14))
def _():     # the soldier's rifle and helmet on a black plinth
    k=mat('#15171a',.12,coat=1); g=mat('#3a3f34',.5); w=mat('#5a3a22',.5); st=mat('#33383c',.35,metal=.8); [box((2.6-i*.5,1.9-i*.4,.22),(0,0,-1.6+i*.22),mat('#c9b89a',.6,bump=.1,bscale=20) if i<2 else k,.02) for i in range(3)]; box((1.0,.8,.62),(0,0,-.72),k,.02); box((.6,.02,.3),(0,-.405,-.72),GOLD(),.005)
    tube([(0,0,-.42),(0,0,.42)],.022,st); box((.1,.09,.5),(0,0,.45),g,.02); box((.09,.07,.34),(0,0,.12),w,.02); box((.16,.07,.12),(.07,0,.62),g,.02,(0,.5,0)); hullx([(0,0,.05,.045),(.55,.03,.055,.1)],w,16,.7).matrix_world=T((0,0,.66))@Ry(-90); tube([(.05,-.05,.5),(.2,-.07,.3),(.06,-.05,-.1)],.012,mat('#6b5a3a',.8)); lay([(.0,.34),(.16,.31),(.28,.2),(.33,.02),(.38,-.04),(.37,-.06),(.31,-.02),(.26,.17),(.14,.28),(0,.3)],mat('#56603f',.55,col2='#4a5336',nscale=6),T((0,0,1.22))@Rx(-6),48); mark('gr',(0,0,-1.7)); mark('fl',(-1.0,-.5,-1.35))
# ------------------------------------------------------------------ the hangar: a picture of the inside, by lamp and by day
def person(x,y,rot,c,cap='#e8b21e'):
    X=T((x,y,.9))@Rz(rot); b=mat(c,.8); k=mat('#22262a',.8); P=lambda p: tuple(X@Vector(p))
    for q in(-1,1): tube([P((0,q*.1,0)),P((.03,q*.11,-.45)),P((0,q*.12,-.86))],.085,mat('#2f3a4a',.8),[1.1,.9,.8]); tube([P((0,q*.21,.52)),P((.06,q*.28,.25)),P((.16,q*.24,.03))],.055,b)
    o=ball(.22,(0,0,0),b); o.matrix_world=X@T((0,0,.3))@Matrix.Diagonal((.7,1,1.5,1)); o=ball(.11,(0,0,0),mat('#a87853',.6)); o.matrix_world=X@T((.01,0,.74)); o=ball(.135,(0,0,0),mat(cap,.4)); o.matrix_world=X@T((0,0,.79))@Matrix.Diagonal((1.05,1,.75,1)); o=lathe([(.225,-.03),(.235,.03)],mat('#e8f06a',.5,emit='#d8e23a',es=.3),24); o.matrix_world=X@T((0,0,.28))@Matrix.Diagonal((.72,1.02,1,1))
def group_from(k0):          # what was made since k0, as one thing
    e=link(bpy.data.objects.new('g',None)); [setattr(o,'parent',e) for o in list(bpy.context.scene.collection.objects)[k0:] if o is not e and not o.parent]; return e
HZ=.43; HF=.86                # the eye: horizon at this part of the height, focal length in widths — js/defence.js uses the same numbers
def hangar(day,W=1500,H=940,samples=44):
    bpy.ops.wm.read_factory_settings(use_empty=True); s=bpy.context.scene; s.render.engine='CYCLES'; s.cycles.samples=samples; s.cycles.use_denoising=True; s.cycles.max_bounces=7; s.render.film_transparent=True; s.view_settings.view_transform='Standard'; s.view_settings.look='None'; s.render.image_settings.file_format='PNG'; s.render.image_settings.color_mode='RGBA'
    w=bpy.data.worlds.new('w'); s.world=w; w.use_nodes=True; B=w.node_tree.nodes['Background']; B.inputs[0].default_value=(.75,.86,1,1) if day else (.05,.08,.16,1); B.inputs[1].default_value=.32 if day else .12
    fl=mat('#aeb4b6',.17,col2='#9fa6a9',nscale=.25,coat=.4,bump=.02,bscale=3); wl=mat('#c3ccd2',.5,col2='#b7c1c8',nscale=.5); rf=mat('#8f9aa3',.55); st=mat('#4d6b88',.45,metal=.3); yel=mat('#f0b81c',.6); red=mat('#b8262b',.5); wh=mat('#eef0f0',.6); dk=mat('#2b3238',.5)
    X0,EV,AP,Z1=22,10.5,17.5,60
    box((2*X0,Z1+6,.2),(0,Z1/2-3,-.1),fl,0)
    # floor markings
    for x in(-.12,.12): box((.14,Z1-4,.012),(x*0+(-7.5 if x<0 else 7.5),Z1/2,.004),yel,0)
    box((.3,Z1-4,.012),(0,Z1/2,.004),yel,0); [box((13,.18,.012),(q*14.2,y,.004),wh,0) for q in(-1,1) for y in(17,35,53)]; [box((.18,18,.012),(q*8.4,y,.004),wh,0) for q in(-1,1) for y in(26,44)]
    # walls in ribbed sheet
    for q in(-1,1):
        V=[];Fc=[]; n=360
        for i in range(n+1): y=-3+(Z1+3)*i/n; d=.09*(1 if (i//2)%2 else 0); V+=[(q*(X0-d),y,0),(q*(X0-d),y,EV)]
        Fc=[(2*i,2*i+2,2*i+3,2*i+1) for i in range(n)]; mesh(V,Fc,wl,smooth=False); box((.5,Z1,.9),(q*(X0-.2),Z1/2,.45),st,0); box((.14,Z1-2,1.7),(q*(X0-.12),Z1/2,7.7),mat('#dcebf5',.3,emit='#cfe4f5' if day else '#22304a',es=1.5 if day else .25),0); [box((.24,.16,1.9),(q*(X0-.2),y,7.7),dk,0) for y in range(2,60,3)]
    arc=lambda u:(X0*cos(pi*(1-u)),EV+(AP-EV)*sin(pi*u))
    V=[];n=60; m_=240
    for j in range(m_+1):
        y=-3+(Z1+3)*j/m_; d=.07*(1 if (j//2)%2 else 0)
        for i in range(n+1): x,z=arc(i/n); V.append((x,y,z+d))
    mesh(V,[(j*(n+1)+i,j*(n+1)+i+1,(j+1)*(n+1)+i+1,(j+1)*(n+1)+i) for j in range(m_) for i in range(n)],rf)
    # trusses, lamps
    for y in range(4,61,8):
        O=[arc(i/24) for i in range(25)]; I=[(x*.965,z-1.25 if 0<i<24 else z-.9) for i,(x,z) in enumerate(O)]; tube([(x,y,z-.1) for x,z in O],.1,st); tube([(x,y,z) for x,z in I],.09,st)
        for i in range(24): tube([(O[i][0],y,O[i][1]-.1),(I[i+1][0],y,I[i+1][1])],.045,st); tube([(I[i][0],y,I[i][1]),(O[i+1][0],y,O[i+1][1]-.1)],.045,st)
        [box((.55,.55,EV),(q*(X0-.45),y,EV/2),st,.03) for q in(-1,1)]
        for x in(-14,-7,0,7,14):
            zl=arc((x+X0)/(2*X0))[1]-2.4; lay([(0,.4),(.12,.38),(.5,0),(.46,0),(.1,.33),(0,.35)],dk,T((x,y+3,zl)),20); ball(.27,(x,y+3,zl),mat('#ffffff',.5,emit='#ffedc9',es=26 if not day else 14),(1,1,.35),12); tube([(x,y+3,zl+.4),(x,y+3,zl+2.3)],.02,dk)
            l=bpy.data.lights.new('l','AREA'); l.shape='DISK'; l.size=1.1; l.energy=250 if not day else 130; l.color=(1,.9,.72); o=bpy.data.objects.new('l',l); o.location=(x,y+3,zl-.15); s.collection.objects.link(o)
    # the end wall with its opening ±17 × 10.2
    box((5,.4,EV),(-19.5,Z1,EV/2),wl,0); box((5,.4,EV),(19.5,Z1,EV/2),wl,0)
    P=[(X0*cos(pi*(1-i/40)),EV+(AP-EV)*sin(pi*i/40)) for i in range(41)]; plate(P+[(X0,10.2),(-X0,10.2)],.3,wl,T((0,Z1,0))@Rx(90)); box((36,.5,.5),(0,Z1-.3,10.3),dk,.03); [box((.5,.6,10.2),(q*17.15,Z1-.3,5.1),yel,.02) for q in(-1,1)]
    # aircraft in their bays
    for kind,x,y,r,sc in(('tejas',-14.6,43,-52,3.0),('su30',14.8,44,-128,3.4),('tejas',14.4,24.5,-122,3.0)):
        k0=len(s.collection.objects); jet(kind); gear(); e=group_from(k0); e.matrix_world=T((x,y,.77*sc))@Rz(r)@S(sc)
    # stands, cabinets, carts
    def cab(x,y,r,c,h=1.1): k0=len(s.collection.objects); cm=mat(c,.45,coat=.2); box((1.5,.7,h),(0,0,h/2+.12),cm,.03); [box((1.38,.02,.16),(0,-.355,.28+i*.2),mat('#dfe3e6',.4),.01) for i in range(4)]; box((1.55,.74,.05),(0,0,h+.14),dk,.01); [wheel(a*.6,b*.3,.08,.08,.05,dk,wh) for a in(-1,1) for b in(-1,1)]; group_from(k0).matrix_world=T((x,y,0))@Rz(r)
    cab(-20.2,16,90,'#c22a2e'); cab(-20.2,18.2,90,'#c22a2e'); cab(-20.2,20.6,90,'#1f5d9c'); cab(9.6,17.6,-20,'#c22a2e'); cab(-9.3,37,15,'#1f5d9c'); cab(20.1,33,-90,'#c22a2e')
    def stand(x,y,r):
        k0=len(s.collection.objects); [tube([(a,b,0),(a,b,2.3)],.04,yel) for a in(-.9,.9) for b in(-.6,.6)]; box((1.9,1.3,.08),(0,0,2.1),dk,.01); [tube([(-.9,b,3.1),(.9,b,3.1)],.03,yel) for b in(-.6,.6)]; [tube([(a,b,2.1),(a,b,3.1)],.03,yel) for a in(-.9,.9) for b in(-.6,.6)]; [box((.45,1.1,.05),(1.1+i*.28,0,1.85-i*.3),dk,0) for i in range(6)]; group_from(k0).matrix_world=T((x,y,0))@Rz(r)
    stand(-10.4,46.5,40); stand(10.7,28.5,150); stand(-17.6,30,0)
    for x,y in((-19.5,27),(-18.3,27.4),(-19.2,25.8)): box((1.1,1.1,.9),(x,y,.45),mat('#6b7048',.7),.02)
    box((2.6,1.3,1.0),(17.5,14.6,.75),yel,.06); [wheel(17.5+a*.9,14.6+b*.6,.3,.3,.2,dk,wh) for a in(-1,1) for b in(-1,1)]; [lay([(0,0),(.14,0),(.14,.55),(.06,.66),(0,.68)],red,T((q*20.9,y,.3)),20) for q in(-1,1) for y in(12.5,36.5)]
    for x,y,r,c in((-9.4,39.2,30,'#e2661f'),(-11.2,38,200,'#2a5ea8'),(9.4,26.2,160,'#e2661f'),(11.3,41,190,'#e2661f'),(-18.7,22.6,0,'#2a5ea8'),(-6.6,51,-60,'#e2661f'),(7.2,53,-120,'#2a5ea8')): person(x,y,r,c)
    if day:
        l=bpy.data.lights.new('d','AREA'); l.shape='RECTANGLE'; l.size=33; l.size_y=10; l.energy=6500; l.color=(1,.74,.46); o=bpy.data.objects.new('d',l); o.location=(0,Z1+1.5,5.2); o.rotation_euler=(rad(-90),0,0); o.visible_camera=False; o.visible_glossy=False; s.collection.objects.link(o)
    c=bpy.data.cameras.new('c'); c.sensor_width=36; c.lens=36*HF; c.shift_y=(HZ-.5)*H/W; c.clip_end=400; o=bpy.data.objects.new('c',c); o.location=(0,-2,3.6); o.rotation_euler=(rad(90),0,0); s.collection.objects.link(o); s.camera=o
    s.render.resolution_x=W; s.render.resolution_y=H; s.render.filepath=os.path.abspath('outr/hangar_%s.png'%('d' if day else 'n')); bpy.ops.render.render(write_still=True)
def peaks(W=1500,H=560,samples=40,seed=4.7):
    """a snow range at sunrise, seen from the valley: ridged terrain, snow on the gentler slopes, bare rock on the steep ones"""
    from mathutils import noise as N
    bpy.ops.wm.read_factory_settings(use_empty=True); s=bpy.context.scene; s.render.engine='CYCLES'; s.cycles.samples=samples; s.cycles.use_denoising=True; s.cycles.max_bounces=4; s.render.film_transparent=True; s.view_settings.view_transform='Standard'; s.view_settings.look='None'; s.render.image_settings.file_format='PNG'; s.render.image_settings.color_mode='RGBA'
    w=bpy.data.worlds.new('w'); s.world=w; w.use_nodes=True; B=w.node_tree.nodes['Background']; B.inputs[0].default_value=(.42,.48,.85,1); B.inputs[1].default_value=.5
    m_=bpy.data.materials.new('m'); m_.use_nodes=True; nt=m_.node_tree; n=nt.nodes; L=nt.links; b=n['Principled BSDF']; b.inputs['Roughness'].default_value=.75; b.inputs['Specular IOR Level'].default_value=.2
    g=n.new('ShaderNodeNewGeometry'); sp=n.new('ShaderNodeSeparateXYZ'); L.new(g.outputs['Normal'],sp.inputs[0]); no=n.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value=1.6; no.inputs['Detail'].default_value=9; L.new(g.outputs['Position'],no.inputs['Vector'])
    a1=n.new('ShaderNodeMath'); a1.operation='MULTIPLY_ADD'; L.new(no.outputs[0],a1.inputs[0]); a1.inputs[1].default_value=.5; L.new(sp.outputs[2],a1.inputs[2]); r=n.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position=.60; r.color_ramp.elements[0].color=rgb('#4a4350'); r.color_ramp.elements[1].position=.74; r.color_ramp.elements[1].color=rgb('#f6f8ff'); L.new(a1.outputs[0],r.inputs[0]); L.new(r.outputs[0],b.inputs['Base Color'])
    bu=n.new('ShaderNodeBump'); bu.inputs['Strength'].default_value=.55; bu.inputs['Distance'].default_value=.06; L.new(no.outputs[0],bu.inputs['Height']); L.new(bu.outputs[0],b.inputs['Normal'])
    nx,ny=900,420; V=[]; 
    for j in range(ny+1):
        y=6+26*(j/ny)**1.25
        for i in range(nx+1):
            x=(i/nx-.5)*(16+y*1.35); p=Vector((x*.085+seed,y*.105,seed*.7)); h=N.ridged_multi_fractal(p,1.12,2.2,9,1.0,2.0,noise_basis='PERLIN_ORIGINAL'); e=min(1,max(0,(y-8)/14)); V.append((x,y,(h-.75)*(.3+7.6*e**1.5)+.25*e))
    Fc=[(j*(nx+1)+i,j*(nx+1)+i+1,(j+1)*(nx+1)+i+1,(j+1)*(nx+1)+i) for j in range(ny) for i in range(nx)]; mesh(V,Fc,m_)
    l=bpy.data.lights.new('s','SUN'); l.energy=4.0; l.color=(1,.58,.33); l.angle=.01; o=bpy.data.objects.new('s',l); o.rotation_euler=Vector((-1,.2,-.27)).to_track_quat('-Z','Y').to_euler(); s.collection.objects.link(o)
    c=bpy.data.cameras.new('c'); c.sensor_width=36; c.lens=30; o=bpy.data.objects.new('c',c); o.location=(0,-1.5,1.55); o.rotation_euler=(rad(93.5),0,0); s.collection.objects.link(o); s.camera=o; c.shift_y=.03
    s.render.resolution_x=W; s.render.resolution_y=H; s.render.filepath=os.path.abspath('outr/hangar_peaks.png'); bpy.ops.render.render(write_still=True)
if __name__=='__main__':
    if sys.argv[1:2]==['peaks']: peaks(*map(int,sys.argv[2:5])) if len(sys.argv)>4 else peaks(); sys.exit()
    want=sys.argv[1:]
    if want and want[0].startswith('hangar'):
        q=len(want)>1
        for d in(0,1): t=time.time(); hangar(d,*( (500,313,16) if q else ())); print('hangar',d,round(time.time()-t),flush=True)
        sys.exit()
    for n,(f,px,el,v,sm) in M.items():
        if want and n not in want: continue
        t=time.time(); reset(); random.seed(1); lib.MARK.clear()
        try: f(); shot(n,px,el,v,samples=sm or 40); print('DONE',n,round(time.time()-t,1),flush=True)
        except Exception as e: import traceback; print('ERR',n,repr(e),traceback.format_exc()[-600:],flush=True)
