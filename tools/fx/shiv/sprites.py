"""small pictures for the Shiv shows: python sprites.py [name…] → outs/<name>.png + .json"""
import sys,os,json; sys.path.insert(0,'..'); from rm import *; import numpy as np; from sculpt import G,bez,rot; import defence as DF
lib.OUT='outs'; os.makedirs('outs',exist_ok=True); cnt=lambda: len(bpy.context.scene.collection.objects)
def grp(k,M): DF.group_from(k).matrix_world=M
def s_trishul():
    M=mats(); g=M['gold']; trident(g,None,5.4,1.75); [ (tube([(.034*cos(a),.034*sin(a),z) for a in [2*pi*i/32 for i in range(32)]],.010,g,cyc=True)) for z in(.3,.36,.42,2.4,2.46,2.52)]; rd=M['red']
    for P in([(0,-.05,3.72),(.16,-.16,3.62),(.24,-.18,3.30),(.18,-.14,2.98),(.27,-.12,2.62)],[(0,-.05,3.72),(-.12,-.16,3.56),(-.22,-.16,3.26),(-.15,-.12,2.92),(-.22,-.10,2.70)]):
        B=bez(P,8); n=len(B); surf(lambda u,v:(lambda p:(p[0]+(u-.5)*.13*(1+.25*sin(v*9)),p[1]+.03*sin(u*6+v*11),p[2]))(B[min(n-1,int(v*(n-1)))]),rd,8,n-1)
    tube([(.045*cos(a),.045*sin(a),3.70) for a in [2*pi*i/32 for i in range(32)]],.026,rd,cyc=True); mark('c',(0,0,5.4)); mark('l',(-.345,0,5.4-.03*1.75*0-.028*1.75)); mark('r',(.345,0,5.4-.028*1.75)); mark('k',(0,0,4.32)); damru(M,(0,-.14,3.32),0,64,1.9)
def s_damru(): damru(mats(),(0,0,0),0,90,1); mark('n',(0,-.035,0)); mark('a',(-.115,0,0)); mark('b',(.115,0,0))
def s_bead(): bead(mats()['bead'],22); [tube([(1.01*sin(t)*cos(a+.10*sin(5*t)),1.01*sin(t)*sin(a+.10*sin(5*t)),1.01*cos(t)) for t in np.linspace(.12,pi-.12,20)],.035,mat('#3d160a',.7),res=2) for a in [2*pi*i/5 for i in range(5)]]
def s_ling():
    ice=mat('#d3e9ff',.18,ss=.5,coat=.5,emit='#7fc4ff',es=.05); lathe([(0,.0),(.98,.0),(.94,.10),(.80,.19),(.60,.24),(.50,.30),(.455,.42),(.45,.95),(.43,1.18),(.36,1.38),(.22,1.52),(.08,1.575),(0,1.58)],ice,72,wob=lambda a,v:.022*sin(a*3+v*7)+.015*sin(a*5-v*11)); ah=mat('#fffdf5',.7,emit='#fffdf5',es=.2)
    for k_ in range(3): z=.80+.085*k_; tube([(.457*cos(a),.457*sin(a),z+.0) for a in [-pi/2+(i/20-.5)*1.7 for i in range(21)]],.016,ah)
    ball(.036,(0,-.462,.885),mat('#c01f2c',.5),(1,.35,1.5),16); mg=[mat('#f08a1c',.8,bump=.8,bscale=14),mat('#f6b92c',.8,bump=.8,bscale=14)]; [ball(.056,(.50*cos(a),.50*sin(a),.40+.05*sin(a*3)),mg[i%2],seg=12) for i,a in enumerate([2*pi*i/32 for i in range(32)])]; lf=mat('#3f8f3a',.5); [petal(.24,.15,lf,cup=.1,curl=-.25).__setattr__('matrix_world',T((.05*cos(a),-.10+.05*sin(a),1.555))@Rz(math.degrees(a)-90)@Rx(8)) for a in(-2.2,-1.57,-.9)]
def s_file():
    lt=mat('#6a1826',.42,col2='#54101b',nscale=6,bump=.14,bscale=50,coat=.2); pp=mat('#efe0b8',.8); g=mats()['gold']; W,H=1.05,1.40; box((W,H,.03),(0,0,.0),lt,.01); box((W-.07,H-.07,.05),(.01,0,.035),pp,.004); box((W,H,.025),(0,0,.072),lt,.01); [tube([(-W/2+a,-H/2+a,.086),(W/2-a,-H/2+a,.086),(W/2-a,H/2-a,.086),(-W/2+a,H/2-a,.086)],.006,g,cyc=True,res=2) for a in(.06,.10)]
    k=cnt(); trident(g,None,.66,.70); grp(k,T((0,-.08,.092))@Rx(-90)@Matrix.Diagonal((1,.35,1,1))); [tube([(R_*cos(a),.32+R_*sin(a),.087) for a in [2*pi*i/64 for i in range(64)]],.005,g,cyc=True,res=2) for R_ in(.27,.30)]; box((W+.02,.06,.008),(0,-.36,.088),mat('#b5121f',.35,coat=.3),.002); lathe([(0,0),(.135,0),(.142,.014),(.128,.026),(.10,.026),(.096,.018),(0,.018)],mat('#a0121e',.28,coat=.6),64,wob=lambda a,v:.07*sin(a*5)+.05*sin(a*9+1)).location=(0,-.36,.09)
def s_eye():      # the sign on the forehead: three lines of ash and a flame-shaped mark in a gold frame (no eye is drawn)
    g=mats()['gold']; L=[(.40*(cos(pi*(i/40-.5))**1.2),0,1.0*(i/20-1)) for i in range(41)]; O_=L+[(-x,0,z) for x,_,z in L[::-1][1:-1]]; tube(O_,.050,g,cyc=True); tube([(x*1.36,0,z*1.15) for x,_,z in O_],.018,g,cyc=True)
    ru=mat('#c8141f',.12,coat=1,trans=.25,emit='#ff3a1c',es=.55); ho=mat('#ffd27a',.3,emit='#ffb84a',es=2.4); dr=lambda k,h0,h1: [(k*sin(pi*t)**.9*(1-t)**.35*1.32,h0+(h1-h0)*t) for t in [i/30 for i in range(31)]]; o=lathe(dr(.245,-.60,.70),ru,48); o.scale=(1,.42,1); o=lathe(dr(.115,-.42,.36),ho,32); o.scale=(1,.4,1); o.location=(0,-.085,-.06)
    ah=mat('#f8f5ec',.75,col2='#e4ded0',nscale=9,bump=.5,bscale=30); [tube([(q*(.46+.95*t),.05*t*t,z-.05*t*t) for t in [i/14 for i in range(15)]],.052,ah,[1.05-.45*(i/14)**3 for i in range(15)]) for q in(-1,1) for z in(-.40,0,.40)]
def s_jawan():
    h=.0085; O={}; g=G()      # seen from behind, facing the mountain (+Y); the right hand raised in salute
    for q in(-1,1): g.cone((q*.095,0,.92),(q*.105,.0,.52),.115,.088,.05); g.cone((q*.105,0,.52),(q*.115,-.015,.16),.088,.062,.04)
    O['trouser']=g; g=G(); [g.ell((q*.118,.02,.075),(.062,.135,.07),.02) or g.cone((q*.116,-.015,.26),(q*.118,-.02,.06),.072,.066,.02) for q in(-1,1)]; O['boot']=g
    g=G(); g.ell((0,0,.96),(.20,.145,.16)); g.ell((0,.0,1.18),(.205,.14,.22),.08); g.ell((0,-.005,1.36),(.235,.135,.15),.08); [g.ell((q*.225,0,1.42),(.09,.09,.085),.05) for q in(-1,1)]; g.torus((0,0,1.50),.075,.036,.03); g.cone((-.245,0,1.41),(-.285,-.02,1.12),.078,.064,.04); g.cone((-.285,-.02,1.12),(-.275,.03,.86),.064,.050,.03); g.cone((.245,0,1.42),(.50,.05,1.40),.078,.062,.04); g.cone((.50,.05,1.40),(.225,.12,1.645),.062,.045,.03); g.torus((0,0,1.02),.195,.018,.01,rot(0,0,0)); [g.sub('chain',[(-.2,-.17,z),(0,-.19,z-.01),(.2,-.17,z)],.008,.02) for z in(1.12,1.24)]; O['coat']=g
    g=G(); g.ell((0,.02,1.63),(.085,.10,.115)); g.cone((0,.01,1.48),(0,.01,1.58),.058,.055,.03); [g.ell((q*.088,.02,1.63),(.014,.026,.034),.01) for q in(-1,1)]; g.ell((-.27,.035,.80),(.036,.045,.062),.01); g.box((.165,.135,1.685),(.068,.018,.032),.014,.01,rot(0,-32,0)); O['skin']=g
    g=G(); g.ell((.02,.02,1.735),(.128,.135,.055)); g.torus((0,.02,1.70),.092,.016,.02); g.ell((.085,.02,1.72),(.075,.10,.045),.03); O['beret']=g; g=G(); g.box((0,-.17,1.22),(.135,.075,.19),.05,.02); g.box((0,-.235,1.15),(.10,.035,.09),.03,.02); [g.cone((q*.085,-.14,1.40),(q*.12,.02,1.47),.022,.022,.02) for q in(-1,1)]; O['pack']=g; g=G(); g.torus((0,0,.985),.205,.022,.0,EYE_); O['belt']=g
    C={'trouser':'#4c5636','boot':'#17130f','coat':'#56613d','skin':'#9a6b4a','beret':'#5d1420','pack':'#454d33','belt':'#2b2a22'}
    for k,g in O.items(): v,f=g.mesh(h if k!='skin' else .006); meshnp(v,f,mat(C[k],.78,col2='#3f482d' if k in('coat','trouser','pack') else None,nscale=14,bump=.25,bscale=60))
EYE_=np.eye(3)
def s_bell():      # a temple bell; the tongue is a picture of its own, so that it can swing
    g=mat('#c9913a',.24,metal=1,col2='#a8742a',nscale=4,bump=.05,bscale=26); dk=mat('#8a5a1f',.4,metal=1); P=[(0,1.03),(.13,1.03),(.21,1.0),(.285,.92),(.325,.80),(.345,.62),(.372,.44),(.418,.26),(.486,.11),(.565,.01),(.598,-.02),(.602,-.05),(.58,-.075),(.545,-.06),(.49,.02),(.40,.20),(.34,.5),(.29,.80),(0,.90)]; lathe(P,g,96)
    [tube([(r*cos(a),r*sin(a),z) for a in [2*pi*i/96 for i in range(96)]],w,g,cyc=True) for r,z,w in((.31,.86,.013),(.330,.80,.018),(.366,.49,.012),(.376,.445,.019),(.452,.19,.012),(.475,.145,.018),(.600,-.045,.020))]; [ball(.020,(.505*cos(a),.505*sin(a),.095),g,seg=10) for a in [2*pi*i/40 for i in range(40)]]
    b0=petal(.13,.10,g,cup=.25,curl=.1); [dup(b0,Rz(math.degrees(a))@T((0,-.352,.70))@Rx(-86)) for a in [2*pi*i/20 for i in range(20)]]; drop(b0); o=text('\u0950','../deva.ttf',.27,g,.016,.006,(0,-.352,.615),(rad(86),0,0)); lathe([(0,1.03),(.09,1.03),(.10,1.07),(.055,1.10),(.05,1.16),(.085,1.19),(.05,1.23),(0,1.24)],g,40); tube([(.105*cos(a),0,1.33+.115*sin(a)) for a in [2*pi*i/36 for i in range(36)]],.030,g,cyc=True)
    mark('ring',(0,0,1.40)); mark('in',(0,0,.80)); mark('mouth',(0,0,-.05))
def s_clap(): g=mat('#b98434',.28,metal=1); tube([(0,0,.0),(0,0,-.86)],.020,g); ball(.092,(0,0,-.90),g,(1,1,1.08)); tube([(0,0,-.98),(0,0,-1.08)],.016,g); mark('top',(0,0,0))
def s_kanth():      # the ring of blue crystal that holds what is dark
    bl=mat('#0c3cff',.06,trans=.72,coat=1,emit='#1238e0',es=.12,ior=1.45); g=mats()['gold']; tube([(cos(a),0,sin(a)) for a in [2*pi*i/120 for i in range(120)]],.125,bl,cyc=True,res=12)
    for i in range(12): a=2*pi*(i+.5)/12; k=cnt(); [tube([(.137*cos(b),.137*sin(b),z) for b in [2*pi*j/36 for j in range(36)]],w,g,cyc=True) for z,w in((-.035,.012),(0,.022),(.035,.012))]; ball(.030,(0,-.152,0),mat('#dff0ff',.05,coat=1,emit='#9fd0ff',es=.8),seg=14); grp(k,T((cos(a),0,sin(a)))@Ry(-math.degrees(a)))
SPR={'trishul3':(s_trishul,1100,0,(0,0,-16)),'damru':(s_damru,340,8,(0,0,14)),'bead':(s_bead,72,14,(20,30,10)),'ling':(s_ling,300,12,None),'file':(s_file,320,56,(0,0,14)),'eye':(s_eye,300,0,None),'jawan':(s_jawan,420,3,(0,0,14)),'ghanta':(s_bell,560,-9,None),'clap':(s_clap,330,0,None),'kanth':(s_kanth,420,0,(0,0,0))}
if __name__=='__main__':
    for n in sys.argv[1:] or SPR:
        f,px,el,vw=SPR[n]; reset(); lib.MARK.clear()
        if n=='jawan':
            s=bpy.context.scene; [bpy.data.objects.remove(o) for o in list(s.collection.objects)]; s.world.node_tree.nodes['Background'].inputs[1].default_value=.22; s.world.node_tree.nodes['Background'].inputs[0].default_value=(.4,.55,1,1); area(s,(3,2.4,3.2),(58,0,128),2,2,420,(1,.80,.55)); area(s,(-3,2.2,2.6),(62,0,-126),2,2,260,(.55,.72,1)); area(s,(-1.6,-4,2.4),(66,0,-20),2,2,70,(.7,.8,1))
        f(); shot(n,px,el,vw,samples=40); print('DONE',n,flush=True)
