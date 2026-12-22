"""The aircraft, ships and guns behind icons/forces.webp (national days, Air Force Day, Navy Day, Army Day).
   python3 forces.py [name ...] → outf/<name>.png + .json (named points) · then python3 pack.py (packs out and outf)
   +X is forward, Z up; the camera looks at the −Y side."""
import sys,time,random; import lib; from lib import *
lib.OUT='outf'; os.makedirs('outf',exist_ok=True)
R=random.uniform; M={}
def m(n,px,el=0,view=None,samples=None):
    def d(f): M[n]=(f,px,el,view,samples); return f
    return d
def plate(P,t,ma,X=None,bev=.0):
    """a flat plate from an outline in x, y; X places it"""
    n=len(P); V=[(x,y,-t/2) for x,y in P]+[(x,y,t/2) for x,y in P]; F=[tuple(range(n-1,-1,-1)),tuple(range(n,2*n))]+[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)]
    o=mesh(V,F,ma,smooth=False)
    if bev: d=o.modifiers.new('b','BEVEL'); d.width=bev; d.segments=2
    if X: o.matrix_world=X
    return o
def hullx(P,ma,n=48,sq=1):
    """a body along X from sections [(x, z centre, half width, half height)]; sq < 1 squares it off"""
    V=[];F=[];k=len(P)
    for x,z,w,h in P:
        for i in range(n): a=2*pi*i/n; c,s=cos(a),sin(a); V.append((x,w*math.copysign(abs(c)**sq,c),z+h*math.copysign(abs(s)**sq,s)))
    for j in range(k-1):
        for i in range(n): b=(i+1)%n; F.append((j*n+i,j*n+b,(j+1)*n+b,(j+1)*n+i))
    F+=[tuple(range(n-1,-1,-1)),tuple(range((k-1)*n,k*n))]; return mesh(V,F,ma)
def spline(P,n=40):
    """smooth sections through the given ones"""
    out=[]
    for i in range(n+1):
        t=i/n*(len(P)-1); j=min(int(t),len(P)-2); f=t-j; p=[P[max(0,min(len(P)-1,j+q))] for q in(-1,0,1,2)]
        out.append(tuple(.5*((2*b)+(-a+c)*f+(2*a-5*b+4*c-d)*f*f+(-a+3*b-3*c+d)*f**3) for a,b,c,d in zip(*p)))
    return out
SAF,WHI,GRN='#ff671f','#ffffff','#046a38'
def roundel(x,y,z,r,up,X=None):
    for i,(q,c) in enumerate(((1,SAF),(.68,WHI),(.36,GRN))): o=lathe([(0,0),(q*r,0),(q*r,.004),(0,.004)],mat(c,.6),40); M0=T((x,y,z+up*(.006+.005*i))); o.matrix_world=(X@M0) if X else M0
def finflash(x,y,z,s,X=None):
    for i,c in enumerate((SAF,WHI,GRN)):
        for sd in(-1,1): o=box((.09*s,.004,.2*s),(0,0,0),mat(c,.6),0); M0=T((x-i*.09*s,y+sd*.026,z)); o.matrix_world=(X@M0) if X else M0
GREY=lambda **k: mat('#8b97a3',.42,col2='#7e8a96',nscale=2.5,spec=.4,**k)
def jet(kind):
    g=GREY(); d=mat('#39424b',.5); gl=mat('#1d2a33',.06,coat=1); noz=mat('#3a3532',.35,metal=.9); wh=mat('#e8ebee',.5)
    if kind=='tejas':
        hullx(spline([(2.0,-.03,.012,.012),(1.72,-.02,.085,.085),(1.3,0,.16,.17),(.8,.02,.2,.23),(.2,.02,.24,.24),(-.6,.02,.24,.23),(-1.2,.02,.2,.2),(-1.55,.02,.165,.165)]),g); hullx(spline([(2.0,-.03,.014,.014),(1.9,-.027,.05,.05),(1.72,-.02,.088,.088)],10),d)
        tube([(2.0,0,-.03),(2.25,0,-.03)],.012,d); hullx(spline([(1.25,.13,.01,.01),(1.08,.19,.09,.1),(.8,.22,.115,.13),(.5,.2,.1,.1),(.15,.17,.04,.05)],20),gl)
        W=[(.55,.18),(.05,.42),(-.62,1.18),(-1.02,1.2),(-1.12,.16)]
        for s in(-1,1): plate([(x,s*y) for x,y in W],.045,g,T((0,0,.03)),.012); box((.5,.16,.24),(.45,s*.26,-.01),g,.05); box((.02,.12,.19),(.71,s*.26,-.01),mat('#15181b',.8),0); roundel(-.55,s*.62,.004,.16,-1); roundel(-.55,s*.72,.05,.15,1); tube([(.2-.55,s*1.2,.03),(-1.25,s*1.2,.03)],.028,wh); tube([(-.2,s*.88,-.07),(-1.0,s*.88,-.07)],.028,wh); tube([(.0,s*.5,-.1),(-.85,s*.5,-.1)],.045,g,[.2]+[1]*0+[1]) if 0 else None
        plate([(-.45,.2),(-1.15,.95),(-1.48,.95),(-1.42,.18)],.04,g,Rx(90),.01); finflash(-1.12,0,.72,1); tz=[(-1.55,0,0)]; n=[(-1.5,.02,0,.155)]
    else:
        hullx(spline([(2.3,-.04,.012,.012),(2.0,-.02,.1,.1),(1.5,.06,.18,.19),(.9,.09,.2,.23),(.2,.07,.3,.17),(-.8,.05,.32,.12),(-1.6,.04,.12,.08),(-2.0,.04,.05,.05)]),g); hullx(spline([(2.3,-.04,.014,.014),(2.18,-.03,.06,.06),(2.0,-.02,.103,.103)],10),wh)
        tube([(2.3,0,-.04),(2.55,0,-.04)],.012,d); hullx(spline([(1.65,.2,.01,.01),(1.45,.27,.1,.11),(1.1,.31,.125,.14),(.75,.28,.1,.1),(.4,.22,.04,.05)],20),gl)
        for s in(-1,1):
            hullx([(.55,-.12,.13,.15),(.5,-.12,.14,.16),(-.6,-.07,.17,.17),(-1.5,-.02,.16,.16)],g,32,.75); box((.02,.22,.26),(.565,s*0,-.12),mat('#15181b',.8),0) if s<0 else None
            for o in[bpy.context.scene.collection.objects[-1]]: pass
        for o in[x for x in bpy.context.scene.collection.objects if x.type=='MESH'][-3:]: pass
        for s in(-1,1):
            hullx([(.55,-.12,.12,.14),(.5,-.12,.135,.155),(-.6,-.07,.165,.165),(-1.5,-.02,.155,.155)],g,32,.75).location=(0,s*.27,0); box((.02,.2,.24),(.565,s*.27,-.12),mat('#15181b',.8),0)
            plate([(.45,s*.3),(-.5,s*1.45),(-.95,s*1.45),(-1.0,s*.3)],.05,g,T((0,0,.05)),.012); plate([(1.05,s*.2),(.62,s*.68),(.42,s*.68),(.6,s*.2)],.03,g,T((0,0,.1)),.008); plate([(-1.35,s*.35),(-1.85,s*.95),(-2.1,s*.95),(-1.9,s*.3)],.035,g,T((0,0,.03)),.008)
            plate([(-.95,.1),(-1.5,.88),(-1.85,.88),(-1.75,.08)],.035,g,T((0,s*.42,0))@Rx(90),.008); finflash(-1.5,s*.42,.62,.9); roundel(-.52,s*.92,.022,.18,-1); roundel(-.5,s*.95,.075,.17,1); tube([(-.35,s*1.46,.05),(-1.05,s*1.46,.05)],.028,wh)
            for q in(.62,1.2): tube([(-.05-(q-.75)*.6,s*q,-.07),(-.95,s*q,-.07)],.035,wh)
        n=[(-1.5,-.02,.27,.15),(-1.5,-.02,-.27,.15)]
    for x,z,y,r in n: q=lathe([(r,0),(r*.98,.1),(r*.8,.3),(r*.7,.3),(r*.78,.05)],noz,32); q.matrix_world=T((x,y,z))@Ry(-90); o=ball(r*.62,(x-.16,y,z),mat('#ffb066',.5,emit='#ff8a3a',es=2.4),(.5,1,1)); mark('ex' if y>=0 else 'ex2',(x-.3,y,z))
for k in('tejas','su30'):
    m('jet_'+k,232,0,(38,0,0))(lambda k=k:jet(k)); m('jet_'+k+'_b',232,0,(-52,0,0))(lambda k=k:jet(k))   # seen from above-left, and from below
def heli(c1,c2,kind):
    g=mat(c1,.45,col2=c2,nscale=1.6,coat=.2); gl=mat('#16242c',.05,coat=1); d=mat('#23282c',.6); wh=mat('#e8ebee',.5)
    if kind=='dhruv':
        hullx(spline([(1.55,-.12,.03,.03),(1.35,-.08,.26,.24),(.95,.02,.42,.4),(.3,.06,.46,.46),(-.4,.06,.44,.42),(-.85,.16,.24,.24),(-1.3,.24,.13,.14),(-2.5,.36,.07,.09)]),g,48,.8); hullx(spline([(.75,.5,.1,.05),(.4,.56,.26,.15),(-.2,.56,.28,.16),(-.7,.45,.16,.1)],16),g)
        hullx(spline([(1.44,.0,.08,.06),(1.25,.12,.27,.18),(.95,.22,.37,.2),(.8,.24,.36,.17)],14),gl,48,.8)
        for s in(-1,1): box((.42,.02,.3),(.4,s*.455,.16),gl,.04); box((.4,.02,.3),(-.1,s*.445,.16),gl,.04); plate([(-2.15,.0),(-2.5,.42),(-2.7,.42),(-2.62,0)],.03,g,T((0,s*.42,.3))@Rx(90),.008); roundel(0,0,0,.13,1,T((-1.45,s*.13,.26))@Rx(-90*s))
        plate([(-2.1,-.42),(-2.42,-.42),(-2.42,.42),(-2.1,.42)],.03,g,T((0,0,.32)),.008)
        for x,y in((1.0,0),(-.5,.38),(-.5,-.38)): tube([(x,y,-.3),(x,y,-.62)],.03,d); q=lathe([(0,-.05),(.11,-.05),(.12,0),(.11,.05),(0,.05)],d,24); q.matrix_world=T((x,y,-.66))@Rx(90)
        tube([(.1,0,.6),(.1,0,.92)],.05,d); mark('hub',(.1,0,.92)); mark('tail',(-2.5,-.1,.42)); mark('hook',(.1,0,-.42))
    else:   # an Apache-like attack helicopter
        hullx(spline([(1.75,-.12,.05,.06),(1.6,-.1,.15,.16),(1.1,0,.2,.26),(.4,.02,.24,.32),(-.4,.04,.24,.3),(-.9,.1,.16,.2),(-2.5,.16,.06,.09)]),g,48,.75)
        hullx([(1.35,.12,.05,.02),(1.2,.24,.13,.1),(.95,.27,.15,.12),(.8,.3,.15,.1)],gl,32,.7); hullx([(.8,.3,.15,.12),(.65,.44,.15,.12),(.35,.46,.16,.14),(.15,.4,.12,.1)],gl,32,.7)
        for s in(-1,1):
            hullx(spline([(.35,.26,.08,.1),(.2,.28,.15,.17),(-.4,.28,.15,.16),(-.8,.26,.09,.1)],12),g).location=(0,s*.3,0); plate([(.3,s*.2),(.1,s*.85),(-.2,s*.85),(-.25,s*.2)],.06,g,T((0,0,-.06)),.015); q=lathe([(0,-.32),(.1,-.32),(.1,.32),(.05,.36),(0,.36)],d,20); q.matrix_world=T((0,s*.78,-.2))@Ry(90)
            [tube([(-.25,s*.5+a,-.2+b),(.3,s*.5+a,-.2+b),(.38,s*.5+a,-.2+b)],.032,mat('#4e5a3a',.5),[1,1,.2]) for a in(-.05,.05) for b in(-.05,.05)]; tube([(.75,s*.2,-.2),(.7,s*.34,-.55)],.035,d); q=lathe([(0,-.05),(.13,-.05),(.14,0),(.13,.05),(0,.05)],d,24); q.matrix_world=T((.7,s*.36,-.6))@Rx(90); roundel(0,0,0,.11,1,T((-1.4,s*.115,.13))@Rx(-90*s))
        tube([(1.1,0,-.25),(1.5,0,-.34)],.035,d); ball(.12,(1.72,0,-.1),d); plate([(-2.05,.08),(-2.5,.78),(-2.75,.78),(-2.62,.02)],.05,g,Rx(90),.01); plate([(-2.3,-.45),(-2.6,-.45),(-2.6,.45),(-2.3,.45)],.03,g,T((0,0,.16)),.008); tube([(-2.4,0,.05),(-2.45,0,-.28)],.03,d)
        tube([(.0,0,.35),(.0,0,.74)],.05,d); ball(.11,(0,0,.86),d,(1,1,.7)); mark('hub',(0,0,.74)); mark('tail',(-2.6,-.1,.62)); mark('hook',(0,0,-.3))
m('heli1',264,8,(0,0,-14))(lambda:heli('#5d6b52','#4a5744','dhruv')); m('heli2',264,8,(0,0,-14))(lambda:heli('#4b5340','#3d4535','apache')); m('heli_n',264,8,(0,0,-14))(lambda:heli('#c3cbd2','#b4bdc6','dhruv'))
@m('c17',360,0,(30,0,0))
def _():
    g=mat('#9aa3ab',.45,col2='#8e979f',nscale=1.5); d=mat('#2c3338',.5); hullx(spline([(2.4,-.05,.02,.02),(2.25,-.03,.17,.18),(1.9,0,.29,.31),(1.3,0,.32,.33),(-.6,0,.32,.33),(-1.5,.1,.22,.22),(-2.5,.24,.05,.07)]),g)
    hullx([(2.24,.08,.1,.04),(2.1,.15,.2,.07),(2.02,.18,.2,.05)],mat('#141c22',.06,coat=1),24)
    for s in(-1,1):
        plate([(.75,s*.2),(-.55,s*2.3),(-.85,s*2.3),(-.45,s*.2)],.06,g,T((0,0,.3)),.015); plate([(-.55,0),(-.75,.3),(-.92,.3),(-.85,0)],.025,g,T((0,s*2.3,.3))@Rx(90)); roundel(-.25,s*1.55,.268,.16,-1); roundel(-.25,s*1.55,.335,.16,1); box((1.2,.16,.2),(-.1,s*.32,-.24),g,.06)
        for y,x in((.75,.62),(1.35,.22)): q=lathe([(.1,-.3),(.15,-.22),(.17,.0),(.16,.22),(.14,.24),(.12,.2),(0,.12)],g,32); q.matrix_world=T((x,s*y,.12))@Ry(90); q=lathe([(0,.0),(.13,.0)],d,24); q.matrix_world=T((x+.18,s*y,.12))@Ry(90); mark('ex' if s<0 and y<1 else 'e%d%d'%(s+1,int(y*10)),(x-.35,s*y,.12))
        plate([(-2.35,s*.03),(-2.75,s*.85),(-3.0,s*.85),(-2.9,s*.03)],.035,g,T((0,0,1.18)),.01)
    plate([(-1.7,.25),(-2.35,1.18),(-2.95,1.18),(-2.55,.22)],.06,g,Rx(90),.012); finflash(-2.35,0,.85,1.2)
# ---------------- ships (the water line is z = 0; the hull goes on below it)
def ship_hull(L,B,D,ma,red,bow=.9,sheer=.22,n=60):
    """hull: V in cross section, raked bow; deck at height D + sheer"""
    V=[];F=[];K=12
    for j in range(n+1):
        t=j/n; x=-L/2+L*t; fw=max(0,(t-.62)/.38); w=B/2*(1-fw**2.2)*(1-.12*max(0,.12-t)/.12); z1=D+sheer*fw**1.8*D
        for i in range(K+1):
            v=i/K; z=-.35*D+(z1+.35*D)*v; ww=w*(.62+.38*v**.7) if fw<1 else 0; V.append((x+bow*D*v*fw**1.2+.12*D*v*(1-min(1,t*9))*-1,-ww-.0,z))
    for sd in(0,1):
        o=len(V) if sd else 0
        if sd: V+=[(x,-y,z) for x,y,z in V[:o or (n+1)*(K+1)]]; o=(n+1)*(K+1)
        for j in range(n):
            for i in range(K): a=o+j*(K+1)+i; b=a+K+1; F.append((a,b,b+1,a+1) if not sd else (a,a+1,b+1,b))
    N=(n+1)*(K+1); F+=[(j*(K+1)+K,(j+1)*(K+1)+K,N+(j+1)*(K+1)+K,N+j*(K+1)+K) for j in range(n)]+[tuple(i for i in range(K+1))+tuple(N+i for i in range(K,-1,-1))]
    return mesh(V,F,ma,smooth=True)
def rail(P,ma,h=.05):
    for x,y,z in P: tube([(x,y,z),(x,y,z+h)],.004,ma,res=2)
    tube([(x,y,z+h) for x,y,z in P],.004,ma,res=2)
SG=lambda: mat('#a3adb6',.5,col2='#98a3ad',nscale=1.8,spec=.4)
@m('destroyer',560,7)
def _():
    g=SG(); d=mat('#4a5259',.6); w=mat('#c3cbd2',.5); gl=mat('#101a22',.08,coat=1); L=6.2; ship_hull(L,.66,.36,g,None); dk=.365
    def blk(x,z,l,h,b,tap=.86,ma=g): q=mesh([(x+a*l/2*(tap if c>0 else 1),bb*b/2*(tap if c>0 else 1),z+(h if c>0 else 0)) for a in(-1,1) for bb in(-1,1) for c in(-1,1)],[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)],ma,smooth=False); mo=q.modifiers.new('b','BEVEL'); mo.width=.012; mo.segments=2; return q
    blk(.75,dk,1.35,.3,.6); blk(.7,dk+.3,.95,.24,.52); blk(1.02,dk+.54,.42,.12,.46,.9); box((.02,.38,.055),(1.225,0,dk+.61),gl,0); [box((.3,.012,.055),(1.02,s*.222,dk+.61),gl,0) for s in(-1,1)]
    blk(.5,dk+.54,.3,.5,.34,.5); [box((.02,.16,.16),(.62-.0,0,dk+.8),d,0)]; [box((.16,.02,.16),(.5,s*.125,dk+.8),d,0) for s in(-1,1)]; tube([(.5,0,dk+1.0),(.5,0,dk+1.5)],.022,g); [tube([(.5,-q,z),(.5,q,z)],.01,g) for q,z in((.2,dk+1.2),(.13,dk+1.34))]; ball(.06,(.5,0,dk+1.52),w)
    blk(-.35,dk,.8,.34,.5); blk(-.35,dk+.34,.42,.34,.34,.78,d); mark('fun',(-.35,0,dk+.72)); blk(-1.35,dk,1.0,.42,.58); blk(-1.05,dk+.42,.3,.38,.3,.6); [box((.02,.26,.2),(-.94,0,dk+.68),d,0)]; ball(.09,(-1.55,0,dk+.5),w); box((.02,.42,.3),(-1.86,0,dk+.17),d,0)
    q=lathe([(0,0),(.17,0),(.17,.06),(.12,.17),(0,.2)],g,6); q.location=(1.95,0,dk+.04); tube([(2.05,0,dk+.14),(2.52,0,dk+.2)],.022,g); mark('gun',(2.56,0,dk+.21)); box((.42,.34,.03),(1.6,0,dk+.02),d,0); mark('vls',(1.6,0,dk+.05))
    [tube([(-.62-i*.07,s*.2,dk+.36),(-.62-i*.07,s*.36,dk+.5)],.035,d) for i in range(3) for s in(-1,1)]; rail([(x/10,-.31,dk) for x in range(-30,-18,2)],w); rail([(2.0+x*.12,-.3+.028*x,dk+.03+.006*x) for x in range(0,7)],w); tube([(-3.02,0,dk),(-3.02,0,dk+.42)],.01,w); mark('ens',(-3.02,0,dk+.42)); mark('bow',(3.1,0,0)); mark('stern',(-3.1,0,0)); mark('wl',(0,0,0)); mark('mast',(.5,0,dk+1.5)); mark('deck',(-2.5,0,dk))
@m('frigate',420,7)
def _():
    g=SG(); d=mat('#4a5259',.6); gl=mat('#101a22',.08,coat=1); L=5; ship_hull(L,.56,.32,g,None); dk=.325
    for x,z,l,h,b in((.55,0,1.3,.26,.5),(.62,.26,.8,.22,.42),(.5,.48,.3,.4,.24),(-.65,0,.9,.28,.42),(-.7,.28,.34,.3,.26),(-1.45,0,.6,.36,.48)): q=box((l,b,h),(x,0,dk+z+h/2),d if (x,z)==(-.7,.28) else g,.02)
    [box((.3,.012,.05),(.82,s*.212,dk+.38),gl,0) for s in(-1,1)]; [box((.14,.012,.14),(.5,s*.122,dk+.66),d,0) for s in(-1,1)]; box((.3,.012,.2),(-1.45,-.242,dk+.14),d,0); [box((.05,.012,.05),(-.95+i*.14,-.212,dk+.16),gl,0) for i in range(5)]; hullx([(-.05,dk+.12,.02,.02),(.0,dk+.12,.05,.05),(.3,dk+.12,.05,.05),(.38,dk+.13,.02,.02)],mat('#e07a2c',.6),16).location=(-.32,-.27,0); ball(.075,(-1.3,0,dk+.42),mat('#d5dbe0',.5)); rail([(1.75+x*.1,-.24+.025*x,dk+.02+.006*x) for x in range(0,7)],mat('#c3cbd2',.5)); tube([(.5,0,dk+.85),(.5,0,dk+1.3)],.018,g); tube([(.5,-.15,dk+1.05),(.5,.15,dk+1.05)],.01,g); q=lathe([(0,0),(.14,0),(.13,.08),(.09,.15),(0,.16)],g,20); q.location=(1.6,0,dk+.02); tube([(1.7,0,dk+.1),(2.05,0,dk+.15)],.018,g); mark('gun',(2.08,0,dk+.155)); mark('fun',(-.7,0,dk+.62)); mark('bow',(2.5,0,0)); mark('stern',(-2.5,0,0)); mark('wl',(0,0,0)); tube([(-2.42,0,dk),(-2.42,0,dk+.36)],.01,g); mark('ens',(-2.42,0,dk+.36)); mark('mast',(.5,0,dk+1.3)); mark('vls',(1.2,0,dk+.05)); mark('deck',(-2.05,0,dk))
@m('carrier',760,9,(0,0,0))
def _():
    g=SG(); d=mat('#4b5157',.85,bump=.15,bscale=30); k=mat('#3d444a',.6); gl=mat('#101a22',.08,coat=1); w=mat('#e6eaed',.6); y=mat('#f2c230',.6); L=9; ship_hull(L,1.0,.62,g,None,bow=.55,sheer=.05); H=.66
    # flight deck with the ski-jump at the bow
    def zz(x): u=max(0,(x-3.25)/1.35); return H+.05+.42*u**2.1
    N=60; V=[];F=[]
    for i in range(N+1):
        x=-4.55+9.15*i/N; s1=.92 if -3.6<x<2.2 else .7; s0=-1.0 if -3.2<x<3.0 else -.62
        if x>3: s0,s1=-.62+.02*(x-3),.52-.1*(x-3)
        for yy,zd in((s0,0),(s1,0),(s1,-.09),(s0,-.09)): V.append((x,yy,zz(x)+zd))
    for i in range(N): a=i*4; b=a+4; F+=[(a,b,b+1,a+1),(a+1,b+1,b+2,a+2),(a+2,b+2,b+3,a+3),(a+3,b+3,b,a)]
    F+=[(0,1,2,3),(N*4+3,N*4+2,N*4+1,N*4)]; mesh(V,F,d,smooth=False)
    for i in range(24): x=-4.3+i*.36; q=box((.2,.02,.004),(x,-.32,zz(x)+.004),w,0); q.rotation_euler=(0,-math.atan((zz(x+.1)-zz(x-.1))/.2),0)
    tube([(-4.5,-.98 if 0 else -.6,H+.057),(-3.2,-.6,H+.057)],.008,y,res=2)
    for i in range(14): box((.03,.03,.16),(-4.2+i*.62,-.5,H-.1),k,0)
    box((9.0,.02,.05),(0,-.52,H-.22),k,0); [box((.34,.03,.2),(x,-.505,.3),k,0) for x in(-2.6,-.4,1.8)]
    # island, on the starboard side = away from us; big enough to stand over the aircraft
    ix,iy=.35,.66; box((2.0,.36,.5),(ix,iy,H+.3),g,.03); box((1.5,.34,.34),(ix+.1,iy,H+.72),g,.03); box((.8,.32,.24),(ix+.35,iy,H+1.0),g,.03); box((.7,.012,.07),(ix+.38,iy-.162,H+1.05),gl,0); box((1.2,.012,.05),(ix+.1,iy-.172,H+.76),gl,0); box((.5,.3,.42),(ix-.6,iy,H+1.05),k,.03); mark('fun',(ix-.6,iy,H+1.3))
    tube([(ix+.15,iy,H+1.1),(ix+.15,iy,H+2.0)],.045,g,[1.3,.5]); [tube([(ix+.15-q,iy,z),(ix+.15+q,iy,z)],.015,g) for q,z in((.3,H+1.45),(.2,H+1.68))]; ball(.11,(ix-.15,iy,H+1.35),w); ball(.09,(ix+.62,iy,H+1.24),w); box((.3,.04,.2),(ix+.15,iy-.08,H+1.32),k,0); mark('mast',(ix+.15,iy,H+2.0))
    j=GREY()
    def mini(x,yy,a,s=.42):
        X=T((x,yy,zz(x)+.11))@Rz(a)@S(s); P=[hullx(spline([(1.1,0,.01,.01),(.7,0,.12,.13),(0,.02,.17,.15),(-.9,.02,.13,.12)],14),j,20),hullx([(.72,.1,.03,.03),(.5,.17,.08,.08),(.2,.15,.04,.04)],gl,16)]+[plate([(.2,s2*.1),(-.4,s2*.75),(-.62,s2*.75),(-.7,s2*.1)],.03,j) for s2 in(-1,1)]+[plate([(-.4,.05),(-.8,.5),(-.98,.5),(-.95,.05)],.03,j,T((0,s2*.14,0))@Rx(90)) for s2 in(-1,1)]
        for o in P: o.matrix_world=X@o.matrix_world if o.matrix_world!=Matrix() else X
    for x,yy,a in((-3.9,.4,-70),(-3.35,.45,-70),(-2.8,.5,-70),(-2.25,.55,-70),(-1.6,.55,-70),(2.0,.5,-110),(-3.6,-.42,-30)): mini(x,yy,a)
    for x in(2.6,): hullx(spline([(.45,.18,.02,.02),(.3,.18,.13,.13),(-.1,.2,.13,.13),(-.9,.26,.03,.03)],14),mat('#c9d0d6',.5),20).matrix_world=T((x,.38,H))@S(.55)
    tube([(4.5,-.1,zz(4.5)),(4.5,-.1,zz(4.5)+.0)],.01,w) if 0 else None; mark('run0',(-1.2,-.32,H+.17)); mark('run1',(4.6,-.32,zz(4.6)+.12)); mark('knee',(3.25,-.32,H+.17)); mark('bow',(4.5,0,0)); mark('stern',(-4.5,0,0)); mark('wl',(0,0,0)); tube([(-4.5,.3,H),(-4.5,.3,H+.6)],.014,w); mark('ens',(-4.5,.3,H+.6)); mark('deck',(-2.9,-.3,H+.1))
@m('sub',420,5)
def _():
    k=mat('#23272b',.38,col2='#1b1f22',nscale=2,coat=.35); hullx(spline([(3.0,0,.02,.02),(2.8,0,.24,.24),(2.2,0,.36,.36),(0,0,.38,.38),(-1.8,0,.34,.34),(-2.8,0,.1,.1),(-3.0,0,.03,.03)]),k); hullx([(1.05,.5,.02,.3),(.95,.5,.1,.32),(.2,.5,.12,.32),(-.1,.5,.02,.3)],k,24,.8); [plate([(.75,s*.1),(.65,s*.5),(.42,s*.5),(.4,s*.1)],.03,k,T((0,0,.55))) for s in(-1,1)]
    [tube([(x,0,.8),(x,0,.8+h)],.02,k) for x,h in((.6,.5),(.45,.36),(.3,.6))]; plate([(-2.3,.1),(-2.65,.62),(-2.95,.62),(-2.9,.05)],.05,k,Rx(90)); mark('wl',(0,0,.1)); mark('bow',(2.9,0,.1)); mark('stern',(-2.9,0,.1)); mark('ens',(.1,0,1.1)); mark('vls',(-.6,0,.36))
# ---------------- army
def camo(k=0): return mat(('#6b6a3f','#8a7a4e','#5c6440')[k],.75,col2=('#8a7146','#5b5b38','#3f4a2f')[k],nscale=2.1,mix=.52,bump=.12,bscale=30,spec=.25)
def wheel(x,y,z,r,w,ma,hub,n=40): q=lathe([(0,-w/2),(r*.94,-w/2),(r,-w*.35),(r,w*.35),(r*.94,w/2),(0,w/2)],ma,n); q.matrix_world=T((x,y,z))@Rx(90); q=lathe([(0,-w/2-.012),(r*.55,-w/2-.012),(r*.62,-w/2+.02)],hub,n); q.matrix_world=T((x,y,z))@Rx(90) if y<0 else T((x,y,z))@Rx(-90); [ball(r*.07,(x+r*.38*cos(i*pi/3),y+(-w/2-.015 if y<0 else w/2+.015),z+r*.38*sin(i*pi/3)),ma,seg=8) for i in range(6)]
@m('tank',420,11,(0,0,-13))
def _():
    c=camo(); k=mat('#23211d',.8,col2='#3a352b',nscale=5,bump=.3); d=mat('#3d3b2c',.7); gl=mat('#131b1c',.1,coat=1)
    mesh([(x,s*.62,z) for s in(-1,1) for x,z in((1.62,.52),(1.1,.78),(-1.5,.8),(-1.62,.5),(-1.4,.22),(1.3,.22))],[(0,1,2,3,4,5),(11,10,9,8,7,6),(0,6,7,1),(1,7,8,2),(2,8,9,3),(3,9,10,4),(4,10,11,5),(5,11,6,0)],c,smooth=False)
    for s in(-1,1):
        P=[(1.6*cos(a)*1 if 0 else 0,0) for a in(0,)]; path=[(1.52,.5),(1.42,.64),(1.2,.7),(-1.3,.7),(-1.5,.64),(-1.62,.48),(-1.5,.3),(-1.2,.08),(1.1,.08),(1.42,.32)]
        N=len(path); dense=[]
        for i in range(N):
            a,b=path[i],path[(i+1)%N]; n=max(1,round(math.dist(a,b)/.105)); dense+=[(a[0]+(b[0]-a[0])*j/n,a[1]+(b[1]-a[1])*j/n,math.atan2(b[1]-a[1],b[0]-a[0])) for j in range(n)]
        for x,z,a in dense: q=box((.088,.34,.055),(0,0,0),k,.008); q.matrix_world=T((x,s*.8,z))@Matrix.Rotation(-a,4,'Y')
        for x in(-1.05,-.62,-.19,.24,.67,1.08): wheel(x,s*.82,.27,.2,.3,d,c)
        wheel(1.36,s*.82,.46,.16,.26,d,c); wheel(-1.42,s*.82,.45,.17,.26,d,c); mesh([(1.62,s*.64,.72),(1.62,s*1.0,.72),(-1.62,s*1.0,.74),(-1.62,s*.64,.74)],[(0,1,2,3)],c,smooth=False); [box((.42,.03,.3),(x,s*1.0,.6),c,.015) for x in(-1.3,-.85,-.4,.05,.5,.95)]
    mesh([(x*(1-.16*(z>1)),y*(1-.2*(z>1)),z) for z in(.8,1.2) for x,y in((.95,.3),(.55,.66),(-.8,.68),(-1.15,.5),(-1.15,-.5),(-.8,-.68),(.55,-.66),(.95,-.3))],[(7,6,5,4,3,2,1,0),tuple(range(8,16))]+[(i,(i+1)%8,8+(i+1)%8,8+i) for i in range(8)],c,smooth=False)
    tube([(.75,0,1.0),(1.3,0,1.01),(1.32,0,1.01),(1.9,0,1.03),(1.92,0,1.03),(2.15,0,1.035),(2.17,0,1.035),(2.95,0,1.06)],.062,c,[1.3,1.15,.95,.95,1.35,1.35,.95,.85]); mark('muz',(2.98,0,1.06)); box((.3,.36,.24),(.86,0,1.0),d,.03)
    lathe([(0,1.18),(.2,1.18),(.2,1.27),(0,1.28)],d,28).location=(-.2,.24,0); lathe([(0,1.18),(.22,1.18),(.21,1.3),(0,1.31)],c,28).location=(-.25,-.24,0); tube([(-.2,-.24,1.36),(.35,-.24,1.4)],.022,mat('#15171a',.4)); box((.16,.14,.14),(.22,.3,1.25),gl,.02); [tube([(.32-i*.1,s*.56,1.05),(.44-i*.1,s*.68,1.14)],.032,d) for i in range(4) for s in(-1,1)]
    box((.5,.9,.22),(-1.12,0,1.0),d,.02); tube([(-1.1,.4,1.18),(-1.16,.4,2.0)],.008,d); mark('flag',(-.95,-.3,1.2)); tube([(-.95,-.3,1.15),(-.95,-.3,1.75)],.012,d); mark('flagtop',(-.95,-.3,1.75)); mark('gr',(0,-.9,.05)); mark('rear',(-1.6,-.9,.08))
@m('gun',420,10,(0,0,-12))
def _():   # 155 mm towed howitzer, in firing position
    c=camo(2); d=mat('#2a2d24',.6); k=mat('#1c1b19',.85,bump=.3)
    X=T((-.1,0,.95))@Ry(-32); 
    for P,r,rr in(([(-.6,0,0),(.4,0,0),(.42,0,0),(1.6,0,0),(2.7,0,0)],.09,[1.25,1.2,.95,.85,.75]),([(-.3,0,.17),(1.0,0,.15)],.06,None),([(-.3,0,-.16),(1.1,0,-.14)],.065,None)): tube(P,r,c,rr).matrix_world=X
    q=box((.34,.2,.2),(0,0,0),d,.03); q.matrix_world=X@T((2.82,0,0)); [setattr(box((.05,.215,.12),(0,0,0),k,0),'matrix_world',X@T((2.74+i*.09,0,0))) for i in range(3)]; q=box((.4,.32,.34),(0,0,0),c,.03); q.matrix_world=X@T((-.62,0,0)); mark('muz',tuple(X@Vector((3.02,0,0)))); mark('piv',(-.1,0,.95))
    for s in(-1,1): wheel(.05,s*.62,.42,.42,.26,k,c); box((.5,.14,.55),(-.05,s*.26,.78),c,.03); tube([(-.2,s*.25,.42),(-1.5,s*.75,.16),(-2.6,s*1.15,.1)],.085,c,[1.2,1,.9]); q=box((.1,.5,.34),(-2.65,s*1.17,.12),d,.02); q.rotation_euler=(0,.35,s*.35); q=plate([(-.42,-.52),(.42,-.52),(.36,.4),(-.3,.4)],.03,c,T((.32,s*.52,.98))@Ry(-72)@Rz(90),.008)
    mark('gr',(0,-.6,.0)); [tube([(-1.5-i*.16,-1.5,.06),(-1.5-i*.16,-1.5,.42),(-1.5-i*.16,-1.5,.6)],.075,mat('#6a6f3a',.45),[1,1,.12]) for i in range(5)]
@m('tel',520,9,(0,0,-10))
def _():   # heavy missile carrier, 12 wheels; its missile is a picture of its own
    c=camo(2); k=mat('#1a1a19',.85,bump=.25); d=mat('#34382b',.65); gl=mat('#121a1c',.08,coat=1); box((5.6,.86,.26),(0,0,.66),d,.03); 
    for s in(-1,1):
        for x in(-2.35,-1.7,-.75,-.1,1.35,2.05): wheel(x,s*.5,.36,.35,.28,k,c)
        box((1.5,.22,.34),(.62,s*.42,.72),c,.02); box((.9,.2,.3),(-1.22,s*.42,.76),c,.02)
        for x in(-2.02,-.42,1.7): box((1.4 if x<1 else 1.45,.32,.03),(x,s*.5,.76),c,.01)
    mesh([(x,s*.5,z) for s in(-1,1) for x,z in((3.0,.62),(2.95,1.0),(2.68,1.46),(1.85,1.5),(1.8,.62))],[(0,1,2,3,4),(9,8,7,6,5),(0,5,6,1),(1,6,7,2),(2,7,8,3),(3,8,9,4),(4,9,5,0)],c,smooth=False); q=box((.02,.82,.34),(2.835,0,1.22),gl,.0); q.rotation_euler=(0,-.53,0); [box((.42,.02,.28),(2.42,s*.505,1.25),gl,.03) for s in(-1,1)]; [box((.03,.12,.09),(3.0,s*.36,.8),mat('#fff3cf',.2,emit='#fff0c0',es=1.5),.01) for s in(-1,1)]
    box((.5,.7,.4),(1.45,0,1.0),c,.03); box((.3,.62,.3),(-2.62,0,.92),d,.03); [tube([(-2.2+i*0,s*.3,.78),(-2.2,s*.3,1.02)],.06,d) for i in(0,) for s in(-1,1)]; mark('hinge',(-2.55,0,1.05)); mark('rest',(1.2,0,1.05)); mark('gr',(0,-.6,.0))
@m('missile',360,0)
def _():   # an Agni-like missile, lying along X
    w=mat('#f1f2f0',.4,coat=.3); k=mat('#1f2224',.5); t=[mat(q,.45) for q in(SAF,WHI,GRN)]; r=.2
    hullx([(-2.2,0,r*1.02,r*1.02),(-.35,0,r*1.02,r*1.02),(-.3,0,r*.98,r*.98),(1.1,0,r*.98,r*.98),(1.14,0,r*.8,r*.8),(1.6,0,r*.8,r*.8)],w,48); hullx([(1.6,0,r*.8,r*.8)]+[(1.6+.75*i/12,0,r*.8*(1-(i/12)**1.7)+.004,r*.8*(1-(i/12)**1.7)+.004) for i in range(1,13)],k,48)
    for x,l in((-2.0,.1),(-.33,.09),(1.12,.07)): hullx([(x,0,r*1.035,r*1.035),(x+l,0,r*1.035,r*1.035)],k,48)
    for i in range(3): hullx([(.35+i*.13,0,r*1.0,r*1.0),(.35+i*.13+.13,0,r*1.0,r*1.0)],t[2-i],48)
    for a in(0,90,180,270): plate([(-1.75,r),(-2.1,r+.3),(-2.28,r+.3),(-2.2,r)],.03,k,Rx(a+35))
    q=lathe([(.1,0),(.17,-.16),(.15,-.16),(.08,0)],k,24); q.matrix_world=T((-2.2,0,0))@Ry(90); mark('tail',(-2.38,0,0)); mark('nose',(2.35,0,0))
@m('brahmos',300,0,(0,0,0))
def _():
    w=mat('#dfe3e4',.4,coat=.3); k=mat('#8a1f1b',.5); d=mat('#23272a',.5); hullx([(-1.7,0,.15,.15),(1.0,0,.15,.15),(1.3,0,.13,.13)]+[(1.3+.5*i/8,0,.13*(1-(i/8)**1.4)+.004,.13*(1-(i/8)**1.4)+.004) for i in range(1,9)],w,40); hullx([(.75,0,.153,.153),(.86,0,.153,.153)],k,40); [plate([(.1,.14),(-.6,.42),(-.8,.42),(-.8,.14)],.025,d,Rx(a+45)) for a in(0,90,180,270)]; [plate([(-1.35,.14),(-1.6,.36),(-1.72,.36),(-1.7,.14)],.025,d,Rx(a+45)) for a in(0,90,180,270)]; mark('tail',(-1.75,0,0)); mark('nose',(1.8,0,0))
if __name__=='__main__':
    want=sys.argv[1:]
    for n,(f,px,el,v,sm) in M.items():
        if want and n not in want: continue
        t=time.time(); reset(); random.seed(1); lib.MARK.clear()
        try: f(); shot(n,px,el,v,samples=sm); print('DONE',n,round(time.time()-t,1),flush=True)
        except Exception as e: import traceback; print('ERR',n,repr(e),traceback.format_exc()[-500:],flush=True)
