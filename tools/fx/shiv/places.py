"""the temple of watchfulness (hall), the cave of tapasya (cave), the desk of the sealed file (mdesk): python places.py name [quick]"""
import sys,os,json,random; sys.path.insert(0,'..'); from rm import *; import numpy as np, defence as DF
from bpy_extras.object_utils import world_to_camera_view as wc
def fin(n,s,M,alpha=False):
    bpy.context.view_layer.update(); json.dump({k:[[round(v,4) for v in (lambda p:(p.x,1-p.y))(wc(s,s.camera,Vector(q)))] for q in P] for k,P in M.items()},open('p_%s.json'%n,'w')); s.render.film_transparent=alpha; s.render.image_settings.color_mode='RGBA' if alpha else 'RGB'; s.render.filepath=os.path.abspath('p_%s%s.png'%(n,'_q' if 'quick' in sys.argv else '')); bpy.ops.render.render(write_still=True)
def grp(k,M): DF.group_from(k).matrix_world=M
def cnt(): return len(bpy.context.scene.collection.objects)
def pillar(ma,g,h=5.2,r=.42):
    k=cnt(); box((r*2.5,r*2.5,.5),(0,0,.25),ma,.04); box((r*2.2,r*2.2,.16),(0,0,.58),ma,.03)
    P=[(r*.96,.66),(r*1.02,.74),(r*.88,.80),(r*.90,1.3),(r*1.02,1.36),(r*1.02,1.44),(r*.86,1.5),(r*.84,2.3),(r*.98,2.36),(r*1.06,2.44),(r*.98,2.52),(r*.80,2.58),(r*.78,h-1.35),(r*.92,h-1.28),(r*1.05,h-1.18),(r*.80,h-1.05),(r*.70,h-.95),(r*1.15,h-.72),(r*1.2,h-.60),(r*.8,h-.52)]
    lathe(P,ma,64,wob=lambda a,v:.018*cos(a*16)); box((r*2.6,r*2.6,.2),(0,0,h-.42),ma,.03); box((r*3.3,r*2.3,.32),(0,0,h-.16),ma,.05); [tube([(r*q_*cos(a),r*q_*sin(a),z) for a in [2*pi*i/48 for i in range(48)]],.016,g,cyc=True) for q_,z in((1.03,1.40),(1.07,2.44),(1.06,h-1.18))]
    return k
def console(x,y,rz,scr,bd,R):
    k=cnt(); box((1.7,.62,.78),(0,0,.39),bd,.04); o=box((1.7,.60,.05),(0,.02,.82),bd,.02); o.rotation_euler=(rad(8),0,0)
    for i,w in enumerate((-.56,0,.56)): o=box((.52,.035,.34),(w,.26,1.10),bd,.015); o.rotation_euler=(rad(-12),0,rad(-w*22)); o=box((.48,.02,.30),(w+.0,.243 if 0 else .238,1.10),scr[(i+R.randint(0,2))%len(scr)],.004); o.rotation_euler=(rad(-12),0,rad(-w*22))
    box((1.2,.22,.015),(0,-.10,.86),mat('#0e1420',.4,emit='#2aa7d8',es=.10),.004); grp(k,T((x,y,0))@Rz(rz))
def seat(x,y,rz): k=cnt(); l=mat('#151a24',.45,coat=.2); box((.5,.1,.8),(0,-.24,.95),l,.05); box((.5,.5,.1),(0,0,.5),l,.04); tube([(0,0,.45),(0,0,.1)],.04,l); grp(k,T((x,y,0))@Rz(rz))
def hall(W,H,sm):
    s=AD.base(W,H,sm,(.05,.07,.14,1),.25); R=random.Random(5); st=mat('#a3805c',.62,col2='#85643f',nscale=2.4,bump=.35,bscale=22); st2=mat('#5e4a3c',.7,col2='#4a3a30',nscale=2,bump=.3,bscale=16); g=mat('#d9a441',.25,metal=1); fl=mat('#0d1018',.10,coat=.6,spec=.8); bd=mat('#1a2130',.4,metal=.4); scr=[mat('#0a2a3c',.3,emit=c,es=e) for c,e in(('#1f9fd0',.9),('#23b98e',.7),('#d0892a',.7),('#2f6fd8',.9))]; YE=13.6; RD=3.0; CZ=3.55
    box((16,26,.2),(0,7,-.1),fl,0); [tube([(r*cos(a),6.5+r*sin(a),.006) for a in [2*pi*i/120 for i in range(120)]],.018,g,cyc=True) for r in(1.0,1.25,2.3)]; [tube([(1.25*cos(a),6.5+1.25*sin(a),.006),((1.80)*cos(a+.13),6.5+1.80*sin(a+.13),.006),(2.3*cos(a+.26),6.5+2.3*sin(a+.26),.006),(1.80*cos(a+.39),6.5+1.80*sin(a+.39),.006),(1.25*cos(a+.52),6.5+1.25*sin(a+.52),.006)],.013,g) for a in [2*pi*i/12 for i in range(12)]]
    for q in(-1,1):
        for i in range(5):
            y=.9+i*3.05; k=pillar(st,g,6.4); grp(k,T((q*3.75,y,0)))
            # a niche of light on the inner face of each pillar and a diya at its foot
            k=cnt(); lathe([(0,.0),(.10,.02),(.14,.07),(.13,.075),(.09,.035),(0,.03)],mat('#9a5a2a',.6),28); ball(.035,(0,0,.13),mat('#ffd98a',.4,emit='#ffb040',es=26),(1,1,1.9),14); grp(k,T((q*3.05,y-.0,.0)))
            area(s,(q*2.9,y-.35,.35),(158,q*-16,0),.3,.3,46,(1,.58,.24)); area(s,(q*3.75,y-1.1,.3),(150,0,0),.4,.3,30,(1,.62,.30))
        box((.4,26,6.8),(q*6.6,7,3.4),st2,0); [box((.10,2.0,2.6),(q*6.36,2.4+i*3.05,2.1),mat('#101722',.3,emit=('#0f5a80','#0f6a58')[i%2],es=.42),.03) for i in range(4)]
        box((1.5,26,.5),(q*4.0,7,6.5),st2,.03); [console(q*2.05,y,q*(-26),scr,bd,R) for y in(4.9,8.2,11.4)]; [seat(q*2.05+q*.28,y-.72,q*(-26)) for y in(4.9,8.2,11.4)]
    # ceiling beams and the lotus in the middle
    box((16,26,.3),(0,7,7.2),st2,0); [box((8,.42,.42),(0,.9+i*3.05,6.88),st,.04) for i in range(5)]
    # the great eye: a round screen in a horseshoe arch
    box((16,.4,7),(0,YE+.5,3.2),st2,0); an=lambda r0,r1,d,ma,y,n=120,a0=-.72*pi/1.0*0-0.0,a1=2*pi: lathe([(r0,0),(r1,0),(r1,d),(r0,d),(r0,0)],ma,n)
    for r0,r1,d,ma,y in((RD,RD+.16,.34,g,YE-.18),(RD+.16,RD+.52,.26,st,YE-.12),(RD+.52,RD+.60,.32,g,YE-.16),(RD+.60,RD+.98,.18,st,YE-.06)): o=an(r0,r1,d,ma,y); o.matrix_world=T((0,y+d*0,CZ))@Rx(90)
    [ball(.085,((RD+.34)*cos(a),YE-.40,CZ+(RD+.34)*sin(a)),g,seg=14) for a in [2*pi*i/54 for i in range(54)]]
    [ (lambda k,a:(blade(st,(0,0,0),0,.62,.40),grp(k,T(((RD+.98)*cos(a),YE-.14,CZ+(RD+.98)*sin(a)))@Ry(90-math.degrees(a)))))(cnt(),a) for a in [pi*(.06+.88*i/16) for i in range(17)]]
    lathe([(0,0),(RD+.01,0)],mat('#0b1420',.25,emit='#2b6f9a',es=.55),96).matrix_world=T((0,YE-.10,CZ))@Rx(90)
    [box((RD*2+4-i*.7,.5,.16),(0,YE-1.0-i*.0+(i-1)*.42,.08+i*.16),st,.02) for i in range(3)]
    area(s,(0,YE-.6,CZ),(-90,0,0),4.2,4.2,240,(.62,.86,1)); s.collection.objects[-1].visible_glossy=False; area(s,(0,2,5.4),(0,0,0),3,8,90,(.55,.66,1)); area(s,(0,-3.0,3.4),(62,0,0),4,2,46,(.70,.78,1))
    [area(s,(q*2.05,y+.3,1.6),(180,0,0),1.0,.6,5,(.4,.85,1)) for q in(-1,1) for y in(4.9,8.2,11.4)]
    cam(s,(0,-4.9,1.75),(90,0,0),1.02,.075); a=[(RD*cos(t),YE-.12,CZ+RD*sin(t)) for t in(0,pi/2,pi,-pi/2)]; fin('hall',s,{'eye':[(0,YE-.12,CZ)]+a,'scr':[(q*2.05,y+.25,1.1) for y in(4.9,8.2,11.4) for q in(-1,1)],'dy':[(q*3.05,.9+i*3.05,.15) for i in range(5) for q in(-1,1)],'floor':[(0,YE-1,0),(0,0,0)]})
def cave(W,H,sm):
    from kailash import fbm
    s=AD.base(W,H,sm,(.10,.16,.34,1),.32); R=random.Random(9); rk=mat('#5b6272',.8,col2='#434a5a',nscale=1.6,bump=.8,bscale=7); ice=mat('#cfe8ff',.12,trans=.35,ss=.5,coat=.5,emit='#7fc4ff',es=.05); sn=mat('#dfe9f6',.8,bump=.25,bscale=5,ss=.1); M=mats(); wd=mat('#5e3619',.35,col2='#4c2a12',nscale=1.6,coat=.35,bump=.05,bscale=14)
    nu,nv=260,220; U=np.linspace(0,1,nu+1); Vv=np.linspace(0,1,nv+1); u,v=np.meshgrid(U,Vv); a=-pi/2+2*pi*u; y=-4+11.2*v; rad_=3.5-.35*np.cos(v*6)-1.25*np.clip((v-.62)/.38,0,1)**1.6; d=1+.34*fbm(np.cos(a)*1.4+5+y*.10,np.sin(a)*1.4+y*.42,5,7)+.16*fbm(a*2.2+9,y*.9,5,17,True); rr=rad_*d; X=.55*np.clip(v*1.3-.3,0,1)+rr*np.cos(a)*1.08; Z=1.15+rr*np.sin(a)*.96; V_=np.stack([X,y,Z],-1).reshape(-1,3).astype(np.float32); i=np.arange(nv*(nu+1)).reshape(nv,nu+1)[:,:-1].ravel(); F=np.r_[np.c_[i,i+nu+2,i+1],np.c_[i,i+nu+1,i+nu+2]].astype(np.int32); meshnp(V_,F,rk)
    gx,gy=np.meshgrid(np.linspace(-7,7,130),np.linspace(-4,16,150)); gz=.10*fbm(gx*.7,gy*.7,4,33)+.16*np.clip((gy-5.5)/2,0,1)-.9*np.clip((gy-8)/5,0,1); V_=np.stack([gx,gy,gz],-1).reshape(-1,3).astype(np.float32); i=np.arange(149*130).reshape(149,130)[:,:-1].ravel(); meshnp(V_,np.r_[np.c_[i,i+1,i+131],np.c_[i,i+131,i+130]].astype(np.int32),sn)
    bpy.context.view_layer.update(); dg=bpy.context.evaluated_depsgraph_get()
    for j in range(26):      # icicles in small groups, hanging from the rock
        cx_,cy_=R.uniform(-1.5,2.4),R.uniform(4.3,6.6)
        for j2 in range(R.randint(2,5)):
            px,py=cx_+R.uniform(-.28,.28),cy_+R.uniform(-.3,.3); h_=s.ray_cast(dg,Vector((px,py,1.6)),Vector((0,0,1)))
            if h_[0]: L=R.uniform(.10,.62)*(1 if j2 else 1.35); w_=.022+.040*L; o=lathe([(0,-L),(w_*.16,-L*.93),(w_*.42,-L*.6),(w_*.72,-L*.25),(w_*1.15,-.02),(w_*2.2,.05),(w_*2.6,.12)],ice,12,wob=lambda a,v:.12*sin(v*31)); o.location=(px,py,h_[1].z+.02)
    # the ice lingam, with ash lines, bel leaves and marigolds; the trishul beside it
    lx,ly=-1.72,3.35; o=lathe([(0,.0),(.98,.0),(.94,.10),(.80,.19),(.60,.24),(.50,.30),(.455,.42),(.45,.95),(.43,1.18),(.36,1.38),(.22,1.52),(.08,1.575),(0,1.58)],ice,72,wob=lambda a,v:.022*sin(a*3+v*7)+.015*sin(a*5-v*11)); o.location=(lx,ly,.03)
    ah=mat('#fffdf5',.7,emit='#fffdf5',es=.15)
    for k_ in range(3): z=.80+.085*k_; tube([(lx+.457*cos(a),ly+.457*sin(a),z+.03) for a in [-pi/2+(i/20-.5)*1.7 for i in range(21)]],.014,ah)
    ball(.034,(lx,ly-.462,.915),mat('#c01f2c',.5,emit='#c01f2c',es=.3),(1,.35,1.5),16); mg=[mat('#f08a1c',.8,bump=.8,bscale=14),mat('#f6b92c',.8,bump=.8,bscale=14)]; [ball(.052,(lx+.50*cos(a),ly+.50*sin(a),.40+.05*sin(a*3)),mg[i%2],seg=12) for i,a in enumerate([2*pi*i/34 for i in range(34)])]
    lf=mat('#3f8f3a',.5); [petal(.17,.10,lf,cup=.1,curl=-.25).__setattr__('matrix_world',T((lx+.05*cos(a),ly-.10+.05*sin(a),1.585))@Rz(math.degrees(a)-90)@Rx(8)) for a in(-2.2,-1.57,-.9)]
    k=cnt(); trident(M['gold'],None,2.75,1.0); damru(M,(.05,-.09,1.62),0,66,1.0); [tube([tuple(p) for p in __import__('sculpt').bez(q_,6)],.007,M['red']) for q_ in([(0,-.02,1.84),(.05,-.09,1.74),(.05,-.09,1.66)],[(0,-.02,1.84),(-.05,-.05,1.66),(-.03,-.05,1.42)])]; grp(k,T((lx-.98,ly+.25,0))@Ry(-3))
    dy=[]; dm=mat('#9a5a2a',.6)
    for (x,y_) in((lx-.62,ly-1.02),(lx-.18,ly-1.16),(lx+.30,ly-1.12),(lx+.74,ly-.92)): k=cnt(); lathe([(0,0),(.09,.015),(.13,.06),(.12,.066),(.08,.03),(0,.025)],dm,26); ball(.026,(0,0,.105),mat('#ffd98a',.4,emit='#ffb040',es=26),(1,1,1.9),12); grp(k,T((x,y_,.05))); dy.append((x,y_,.17))
    area(s,(lx,ly-1.3,.30),(120,0,0),1.2,.3,9,(1,.60,.26)); area(s,(lx-1.0,ly+.9,1.4),(80,0,-130),.8,1.2,22,(.5,.78,1))
    # the desk: notebook, laptop, map, mala, lamp
    box((3.2,1.25,.07),(.12,.12,.765),wd,.02); [box((.09,.09,.76),(q*1.45+.12,y_,.38),wd,.01) for q in(-1,1) for y_ in(-.38,.62)]; pg=mat('#f7efd9',.75)
    for q in(-1,1): surf(lambda a,b,q=q:(-.52+q*(.005+.40*a),-.02+.56*(b-.5),.812+.024*sin(pi*min(1,a*1.05))**.8*(1-a*.4)),pg,18,4); box((.42,.59,.010),(-.52+q*.21,-.02,.806),mat('#7a2430',.5),.004)
    sv=mat('#39424f',.32,metal=.8); box((.84,.56,.022),(.80,-.02,.812),sv,.008); box((.72,.26,.004),(.80,.06,.825),mat('#141a22',.5),.002); o=box((.84,.02,.54),(.80,.345,1.065),sv,.008); o.rotation_euler=(rad(-15),0,0); o=box((.78,.012,.48),(.80,.333,1.066),mat('#081a26',.25,emit='#12567a',es=.30),.002); o.rotation_euler=(rad(-15),0,0); k=cnt(); lathe([(0,.0),(.085,.01),(.115,.05),(.105,.055),(.07,.03),(0,.025)],M['gold'],30); ball(.024,(0,0,.09),mat('#ffd98a',.4,emit='#ffb040',es=28),(1,1,1.9),12); grp(k,T((-1.18,.34,.80))); area(s,(-1.14,.30,1.0),(0,20,0),.12,.12,7,(1,.66,.32)); area(s,(-.3,-.5,1.9),(18,0,0),.7,.7,16,(1,.80,.55)); area(s,(.80,.10,1.02),(-40,0,0),.6,.3,1.6,(.4,.8,1))
    for i,(w,c,r_) in enumerate(((.46,'#1f4a73',6),(.42,'#7a2430',-7),(.40,'#2f5d3a',10))): k=cnt(); m=mat(c,.5,coat=.15); box((w,.32,.012),(0,0,.050),m,.003); box((w,.32,.012),(0,0,.006),m,.003); box((.02,.32,.056),(-w/2+.01,0,.028),m,.005); box((w-.03,.30,.034),(.004,0,.028),mat('#f1ead8',.8),.002); grp(k,T((-1.02,-.18,.80+i*.057))@Rz(r_))
    b0=bead(M['bead'],12); n=54; [dup(b0,T((.13+.155*cos(t)+.03*cos(3*t),.02+.21*sin(t),.815))@S(.0145)) for t in [2*pi*i/n for i in range(n)]]; dup(b0,T((.13,-.215,.818))@S(.022)); drop(b0); tube([(.13,-.24,.812),(.135,-.30,.806)],.010,M['red'])
    area(s,(1.2,8.2,3.0),(-78,0,0),4.5,4,360,(.55,.72,1)); area(s,(-.6,1.0,4.1),(0,0,0),3,3,44,(.45,.58,.95))
    cam(s,(.05,-2.05,1.62),(83.5,0,0),.74); g=lambda q,a,b:(-.52+q*(.005+.40*a),-.02+.56*(b-.5),.838); RT=lambda x,z:(.80+x,.326+(z)*sin(rad(15)),1.066+z*cos(rad(15)))
    fin('cave',s,{'L':[g(-1,.95,.95),g(-1,.05,.95),g(-1,.05,.05),g(-1,.95,.05)],'R':[g(1,.05,.95),g(1,.95,.95),g(1,.95,.05),g(1,.05,.05)],'lap':[RT(-.385,.235),RT(.385,.235),RT(.385,-.235),RT(-.385,-.235)],'ling':[(lx,ly-.45,1.0),(lx,ly,1.6),(lx,ly-.4,.2),(lx+.45,ly,1.0)],'dy':dy+[(-1.18,.34,.90)],'mouth':[(.55,7,1.15),(.55,7,3.2)],'tip':[(lx-.98-.14,ly+.25,2.7)],'mala':[(.13,.02,.815)]},True)
def mdesk(W,H,sm,openq=False):
    s=AD.base(W,H,sm,(.30,.26,.30,1),.25); wd=mat('#4a2814',.30,col2='#3a1d0d',nscale=1.4,coat=.45,bump=.05,bscale=10); M=mats(); g=M['gold']; lt=mat('#5a1420',.42,col2='#470d17',nscale=6,bump=.14,bscale=70,coat=.2); R=random.Random(4); box((6,5,.1),(0,.6,-.05),wd,0); CW,CH=1.05,1.40; x0=-CW/2; yb=-.72
    # a map under the file
    mp=mat('#d9c79c',.85,col2='#c9b483',nscale=2.4); k=cnt(); box((1.9,1.25,.006),(0,0,.003),mp,0); from kailash import fbm; from skimage.measure import find_contours; gx,gy=np.meshgrid(np.linspace(0,1.86,150),np.linspace(0,1.21,100)); hh=fbm(gx*1.7,gy*1.7,4,77); br=mat('#8a5a34',.9)
    for z in np.arange(-.5,.6,.075):
        for C in find_contours(hh,z):
            if len(C)>14: tube([(c[1]/149*1.86-.93,c[0]/99*1.21-.605,.0065) for c in C[::3]],.0022 if abs(z)%.3>.05 else .0036,br,res=1)
    grp(k,T((.55,.62,0))@Rz(-14))
    pp=mat('#efe0b8',.8,col2='#e2cd9b',nscale=5,bump=.10,bscale=30); box((CW,CH,.03),(0,yb+CH/2,.016),lt,.008); [box((CW-.07-.01*i,CH-.07-.008*i,.008),(0.004*i,yb+CH/2,.036+.008*i),pp,.002) for i in range(3)]
    if not openq:
        box((CW,CH,.022),(0,yb+CH/2,.071),lt,.008); zt=.0835; [tube([(x0+a,yb+a,zt),(-x0-a,yb+a,zt),(-x0-a,yb+CH-a,zt),(x0+a,yb+CH-a,zt)],.0042 if a<.07 else .0026,g,cyc=True,res=2) for a in(.055,.085)]
        k=cnt(); trident(g,None,.62,.62); grp(k,T((0,yb+.60,zt+.004))@Rx(-90)@S(1)@Matrix.Diagonal((1,.35,1,1))); [tube([(.235*cos(a),yb+.99+.235*sin(a),zt) for a in [2*pi*i/64 for i in range(64)]],.0036,g,cyc=True,res=2)]; [tube([(.262*cos(a),yb+.99+.262*sin(a),zt) for a in [2*pi*i/64 for i in range(64)]],.0022,g,cyc=True,res=2)]
        rb=mat('#b5121f',.35,coat=.3,sheen=.3); box((CW+.012,.05,.006),(0,yb+.36,.086),rb,.002); box((.05,CH+.012,.006),(0,yb+CH/2,.0865),rb,.002) if 0 else None; wx=mat('#8f0f1a',.28,coat=.6); lathe([(0,0),(.115,0),(.122,.010),(.110,.020),(.088,.020),(.084,.014),(0,.014)],wx,64,wob=lambda a,v:.07*sin(a*5)+.05*sin(a*9+1)).location=(0,yb+.36,.088); k=cnt(); trident(wx,None,.15,.20); grp(k,T((0,yb+.295,.105))@Rx(-90)@Matrix.Diagonal((1,.5,1,1)))
    # a brass lamp, pen, seal, mala
    k=cnt(); lathe([(0,0),(.17,.0),(.18,.02),(.06,.05),(.045,.16),(.06,.19),(.10,.21),(.19,.27),(.20,.30),(.185,.30),(.12,.25),(0,.24)],g,48); fl=ball(.030,(-.05,-.10,.36),mat('#ffd98a',.4,emit='#ffb040',es=30),(1,1,2.0),14); grp(k,T((-.90,.60,0))); area(s,(-.92,.50,.62),(0,0,0),.2,.2,16,(1,.64,.30)); s.collection.objects[-1].visible_glossy=False
    k=cnt(); tube([(0,0,0),(0,.42,0)],.020,mat('#10131a',.2,coat=.8)); tube([(0,.42,0),(0,.56,0)],.021,g); tube([(0,0,0),(0,-.10,0)],.016,g,[1,.25]); tube([(.0,.44,.022),(0,.62,.022)],.005,g); grp(k,T((.86,-.30,.021))@Rz(18)); k=cnt(); lathe([(0,0),(.075,0),(.08,.03),(.045,.06),(.035,.10),(.055,.16),(.06,.24),(.03,.29),(0,.30)],mat('#5b3216',.3,coat=.5),40); lathe([(.07,-.004),(.084,-.004),(.084,.03),(.07,.03)],g,40); grp(k,T((1.12,.16,.0)))
    b0=bead(M['bead'],12); n=108; [dup(b0,T((-.98+.21*cos(t)+.05*cos(3*t+1),-.28+.33*sin(t)+.03*sin(2*t),.020))@S(.0165)) for t in [2*pi*i/n for i in range(n)]] if 0 else [dup(b0,T((-.98+.25*cos(t)+.06*cos(3*t+1),-.26+.40*sin(t)+.03*sin(2*t),.020))@S(.0185)) for t in [2*pi*i/62 for i in range(62)]]; dup(b0,T((-.93,-.70,.026))@S(.028)); drop(b0); tube([(-.93,-.73,.02),(-.90,-.80,.012)],.013,M['red'])
    area(s,(-1.7,1.6,2.0),(-30,-32,0),.9,.9,60,(1,.80,.55)); s.collection.objects[-1].visible_glossy=False; area(s,(1.8,-1.2,2.4),(26,34,0),1.4,1.4,46,(.70,.80,1)); area(s,(0,2.6,1.6),(-58,0,0),2.4,1,52,(1,.72,.42))
    cam(s,(0,-1.55,2.05),(37,0,0),1.05); M_={'page':[(x0+.05,yb+CH-.05,.054),(-x0-.05,yb+CH-.05,.054),(-x0-.05,yb+.05,.054),(x0+.05,yb+.05,.054)],'cover':[(x0,yb+CH,.083),(-x0,yb+CH,.083),(-x0,yb,.083),(x0,yb,.083)],'seal':[(0,yb+.36,.11)],'flame':[(-.95,.50,.36)]}
    for i in range(19): t=rad(i*170/18); M_['c%d'%i]=[(x0+CW*cos(t),yb+CH,.07+CW*sin(t)),(x0+CW*cos(t),yb,.07+CW*sin(t))]
    fin('mfile' if openq else 'mdesk',s,M_)
def mfile(W,H,sm): mdesk(W,H,sm,True)
if __name__=='__main__':
    q='quick' in sys.argv
    for n in [a for a in sys.argv[1:] if a!='quick']: globals()[n](*((600,376,12) if q else (1500,940,48))); print('DONE',n,flush=True)
