"""The models for the study, exam and career shows of 1.26.17.23. python3 education.py [name ...] [quick] -> oute/<name>.png + .json, then pack3.py"""
import sys,time,random,json; import lib; from lib import *; import defence as DF; from defence import lay,cyl; import advanced as AD; from advanced import area,cam
from bpy_extras.object_utils import world_to_camera_view
lib.OUT='oute'; os.makedirs('oute',exist_ok=True); PAL=['#7a2430','#1f4a73','#2f5d3a','#8a6a2a','#4a3563','#a8522a','#2b2f3a','#6b7a86','#b9a27a','#7d1f4a']
def boxes(L,ma):      # many plain boxes as one mesh: [(size),(place)]
    V=[];Fc=[]
    for (a,b,c),(x,y,z) in L:
        k=len(V); V+=[(x+i*a/2,y+j*b/2,z+l*c/2) for i in(-1,1) for j in(-1,1) for l in(-1,1)]; Fc+=[tuple(k+q for q in f) for f in((0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3))]
    return mesh(V,Fc,ma,smooth=False)
def book(x,y,z,w,d,h,c,rot=0):      # lying flat
    k=len(bpy.context.scene.collection.objects); m=mat(c,.5,coat=.15); pg=mat('#f1ead8',.8); box((w,d,.012),(0,0,h-.006),m,.003); box((w,d,.012),(0,0,.006),m,.003); box((.02,d,h),(-w/2+.01,0,h/2),m,.006); box((w-.04,d-.03,h-.024),(.005,0,h/2),pg,.002); box((.004,d*.5,h*.35),(-w/2-.001,0,h/2),mat('#e0b85a',.3,metal=1),0); DF.group_from(k).matrix_world=T((x,y,z))@Rz(rot)
def lamp(x,y,z,s=1,on=1):
    k=len(bpy.context.scene.collection.objects); b=mat('#c79a3e',.25,metal=1); g=mat('#0f6a45',.15,coat=1,emit='#138a55',es=.5*on); cyl(.14,.03,b,T((0,0,0))); tube([(0,0,.03),(0,0,.42)],.016,b); surf(lambda u,v:(.26*cos(pi*u)*1.0,(.13*sin(pi*u)-.02)*(1),.42+.1*sin(pi*u)) if 0 else ((v-.5)*.5,.13*cos(pi*u),.38+.12*sin(pi*u)),g,20,10,thick=.008); box((.46,.05,.02),(0,0,.41),mat('#fff3cf',.5,emit='#ffe0a0',es=9*on),.005); e=DF.group_from(k); e.matrix_world=T((x,y,z))@S(s); return e
# ------------------------------------------------------------------ small pictures
def s_books():
    for i,(w,c,r) in enumerate(((1.5,'#7a2430',4),(1.35,'#1f4a73',-6),(1.42,'#2f5d3a',3),(1.2,'#8a6a2a',-9),(1.05,'#4a3563',8))): book(.02*i,0,i*.235,w,1.0,.23,c,r)
    k=len(bpy.context.scene.collection.objects); bk=mat('#1d2230',.6); box((.95,.95,.03),(0,0,.32),bk,.005); lay([(0,.02),(.33,.02),(.36,.3),(0,.3)],bk,Matrix(),40); tube([(0,0,.34),(.3,-.35,.345),(.44,-.44,.2),(.44,-.45,.02)],.012,mat('#e5b53a',.5)); lay([(0,0),(.05,.02),(.035,.16),(0,.18)],mat('#e5b53a',.5),T((.44,-.45,-.14)),16); DF.group_from(k).matrix_world=T((0,0,1.18))@Rz(18)@Rx(-3)
def s_lamp(): lamp(0,0,0,3)
def s_brief():
    l=mat('#5a3016',.42,col2='#4a2610',nscale=5,bump=.1,bscale=60); g=mat('#d7ab4a',.25,metal=1); box((1.9,.5,1.25),(0,0,0),l,.1); box((1.92,.53,.05),(0,0,.22),mat('#3b1d0c',.5),.01); [box((.2,.06,.17),(x,-.27,.2),g,.02) for x in(-.6,.6)]; tube([(-.35,0,.62),(-.33,0,.85),(-.2,0,.93),(.2,0,.93),(.33,0,.85),(.35,0,.62)],.05,l); box((.36,.03,.12),(0,-.26,-.2),g,.01)
def s_idcard():
    w=mat('#f5f7fa',.4,coat=.3); b=mat('#1f5fb0',.4); box((1.1,.05,1.6),(0,0,0),w,.04); box((1.1,.055,.36),(0,-.001,.62),b,.02); box((.5,.056,.58),(0,-.003,.08),mat('#cfe0f2',.5),.02); ball(.12,(0,-.05,.2),mat('#8b6a52',.6),(1,.4,1.1)); ball(.21,(0,-.05,-.08),mat('#33475f',.6),(1,.3,.75)); [box((a,.057,.05),(0,-.004,z),mat(c,.5),.005) for a,z,c in((.72,-.35,'#26364a'),(.5,-.47,'#7f8fa3'),(.8,-.63,'#26364a'))]; box((.26,.07,.05),(0,0,.86),mat('#aab2bb',.3,metal=1),.01); [tube([(s*.06,0,.88),(s*.3,0,1.5),(s*.44,.05,2.1)],.045,b) for s in(-1,1)]
def s_glass():
    w=mat('#7a4a22',.35,coat=.4); gl=mat('#eaf4fb',.03,coat=1,alpha=.24,spec=1); sd=mat('#e8bf6a',.8); [cyl(.62,.1,w,T((0,0,z)),48,.02) for z in(-1.05,.95)]; [tube([(.5*cos(a),.5*sin(a),-.95),(.5*cos(a),.5*sin(a),.95)],.045,w) for a in(.5,2.6,4.7)]; P=[(.06,0)]+[(.06+.36*sin(pi*min(1,v*1.02)/1.35)**1.2,v*.92) for v in [i/14 for i in range(1,15)]]; lay(P,gl,Matrix(),48); lay([(r,-z) for r,z in P],gl,Matrix(),48); lay([(0,-.9),(.36,-.9),(.3,-.72),(.12,-.5),(0,-.42)],sd,Matrix(),40); lay([(0,.02),(.05,.05),(.28,.45),(.27,.47),(0,.4)],sd,Matrix(),40); tube([(0,0,.03),(0,0,-.45)],.012,sd)
def s_globe():
    b=mat('#b88934',.25,metal=1); w=mat('#5b3216',.4,coat=.4); o=ball(.8,(0,0,.3),mat('#2f7fb8',.35,col2='#3f9e5c',nscale=1.7,mix=.5,coat=.5)); tube([(.92*sin(a),0,.3+.92*cos(a)) for a in [pi*(.1+.86*i/20) for i in range(21)]],.035,b); cyl(.42,.1,w,T((0,0,-1.0)),48); tube([(0,0,-.9),(0,0,-.62)],.06,b); [ball(.05,(0,0,.3+q*.86),b) for q in(-1,1)]
def s_pens():
    m=mat('#2b4a7a',.35,coat=.3); lay([(0,0),(.36,0),(.38,.9),(.34,.9),(.33,.05),(0,.05)],m,Matrix(),48)
    for i,(c,a,b) in enumerate((('#f2b41f',.14,.1),('#d8402f',-.16,.06),('#2f9e5a',.02,-.16),('#3a78d6',-.08,.16),('#f28a1f',.18,-.08))): p,q=Vector((a*.6,b*.6,.06)),Vector((a*2.1,b*2.1,1.55+.1*(i%3))); d=(q-p).normalized(); tube([p,q],.05,mat(c,.4),res=3); tube([q,q+d*.16],.05,mat('#e7c79a',.7),[1,.1],res=3); tube([q+d*.12,q+d*.17],.016,mat('#222222',.5),[1,.2])
def s_pencil(): d=.055; tube([(-1.5,0,0),(1.2,0,0)],d,mat('#f2b41f',.4),res=3); tube([(1.2,0,0),(1.45,0,0)],d,mat('#e7c79a',.7),[1,.22],res=4); tube([(1.42,0,0),(1.5,0,0)],.015,mat('#1c1c1c',.5),[1,.15]); tube([(-1.62,0,0),(-1.5,0,0)],d*1.04,mat('#c3c8cc',.25,metal=1)); tube([(-1.78,0,0),(-1.62,0,0)],d,mat('#e5848c',.7)); mark('tip',(1.51,0,0))
SPR={'books':(s_books,300,14,(0,0,24)),'lamp':(s_lamp,300,8,(0,0,14)),'brief':(s_brief,260,10,(0,0,24)),'idcard':(s_idcard,300,4,(0,0,-14)),'glass':(s_glass,280,6,None),'globe':(s_globe,280,6,(0,0,20)),'pens':(s_pens,260,14,None),'pencil':(s_pencil,330,0,None)}
# ------------------------------------------------------------------ places
def finish(n,s,M):
    c=s.camera; bpy.context.view_layer.update(); json.dump({k:[[round(v,4) for v in (lambda p:(p.x,1-p.y))(world_to_camera_view(s,c,Vector(q)))] for q in P] for k,P in M.items()},open(f'oute/{n}.json','w')); s.render.filepath=os.path.abspath(f'oute/{n}.png'); s.render.image_settings.color_mode='RGB'; bpy.ops.render.render(write_still=True)
def desk(W,H,sm):
    s=AD.base(W,H,sm,(.1,.14,.3,1),.22); wd=mat('#6b3f1f',.32,col2='#5a3318',nscale=2.2,coat=.35,bump=.05,bscale=12); wl=mat('#27344f',.7); fr=mat('#d9dce2',.4); pg=mat('#fbf7ea',.75)
    box((4.6,2.2,.09),(0,.55,-.045),wd,.02); box((7,.1,3.6),(0,2.2,1.2),wl,0); box((2.7,.03,1.7),(.5,2.13,1.35),mat('#0d1530',.3,emit='#1a2c5e',es=.8),0); [box((2.86,.08,.07),(.5,2.1,z),fr,.01) for z in(.5,1.35,2.2)]; [box((.07,.08,1.76),(x,2.1,1.35),fr,.01) for x in(-.9,.5,1.9)]
    R=random.Random(4); [box((R.uniform(.01,.02),.01,R.uniform(.012,.02)),(R.uniform(-.8,1.8),2.105,R.uniform(.56,1.0)),mat('#ffd98a',.5,emit='#ffcf70',es=5),0) for _ in range(70)]
    for q in(-1,1): surf(lambda u,v,q=q:(q*(.005+.62*u),.02+.86*(v-.5),.012+.035*sin(pi*min(1,u*1.05))**.8*(1-u*.4)),pg,18,4); box((.64,.9,.012),(q*.325,.02,.004),mat('#22406e',.5),.004)
    for i,(w,c,r) in enumerate(((.62,'#7a2430',8),(.58,'#1f4a73',-4),(.6,'#2f5d3a',5),(.5,'#8a6a2a',-8))): book(1.45,.75,i*.085,w,.44,.084,c,r)
    lamp(-1.06,1.0,0,1.5); k=len(s.collection.objects); lay([(0,0),(.1,0),(.115,.2),(.1,.2),(.09,.02),(0,.02)],mat('#d24b3a',.3,coat=.5),Matrix(),40); lay([(0,0),(.097,0)],mat('#3a1f10',.2),T((0,0,.17)),32); tube([(.11,0,.16),(.17,0,.14),(.17,0,.07),(.105,0,.05)],.014,mat('#d24b3a',.3,coat=.5)); DF.group_from(k).matrix_world=T((1.0,.2,0)); k=len(s.collection.objects); s_pens(); DF.group_from(k).matrix_world=T((-.45,1.35,0))@S(.3)
    area(s,(-.95,.85,.58),(0,30,0),.6,.3,24,(1,.8,.5)); area(s,(-.3,.3,1.5),(0,12,0),.8,.8,14,(1,.88,.68)); area(s,(0,-1.2,2.4),(35,0,0),2,1,16,(.6,.72,1)); area(s,(.5,2.0,1.4),(-90,0,0),2.4,1.4,10,(.45,.6,1))
    cam(s,(0,-1.75,1.22),(68,0,0),.86); g=lambda q,u,v:(q*(.005+.62*u),.02+.86*(v-.5),.05); finish('desk',s,{'L':[g(-1,.95,.96),g(-1,.06,.96),g(-1,.06,.04),g(-1,.95,.04)],'R':[g(1,.06,.96),g(1,.95,.96),g(1,.95,.04),g(1,.06,.04)],'lamp':[(-1.06,1.0,.62)],'win':[(-.86,2.1,2.16),(1.86,2.1,2.16),(1.86,2.1,.54),(-.86,2.1,.54)],'mug':[(1.0,.2,.2)]})
def library(W,H,sm):
    s=AD.base(W,H,sm,(.35,.28,.2,1),.22); wd=mat('#5c351a',.35,col2='#4b2a13',nscale=1.2,coat=.3); dk=mat('#3a2010',.4); fl=mat('#8f6a45',.2,col2='#7a5838',nscale=.8,coat=.4); gold=mat('#c79a3e',.28,metal=1); cream=mat('#e9dcc2',.7); R=random.Random(7); N=9; BK={c:[] for c in PAL}; SH=[]
    box((11,N*3+8,.2),(0,N*1.5,-.1),fl,0); box((1.7,N*3+4,.02),(0,N*1.5,.01),mat('#7a1f2b',.9,col2='#6a1823',nscale=6),0)
    for q in(-1,1):
        for i in range(N):
            y=1.5+i*3; SH+=[((.7,.16,7.2),(q*4.6,y-1.5,3.6))]; [SH.append(((.62,2.84,.05),(q*4.66,y,.25+j*.47))) for j in range(15) if j!=7]
            for j in range(14):
                if j==6: continue
                a=-1.36
                while a<1.3:
                    w=R.uniform(.05,.12); h=R.uniform(.28,.4); 
                    if R.random()<.94: BK[R.choice(PAL)].append(((.3,w*.94,h),(q*4.5,y+a+w/2,.275+j*.47+h/2)))
                    a+=w
        SH.append(((.05,N*3+.4,7.2),(q*4.98,N*1.5,3.6))); box((1.0,N*3+.4,.12),(q*4.25,N*1.5,3.42),wd,.01); tube([(q*3.8,0,4.3),(q*3.8,N*3,4.3)],.035,gold); [tube([(q*3.8,y*.5,3.48),(q*3.8,y*.5,4.3)],.014,gold) for y in range(0,N*6+1)]; box((.8,N*3+.4,.3),(q*4.6,N*1.5,7.3),wd,.03)
    boxes(SH,wd); [boxes(L,mat(c,.55,coat=.1)) for c,L in BK.items() if L]
    m_=60; V=[];Fc=[]
    for a in range(m_+1): t=pi*a/m_; V+=[(5*cos(t),-1,7.4+2.6*sin(t)),(5*cos(t),N*3+1,7.4+2.6*sin(t))]
    mesh(V,[(2*a,2*a+1,2*a+3,2*a+2) for a in range(m_)],cream); [tube([(4.96*cos(pi*a/24),y,7.4+2.56*sin(pi*a/24)) for a in range(25)],.09,wd) for y in [1.5*2*i for i in range(N+1)]]
    box((11,.3,8),(0,N*3+1,4),cream,0); P=[(1.5*cos(pi*(1-i/24)),5.6+1.5*sin(pi*i/24)) for i in range(25)]; DF.plate(P+[(1.5,1.6),(-1.5,1.6)],.05,mat('#fff2cf',.4,emit='#ffe2a6',es=3.4),T((0,N*3+.8,0))@Rx(90)); [box((.06,.1,5.5),(x,N*3+.72,4.35),dk,0) for x in(-1.5,-.75,0,.75,1.5)]; [box((3,.1,.06),(0,N*3+.72,z),dk,0) for z in(1.6,2.8,4.0,5.2,6.2)]
    for q in(-1,1):
        for i in range(4): y=4.5+i*5.2; box((1.25,3.4,.08),(q*2.05,y,.95),wd,.02); [box((.09,.09,.92),(q*2.05+a,y+b,.46),dk,.01) for a in(-.5,.5) for b in(-1.55,1.55)]; [lamp(q*2.05,y+b,.99,.95) for b in(-.9,.9)]; [book(q*2.05+R.uniform(-.3,.3),y+b,.99,.3,.4,.06,R.choice(PAL),R.uniform(-30,30)) for b in(-.2,.3)]
    area(s,(0,N*3-.2,4.6),(-90,0,0),3,5.5,900,(1,.82,.52)); [area(s,(0,3+i*6,9.2),(0,0,0),3,2,120,(1,.86,.66)) for i in range(5)]
    cam(s,(0,-3.2,2.1),(90,0,0),.72,(.42-.5)*-H/W*1.0); finish('library',s,{'win':[(-1.5,N*3+.7,7.1),(1.5,N*3+.7,7.1),(1.5,N*3+.7,1.6),(-1.5,N*3+.7,1.6)],'floor':[(-.8,2,0),(.8,2,0),(.8,N*3,0),(-.8,N*3,0)]})
def chair(x,y,r,sc=1):
    k=len(bpy.context.scene.collection.objects); l=mat('#1f242c',.42,coat=.2); m=mat('#b9bfc6',.25,metal=1); box((.56,.12,.95),(0,.26,1.12),l,.06); box((.58,.56,.13),(0,0,.52),l,.05); [tube([(q*.32,.22,.75),(q*.33,-.18,.78),(q*.33,-.2,.52)],.03,m) for q in(-1,1)]; tube([(0,0,.46),(0,0,.12)],.04,m); [tube([(0,0,.12),(.3*cos(a),.3*sin(a),.05)],.025,m) for a in [2*pi*i/5 for i in range(5)]]; DF.group_from(k).matrix_world=T((x,y,0))@Rz(r)@S(sc)
def skyline(s,y,R,n,x0,x1,zb,ztop,day=1):
    A=[mat('#8fa6bf',.6),mat('#7690ad',.6),mat('#a9bccf',.6)]; [boxes([((R.uniform(.5,1.5),.6,(h:=R.uniform(.25,1)*ztop)),(R.uniform(x0,x1),y+R.uniform(0,6),zb+h/2)) for _ in range(n//3)],a) for a in A]
def room(s,xw,yw,z,sky,wall,fl): box((2*xw,yw+8,.2),(0,yw/2-3,-.1),fl,0); [box((.2,yw+8,z),(q*xw,yw/2-3,z/2),wall,0) for q in(-1,1)]; box((2*xw,yw+8,.1),(0,yw/2-3,z+.05),mat('#f2f0ea',.8),0); box((60,.1,40),(0,yw+30,8),mat('#ffffff',.5,emit=sky,es=.85),0)
def board(W,H,sm):
    s=AD.base(W,H,sm,(.8,.88,1,1),.45); R=random.Random(3); wd=mat('#7a4c28',.25,col2='#693f20',nscale=1.4,coat=.5); room(s,5,6.2,3.3,'#8fbdec',mat('#d9d3c6',.7),mat('#6c7683',.6,col2='#626c79',nscale=4)); skyline(s,16,R,36,-16,16,-3,8); fr=mat('#3a414b',.4,metal=.5); [box((.08,.12,3.3),(x,6.2,1.65),fr,.01) for x in(-5,-2.5,0,2.5,5)]; [box((10,.12,.08),(0,6.2,z),fr,.01) for z in(.04,.95,3.26)]
    box((4.6,1.7,.09),(0,1.9,.94),wd,.03); [box((.5,1.1,.9),(q*1.5,1.9,.45),mat('#4a2c16',.4),.03) for q in(-1,1)]; [chair(x,3.35,0,1.12) for x in(-1.2,0,1.2)]
    k=mat('#1c2430',.4); g=mat('#cfa64a',.25,metal=1); gl=mat('#e4f1f8',.03,coat=1,alpha=.3,spec=1); M={}
    for i,x in enumerate((-1.2,0,1.2)): o=box((.62,.05,.17),(x,1.42,1.08),g,.008); o.rotation_euler=(rad(-14),0,0); o=box((.58,.052,.14),(x,1.415,1.08),k,.004); o.rotation_euler=(rad(-14),0,0); M['p%d'%i]=[(x-.28,1.375,1.145),(x+.28,1.375,1.145),(x+.28,1.405,1.015),(x-.28,1.405,1.015)]; lay([(0,0),(.05,0),(.058,.17),(.053,.17),(.046,.01),(0,.01)],gl,T((x+.48,2.05,.985)),24); box((.32,.42,.006),(x-.02,2.1,.99),mat('#fbfbf8',.7),0); tube([(x+.1,2.0,1.0),(x+.2,2.2,1.0)],.009,mat('#1f5fb0',.3))
    box((.44,.6,.012),(0,1.36-.12,.99),mat('#7a2430',.5),.004); box((.36,.48,.006),(0,1.24,.999),mat('#ffffff',.6),0); lay([(0,0),(.16,0),(.2,.42),(0,.42)],mat('#e8e4da',.5),T((-4.3,5.3,0)),32); [surf(lambda u,v,a=a:(-4.3+(.1+.9*v)*cos(a)*.75,5.3+(.1+.9*v)*sin(a)*.6,.42+1.5*v-1.0*v*v+(u-.5)*0+.06*(1-v)*(u-.5)) if 0 else (-4.3+.75*v*cos(a)-(u-.5)*.17*sin(pi*min(1,v+.05))*sin(a),5.3+.6*v*sin(a)+(u-.5)*.17*sin(pi*min(1,v+.05))*cos(a),.42+1.6*v-1.0*v*v),mat('#2f7a42',.5),4,12) for a in [2*pi*i/13+.2 for i in range(13)]]
    [area(s,(x,2.4,3.2),(0,0,0),1.2,1.2,55,(1,.96,.9)) for x in(-2.4,0,2.4)]; area(s,(0,6.0,2),(-90,0,0),9,2.6,130,(.85,.92,1)); cam(s,(0,-1.1,1.55),(86,0,0),.78); M['mid']=[(0,3.3,2.5)]; finish('board',s,M)
def office(W,H,sm):
    s=AD.base(W,H,sm,(1,.86,.7,1),.4); R=random.Random(8); room(s,5,5.4,3.4,'#ff9f55',mat('#e4ddd0',.7),mat('#8a6a4a',.3,col2='#7c5d3f',nscale=1.5,coat=.3)); skyline(s,14,R,42,-16,16,-3,8.5); fr=mat('#3a414b',.4,metal=.5); [box((.08,.12,3.4),(x,5.4,1.7),fr,.01) for x in(-5,-2.5,0,2.5,5)]; [box((10,.12,.08),(0,5.4,z),fr,.01) for z in(.04,3.36)]
    wd=mat('#5f3819',.25,col2='#50300f',nscale=1.4,coat=.5); box((3.3,1.3,.08),(0,1.6,.98),wd,.025); box((3.0,.06,.85),(0,1.05,.5),mat('#6d4220',.3,coat=.4),.01); [box((.5,1.15,.92),(q*1.3,1.6,.46),wd,.02) for q in(-1,1)]; chair(0,2.65,0,1.3)
    g=mat('#cfa64a',.25,metal=1); k=mat('#1c2430',.35,coat=.4); o=box((1.24,.07,.26),(0,1.12,1.16),g,.012); o.rotation_euler=(rad(-14),0,0); o=box((1.18,.072,.21),(0,1.113,1.16),k,.006); o.rotation_euler=(rad(-14),0,0); box((1.28,.16,.03),(0,1.15,1.03),wd,.008)
    sv=mat('#c6ccd3',.3,metal=.8); box((.72,.5,.02),(-.98,1.62,1.03),sv,.008); o=box((.72,.02,.46),(-.98,1.93,1.27),sv,.008); o.rotation_euler=(rad(-14),0,0); o=box((.66,.012,.4),(-.98,1.912,1.27),mat('#9fd0ff',.3,emit='#6fb4f4',es=.5),.002); o.rotation_euler=(rad(-14),0,0)
    k0=len(s.collection.objects); tube([(0,0,0),(0,0,.62)],.012,g); lay([(0,0),(.07,0),(.07,.02),(0,.03)],g,Matrix(),24)
    for i,c in enumerate(('#ff671f','#f7f7f4','#0a7a3e')): surf(lambda u,v,i=i:(.01+.4*u,.03*sin(u*7),.6-.085*(i+v)),mat(c,.6),16,3)
    nv=mat('#0a2a8c',.5); fy=lambda x:.03*sin((x-.01)/.4*7)-.007; tube([(.21+.036*cos(a),fy(.21+.036*cos(a)),.4725+.036*sin(a)) for a in [2*pi*i/36 for i in range(36)]],.0032,nv,cyc=True); [tube([(.21,fy(.21),.4725),(.21+.034*cos(a),fy(.21+.034*cos(a)),.4725+.034*sin(a))],.0011,nv) for a in [2*pi*i/24 for i in range(24)]]
    DF.group_from(k0).matrix_world=T((1.0,1.5,1.02)); k0=len(s.collection.objects); lay([(0,0),(.1,0),(.13,.2),(.11,.2),(0,.18)],mat('#f4f1e8',.4),Matrix(),32); fl=[mat(c,.6) for c in('#e8553a','#f4b52c','#f7f2ea')]; [(tube([(0,0,.18),(.1*cos(a),.1*sin(a),.36+.05*(i%3)),(.17*cos(a),.17*sin(a),.46+.08*(i%3))],.007,mat('#3d8a45',.6)),ball(.06,(.17*cos(a),.17*sin(a),.48+.08*(i%3)),fl[i%3],(1,1,.8),14)) for i,a in enumerate([2*pi*i/11 for i in range(11)])]; DF.group_from(k0).matrix_world=T((1.42,1.72,1.02))
    [book(.55,1.95,1.02+i*.06,.36,.26,.058,c,r) for i,(c,r) in enumerate((('#7a2430',5),('#1f4a73',-6)))]; box((.42,.56,.008),(.42,1.42,1.03),mat('#fffdf6',.7),0)
    [area(s,(x,1.8,3.3),(0,0,0),1.2,1.2,45,(1,.95,.86)) for x in(-2,2)]; area(s,(0,5.2,2.2),(-90,0,0),9,2.8,210,(1,.8,.55)); cam(s,(0,-1.5,1.62),(86.5,0,0),.86); finish('office',s,{'plate':[(-.57,1.055,1.262),(.57,1.055,1.262),(.57,1.105,1.06),(-.57,1.105,1.06)],'sun':[(1.9,5.4,1.9)],'letter':[(.21,1.7,1.036),(.63,1.7,1.036),(.63,1.14,1.036),(.21,1.14,1.036)]})
def stairs(W,H,sm):
    s=AD.base(W,H,sm,(.5,.5,.7,1),.3); mb=mat('#e6e2da',.22,col2='#d3cdc2',nscale=1.3,coat=.4); rd=mat('#a3182a',.85,col2='#8f1424',nscale=8); g=mat('#cfa64a',.25,metal=1); N=16; sd=.62; sh=.24; y0=2.2; M={}
    box((16,9,.2),(0,-1.5,-.1),mat('#b9b3a8',.15,col2='#a7a196',nscale=.8,coat=.5),0); box((2.4,7,.02),(0,-1.2,.01),rd,0)
    for i in range(N): w=9-.18*i; box((w,sd+.02,sh*(i+1)),(0,y0+sd*(i+.5),sh*(i+1)/2),mb,.012); box((2.4,sd+.03,.02),(0,y0+sd*(i+.5),sh*(i+1)+.008),rd,0); box((2.4,.02,sh),(0,y0+sd*i-.012,sh*(i+.5)),rd,0); tube([(-1.24,y0+sd*i+.03,sh*(i+1)+.03),(1.24,y0+sd*i+.03,sh*(i+1)+.03)],.016,g)
    yt=y0+sd*N; zt=sh*N; box((16,5,.24),(0,yt+2.5,zt-.12),mb,0); box((2.4,5,.02),(0,yt+2.5,zt+.01),rd,0)
    for q in(-1,1):
        P=lambda i,h:(q*(1.75),y0+sd*(i+.5),sh*(i+1)+h); tube([P(0,.95),P(N-1,.95)],.05,g); [tube([P(i,0),P(i,.95)],.022,g) for i in range(N)]
        for y,zb in((1.6,0),(yt+1,zt)): lay([(0,0),(.5,0),(.5,.2),(.38,.3),(.36,5.6),(.5,5.8),(.5,6.1),(0,6.1)],mb,T((q*4.3,y,zb)),40)
    P=[(1.5*cos(pi*(1-i/24)),2.7+1.5*sin(pi*i/24)) for i in range(25)]; box((60,.3,40),(0,yt+4.6,zt+4),mat('#4a4478',.7),0); [box((.3,40,40),(q*13,8,8),mat('#5a5488',.7),0) for q in(-1,1)]; [lay([(0,0),(.5,0),(.5,.2),(.38,.3),(.36,5.6),(.5,5.8),(.5,6.1),(0,6.1)],mb,T((q*8.4,yt+2,zt-.2)),40) for q in(-1,1)]; DF.plate(P+[(1.5,0),(-1.5,0)],.05,mat('#fff6df',.4,emit='#ffe9b8',es=5),T((0,yt+4.4,zt))@Rx(90)); tube([(1.62*cos(pi*i/24),yt+4.35,zt+2.7+1.62*sin(pi*i/24)) for i in range(25)],.1,g); [tube([(q*1.62,yt+4.35,zt),(q*1.62,yt+4.35,zt+2.7)],.1,g) for q in(-1,1)]
    area(s,(0,yt+4,zt+2),(-90,0,0),3,4,900,(1,.88,.62)); area(s,(0,0,8),(20,0,0),6,4,420,(.85,.88,1)); [area(s,(q*5,5,8),(0,q*-30,0),3,3,220,(1,.85,.65)) for q in(-1,1)]
    cam(s,(0,-4.6,1.9),(97,0,0),.8); M['steps']=[(0,y0+sd*(i+.5),sh*(i+1)+.03) for i in range(N)]; M['door']=[(-1.5,yt+4.3,zt+4.2),(1.5,yt+4.3,zt+4.2),(1.5,yt+4.3,zt),(-1.5,yt+4.3,zt)]; finish('stairs',s,M)
if __name__=='__main__':
    q='quick' in sys.argv; A=[a for a in sys.argv[1:] if a!='quick'] or list(SPR)+['desk','library','board','office','stairs']
    for n in A:
        t=time.time(); random.seed(2)
        try:
            if n in SPR: f,px,el,v=SPR[n]; reset(); lib.MARK.clear(); f(); shot(n,px,el,v,samples=16 if q else 48)
            else: globals()[n](*((600,376,12) if q else (1500,940,44)))
            print('DONE',n,round(time.time()-t),flush=True)
        except Exception as e: import traceback; print('ERR',n,traceback.format_exc()[-500:],flush=True)
