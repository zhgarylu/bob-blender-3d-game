# A continuous monotone Hermite path. Repeated keys pause at full draw at contact without bouncing.
def key(t,keys):
 k=next((i for i in range(len(keys)-1) if keys[i+1][0]>=t),len(keys)-2)
 a,b=keys[k:k+2];dt=b[0]-a[0];u=max(0,min(1,(t-a[0])/dt))
 def slope(i,j):
  if i<=0 or i>=len(keys)-1:return 0
  l,c,r=keys[i-1:i+2]
  p=(c[j]-l[j])/(c[0]-l[0]);q=(r[j]-c[j])/(r[0]-c[0])
  return 0 if p*q<=0 else 2*p*q/(p+q)
 return [a[j]+(b[j]-a[j])*u*u*(3-2*u)+dt*u*(1-u)*((1-u)*slope(k,j)-u*slope(k+1,j)) for j in range(1,len(a))]
# chest yaw, pitch, hip, grip plane xyz, pitch-down, heading, cant, draw
rest=(-19,1,0,.322,-.603,1.032,9,24,39,.252)
a1=(-62,6,-.102,-.117,-1.021,1.052,-1,21,18,.645)
a2=(-68,2,-.021,-.089,-1.032,1.25,2,22,-8,.692)
full=(-74,3,-.043,-.123,-1.083,1.266,2.4,21,1,.748)
eagle=(-74,5,0,-.147,-1.098,1.107,15,20,1,.722)
# F9, F23, F44, F37 last contact. One frame of forward string travel.
tri=[(0,*rest),(3,-24,8,-.113,.217,-.667,1.014,14,25,51,.308),
 (7,-56,5,-.106,.014,-.951,1.057,0,16,33,.596),(9,*a1),(10,*a1),
 (13,-57,4,-.069,.075,-.905,1.118,-6,22,16,.203),
 (17,-34,7,-.093,.176,-.706,1.083,8,26,-22,.229),
 (21,-61,4,-.029,-.054,-.989,1.233,2,15,-19,.628),(23,*a2),(24,*a2),
 (27,-59,1,-.014,.019,-.954,1.314,-5,16,-26,.205),
 (32,-29,9,-.144,.131,-.682,1.083,20,24,28,.216),
 (36,-58,4,-.079,-.051,-.914,1.224,7,17,15,.518),
 (40,*full),(44,*full),(45,*full),
 (49,-67,-1,-.024,-.076,-.983,1.324,-6,11,-5,.203),
 (54,-40,4,-.082,.144,-.734,1.148,11,19,26,.203),(60,*rest)]
vault=[(0,*rest),(4,-12,8,-.09,.393,-.486,.924,21,18,59,.235),
 (9,13,21,-.219,.483,-.387,.939,7,9,33,.204),
 (12,8,16,-.207,.534,-.406,.968,10,10,34,.216),
 (15,-11,-4,-.021,.402,-.554,1.154,-13,27,33,.218),
 (20,-25,-11,0,.224,-.591,1.378,-16,29,26,.238),
 (25,-41,-9,0,.175,-.739,1.414,-12,26,26,.283),
 (29,-62,-3,0,.015,-.938,1.292,7,19,11,.501),
 (33,*eagle),(37,*eagle),(38,*eagle),
 (41,-70,0,0,-.038,-1.001,1.225,7,13,4,.203),
 (45,-64,-4,0,.08,-.936,1.232,4,16,0,.203),
 (51,-47,1,0,.319,-.83,1.116,12,28,41,.203),
 (54,-34,7,0,.412,-.741,1.018,18,33,55,.203),
 (58,-18,25,-.217,.592,-.657,.708,24,6,58,.203),
 (61,-17,21,-.187,.604,-.636,.759,25,4,57,.203),
 (68,-29,7,-.061,.381,-.782,1.026,-2,26,34,.228),
 (75,-24,-2,.009,.258,-.679,1.16,3,20,20,.311),(84,*rest)]
glide=[(0,*rest),(4,-35,15,-.19,.17,-.689,.825,16,23,62,.234),
 (9,-42,19,-.164,.095,-.754,.945,7,12,52,.294),
 (13,-53,9,-.137,.042,-.874,1.019,0,-4,27,.465),
 (16,-48,7,-.089,.071,-.897,1.129,0,-2,19,.47),(20,*rest)]
def bowState(name,f):
 run=name=='Run';u=2*pi*f/(24 if run else 96)
 if name=='Idle':
  row=(-19+2*sin(u),1.4*cos(u),.022*sin(u),.322,-.603,1.032+.03*sin(u),9+2*sin(u),24,39+2*sin(u),.252)
 elif run:
  row=(-17+10*sin(u),10,-.057+.062*sin(2*u-.86),.523,-.415-.198*sin(u),.924+.053*cos(2*u),25,-12,25+6*sin(u),.203)
 else:row=key(f,tri if name=='Barrage' else vault if name=='Falcon' else glide)
 yaw,pitch,dz,x,y,z,angle,heading,cant,draw=row
 leap=name=='Falcon';side=name=='Slip'
 lift=0;slide=V()
 if leap:
  t=max(0,min(1,(f-15)/39))
  lift=1.57*4*t*(1-t)
  slide.y=t*1.417
 if side:slide.x=key(f,[(0,0),(4,0),(9,.738),(14,1.485),(20,1.485)])[0]
 R=rot('Z',heading)@rot('X',angle)@rot('Y',cant)
 # Keep the upper cable outside the hood as the arrow approaches the cheek.
 if name!='Run':
  depth=max(0,min(1,(draw-.28)/.355))
  x-=.068*depth
  y-=.019*depth
  if name=='Falcon' and 15<f<33:y-=.179*sin(pi*(f-15)/18)
  if name=='Slip':y-=.052*sin(pi*f/20)
 # Open the bow during changes of aim to clear the oversized hood.
 if name=='Barrage':
  y-=key(f,[(0,0),(3,.142),(6,.152),(9,.118),(10,.118),(14,.184),(17,.128),(21,.09),(23,.034),(24,.034),(28,.084),(33,.223),(37,.152),(40,.027),(45,.027),(53,.119),(60,0)])[0]
 if name=='Falcon':
  y-=key(f,[(0,0),(9,.351),(15,.172),(20,.181),(23,.146),(28,.06),(33,.02),(38,.02),(49,.028),(58,.153),(65,.11),(72,.045),(84,0)])[0]
 if name=='Slip': y-=.128*sin(pi*f/20)
 if name=='Run':y-=.161
 if name=='Falcon':
  extra=key(f,[(0,0),(4,5),(9,43),(14,42),(18,41),(21,31),(25,15),(28,0),(54,0),(58,25),(64,22),(70,0),(84,0)])[0]
  R=rot('X',-extra*.22+key(f,[(0,0),(6,5),(9,11),(14,11),(18,20),(22,14),(28,0),(84,0)])[0])@R@rot('Z',extra)
 if name=='Barrage':y-=.086*max(0,1-((f-7)/4)**2)**2
 if name=='Run':R=R@rot('Z',57)
 if name=='Barrage' and f<14:
  # Lift the bow shelf and roll the forearm outward during the low shot.
  clear=key(f,[(0,0),(3,.49),(6.5,1),(9,.5),(10,.5),(14,0)])[0]
  z+=.121*clear
  R=R@rot('Z',16*clear)@rot('Y',-14*clear)
 center=V((x,y,z+lift))+slide
 return yaw,pitch,dz,slide,lift,R,center,draw
def calc(name,f,N):
 yaw,pitch,dz,move,lift,A,ctr,span=bowState(name,f)
 air=name=='Falcon';run=name=='Run';side=name=='Slip';triad=name=='Barrage'
 u=2*pi*f/(24 if run else N)
 shots=[10,24,45] if triad else [38] if air else []
 draw=span
 for event in shots:
  j=f-event
  if -1<=j<5:draw=key(j,[(-1,bowState(name,event-1)[-1]),(0,.203),(1,.169),(2,.222),(3,.194),(4,.207),(5,.203)])[0]
 # Fixed cable length determines how far the recurves fold for each draw.
 def flex(a,s):
  return V((0,0,.21*s))+rot('X',-s*a)@V((0,.234,s*.734))
 lo=-2;hi=36
 for _ in range(22):
  test=(lo+hi)/2
  length=sum((flex(test,s)-V((0,draw,.12))).length for s in [-1,1])
  if length>1.889:lo=test
  else:hi=test
 bend=(lo+hi)/2
 res={}
 def apply(k,pos,r,scale=1,uniform=False):
  m=r.to_4x4();m.translation=pos
  if scale!=1:m=m@M.Diagonal(V((scale if uniform else 1,scale if uniform else 1,scale,1)))
  res[k]=m
 hip=move+V((.039*sin(u) if run else 0,0,.76+dz+lift))
 hr=rot('Z',(-13*sin(u) if run else yaw*.53))
 R=rot('Z',yaw);C=rot('X',pitch)@R
 chest=hip+C@V((0,0,.31))
 head=chest+C@V((0,0,.34))
 H=rot('Z',12+7*sin(u) if not side else 17-21*move.x/1.485)@rot('X',pitch*.55+lift*5+sin(2*u)*1.5)@rot('Y',2.4*sin(u))
 apply('root',move,I);apply('hips',hip,hr);apply('chest',chest,C);apply('head',head,H)
 apply('tuft',head+H@V((.04,.16,.717)),H@rot('X',-5*sin(u*2)-(18 if run else 5)))
 wind=key(f,[(0,0),(10,13),(21,32),(39,-19),(52,52),(61,9),(84,0)])[0] if air else 0
 apply('cape',chest+C@V((0,.226,.24)),rot('Z',yaw*.72)@rot('X',9+5*sin(u)+wind+(29 if run or side else 0)))
 apply('scarf',chest+C@V((.19,.134,.248)),R@rot('X',8+13*sin(2*u)+wind))
 apply('quiver',chest+C@V((0,.31,.074)),C)
 apply('bow',ctr,A)
 nock=ctr+A@V((0,draw,.12));apply('nock',nock,A)
 for s,v in [(1,'top'),(-1,'bottom')]:
  apply('limb_'+v,ctr+A@V((0,0,.21*s)),A@rot('X',-s*bend))
  d=flex(bend,s)-V((0,draw,.12))
  apply('string_'+v,nock,A@rot('X',math.degrees(math.atan2(-d.y,d.z))),d.length)
 # Three separate arrows. A fired arrow carries its own world transform.
 for j in range(3):
  armed=(j<len(shots) or (j==0 and not run));shoot=shots[j] if j<len(shots) else N+1
  spawn=0 if j==0 else (shots[j-1]+6 if j-1<len(shots) else N+1)
  ap=nock;ar=A;sc=1
  if not armed or f<spawn:sc=.00001
  elif j==0 and shots and f>N-6:
   sc=min(1,(f-N+6)/4)
  elif f>shoot:
   *_,ar,g,_draw=bowState(name,shoot)
   age=f-shoot
   path=(.245*min(age,10)+.427*max(0,age-10)) if air else .435*age
   ap=g+ar@V((0,.203-path,.12))
   sc=max(.00001,min(1,((18 if air else 9)-age)*2))
  elif j>0:sc=min(1,(f-spawn+1)/2)
  apply('arrow'+str(j),ap,ar,sc,True)
 pull=nock
 if run:pull=hip+V((-.507,-.235+.431*sin(u),.239-.171*sin(u)))
 for q in shots:
  j=f-q
  if -1<=j<(34 if air else 8):
   _,_,_,sm,sl,rm,cp,dr=bowState(name,q-1)
   pin=cp+rm@V((0,dr,.12))+move-sm+V((0,0,lift-sl))
   if air:
    a,b,c,k=key(j,[(-1,0,0,0,0),(0,-.019,.039,.009,0),(4,-.128,.322,.037,0),(9,-.211,.439,-.021,0),(16,-.298,.436,-.307,.1),(22,-.35,.286,-.559,.25),(33,0,0,0,1)])
   else:a,b,c,k=key(j,[(-1,0,0,0,0),(0,-.02,.04,.01,0),(3,-.131,.251,.02,0),(5,-.112,.127,-.098,.25),(7,0,0,0,1)])
   pull=(pin+V((a,b,c))).lerp(nock,k)
 # Arms solve independently. The leading elbow stays slightly below the arrow shelf.
 for s,k in [(1,'_l'),(-1,'_r')]:
  sh=chest+C@V((s*.362,0,.165))
  hand=ctr+A@V((.059,0,0)) if s>0 else pull
  elbow=joint(sh,hand,.384,.373,A@V((1.36,.24,-.32)) if s>0 else V((-.91,.82,-.38+.67*max(0,min(1,(span-.28)/.32)))))
  apply('pad'+k,sh,C@rot('Y',-s*16))
  apply('arm'+k,sh,align((s*.065,0,-.345),elbow-sh),(elbow-sh).length/.351)
  apply('forearm'+k,elbow,align((0,0,-1),hand-elbow),(hand-elbow).length/.317)
  apply('hand'+k,hand,A if s>0 else rot('Y',-68)@rot('X',-18))
  thigh=hip+hr@V((s*.154,0,0))
  foot=move+V((s*.241,-s*.153,.139));F=rot('Z',s*11-18)
  if run:
   phase=(f/24+(.5 if s<0 else 0))%1
   g=max(0,sin(pi*(phase-.4)/.6)) if phase>.4 else 0
   yy=-.307+phase/.4*.614 if phase<=.4 else .307*cos((phase-.4)/.6*pi)
   foot=V((s*.206,yy,.139+.263*g));F=rot('Z',s*6)@rot('X',g*(27+19*cos((phase-.4)*pi/.6)))
  if triad and s>0:
   shift,h=key(f,[(0,0,0),(12,0,0),(16,.47,.127),(20,1,0),(50,1,0),(55,.42,.093),(60,0,0)])
   foot+=V((shift*.144,-shift*.158,h));F=rot('Z',-7+shift*11)
  if side:
   dist=move.x
   t=max(0,min(1,(f-(4 if s>0 else 7))/8))
   foot.x+=.56*sin(t*pi)*s;foot.z+=.092*sin(t*pi)
  if air:
   if s>0:
    dx,dy,dz2,tilt=key(f,[(0,0,0,0,0),(15,0,0,0,0),(23,.033,-.256,.266,-14),(35,.108,-.307,.304,-17),(45,.063,-.241,.193,-6),(54,0,0,0,0),(84,0,0,0,0)])
   else:
    dx,dy,dz2,tilt=key(f,[(0,0,0,0,0),(15,0,0,0,0),(22,-.031,.273,.263,46),(36,-.106,.374,.159,29),(45,-.064,.398,.18,34),(54,.001,.126,.155,28),(60,0,0,0,0),(84,0,0,0,0)])
   foot+=V((dx,dy,lift+dz2));F=F@rot('X',tilt)
  knee=joint(thigh,foot,.326,.344,hr@V((s*.32,-1,0)))
  apply('thigh'+k,thigh,align((.062*s,-.07,-.302),knee-thigh),(knee-thigh).length/.316)
  apply('shin'+k,knee,align((.018*s,.07,-.319),foot-knee),(foot-knee).length/.327)
  apply('foot'+k,foot,F)
 return res
