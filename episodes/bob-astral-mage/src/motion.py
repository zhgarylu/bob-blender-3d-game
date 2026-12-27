# A continuous monotone Hermite path. Repeated keys stop the staff at contact without bouncing.
def key(t,keys):
 k=next((i for i in range(len(keys)-1) if keys[i+1][0]>=t),len(keys)-2)
 a,b=keys[k:k+2];dt=b[0]-a[0];u=max(0,min(1,(t-a[0])/dt))
 def slope(i,j):
  if i<=0 or i>=len(keys)-1:return 0
  l,c,r=keys[i-1:i+2]
  p=(c[j]-l[j])/(c[0]-l[0]);q=(r[j]-c[j])/(r[0]-c[0])
  return 0 if p*q<=0 else 2*p*q/(p+q)
 return [a[j]+(b[j]-a[j])*u*u*(3-2*u)+dt*u*(1-u)*((1-u)*slope(k,j)-u*slope(k+1,j)) for j in range(1,len(a))]
# yaw pitch crouch | staff grip xyz, pitch and bank | free hand xyz and palm roll
rest=(0,0,0,-.692,-.442,1.101,5,-21,.54,-.486,1.086,-79)
spell=[(0,*rest),
(6,19,-4,-.07,-.763,-.38,1.201,0,-17,.631,-.224,1.246,-119),
(12,-24,10,-.032,-.652,-.31,1.003,6,-27,.214,-.887,1.31,10),
(16,-23,8,-.039,-.65,-.35,1.024,9,-24,.23,-.835,1.279,5),
(23,-32,-7,-.081,-.776,-.136,1.27,-18,-33,.559,-.492,1.14,-42),
(29,26,14,-.049,-.355,-.869,1.271,54,-22,.716,-.111,1.034,64),
(34,25,8,-.075,-.411,-.746,1.184,48,-29,.714,-.108,1.1,94),
(43,18,-11,-.133,-.666,-.391,1.282,13,-32,.168,-.567,1.012,-90),
(49,11,-8,-.055,-.488,-.392,1.438,29,-36,.043,-.644,1.24,-68),
(53,14,18,-.117,-.234,-.837,1.188,76,1,.053,-.867,1.142,13),
(56,14,16,-.151,-.265,-.825,1.156,71,1,.05,-.855,1.109,32),
(64,9,5,-.046,-.605,-.677,1.08,37,-17,.315,-.637,1.056,-72),(72,*rest)]
plant=(-.861,-.613,1.016,0,0)
nova=[(0,*rest),
(7,-12,-9,-.024,-.824,-.21,1.46,-11,-19,.361,-.475,1.308,-47),
(12,8,13,-.167,*plant,.345,-.568,.884,44),
(15,9,15,-.189,*plant,.354,-.527,.838,65),
(26,4,7,-.086,*plant,.579,-.602,1.111,-84),
(38,-7,-4,.006,*plant,.728,-.463,1.521,-105),
(46,-8,-9,.025,*plant,.661,-.422,1.723,-98),
(56,-7,-12,.044,*plant,.598,-.494,1.797,-125),
(63,-6,-9,.029,*plant,.566,-.526,1.754,-196),
(70,-23,9,-.051,*plant,.438,-.807,1.224,-243),
(76,-24,17,-.162,*plant,.349,-.79,.846,-267),
(79,-24,18,-.17,*plant,.362,-.771,.794,-268),
(84,-16,14,-.129,*plant,.443,-.739,.895,-257),
(92,-3,4,-.082,*plant,.581,-.567,1.166,-166),
(101,7,-4,.008,-.768,-.412,1.175,-2,-10,.582,-.42,1.159,-101),(108,*rest)]
flash=[(0,*rest),(4,26,14,-.159,-.593,-.611,1.023,12,-27,.23,-.566,.97,32),
(8,77,21,.018,-.526,-.81,1.317,58,-23,.651,.106,1.112,57),
(12,91,19,.082,-.36,-.908,1.341,65,-20,.634,.127,1.194,68),
(15,34,12,-.125,-.672,-.699,1.054,32,-32,.59,-.521,1.036,-1),(22,*rest)]
def calc(name,f,N):
 run=name in ('Run','RunCast');cast=name in ('Triad','RunCast')
 idle=name=='Idle';ult=name=='Nova';blink=name=='Blink'
 u=2*pi*f/(24 if run else N)
 move=key(f,[(0,0),(6,0),(13,1.85),(22,1.85)])[0] if blink else 0
 if idle:
  row=(3*sin(u),-2*sin(u),.022*sin(u),-.692+.018*sin(u),-.442,1.101+.033*sin(u),5+2*sin(u),-21+2*sin(u),.54,-.486,1.086+.067*sin(u),-79+6*sin(u))
 elif name=='Run':
  row=(13*sin(u),10,.0,-.671,-.321-.275*sin(u),1.122-.108*sin(u),-18-9*sin(u),-25,.55,-.283+.42*sin(u),1.07-.221*sin(u),-33)
 else:row=key(f,spell if cast else nova if ult else flash)
 yaw,pitch,dz,sx,sy,sz,ax,ay,lx,ly,lz,palm=row
 if run:
  bounce=-.047+.069*sin(2*u-.86);dz=dz*(.33 if cast else 1)+bounce
  sz=max(sz+bounce,1.039);lz+=bounce;pitch+=4 if cast else 0
 grip=V((sx,sy,sz));A=rot('X',ax)@rot('Y',ay)@rot('Z',22 if not ult else 32)
 hip=V((.051*sin(u) if run else 0,0,.76+dz));R=rot('Z',yaw);C=R@rot('X',pitch)
 hr=rot('Z',-12*sin(u) if run else yaw*.46)
 chest=hip+C@V((0,0,.31));head=chest+C@V((0,0,.34))
 H=rot('Z',yaw*.47)@rot('X',pitch*.66+1.61*sin(u))@rot('Y',3*sin(u))
 res={}; delta=V((0,-move,0))
 def apply(k,pos,rm,scale=1):
  m=rm.to_4x4();m.translation=pos+delta
  if scale!=1:m=m@M.Diagonal(V((1,1,scale,1)))
  res[k]=m
 apply('root',V((0,0,0)),I);apply('hips',hip,hr);apply('chest',chest,C);apply('head',head,H)
 apply('tip',head+H@V((.462,.05,1.278)),H@rot('Y',12*sin(2*u))@rot('X',6*cos(u)+(-24 if run else 0)))
 apply('staff',grip,A)
 spin=360*f/N+(key(f,[(0,0),(12,10),(44,350),(76,1050),(108,1080)])[0] if ult else 0)
 apply('dial',grip+A@V((0,0,.94)),A@rot('Y',spin))
 wind=key(f,[(0,0),(14,5),(55,27),(70,8),(79,33),(108,0)])[0] if ult else 0
 apply('cape',chest+C@V((0,.21,.2)),rot('Z',yaw*.34)@rot('X',9+3*sin(u)+wind+max(0,-dz)*124+(33 if run else 0)+(24*sin(u/2) if blink else 0)))
 apply('skirt',hip,hr@rot('X',3*sin(u)+(9 if run else 0)))
 for s,k in [(1,'l'),(-1,'r')]:
  U='_'+k
  sh=chest+C@V((s*.362,0,.165));hand=V((lx,ly,lz)) if s==1 else grip
  elbow=joint(sh,hand,.368,.352,V((s*.75,.34,-.79)))
  apply('pad'+U,sh,R@rot('Y',-s*max(0,hand.z-sh.z)*52))
  apply('arm'+U,sh,align((s*.065,0,-.345),elbow-sh),(elbow-sh).length/.351)
  apply('forearm'+U,elbow,align((0,0,-1),hand-elbow),(hand-elbow).length/.317)
  apply('hand'+U,hand,A if s<0 else rot('X',palm)@rot('Z',-18))
  thigh=hip+hr@V((s*.154,0,0));foot=V((.234*s,.045*s,.139));F=rot('Z',s*9)
  if run:
   phase=(f/24+(.5 if s<0 else 0))%1
   g=max(0,sin(pi*(phase-.4)/.6)) if phase>.4 else 0
   yy=-.282+phase/.4*.564 if phase<=.4 else .282*cos((phase-.4)/.6*pi)
   foot=V((.212*s,yy,.139+.254*g));F=rot('Z',s*5)@rot('X',g*(27+19*cos((phase-.4)*pi/.6)))
  if blink:
   b=key(f,[(0,0),(5,0),(9,1),(12,1),(15,0),(22,0)])[0]
   foot+=V((0,.284*s*b,(.224+.046*s)*b));F=rot('X',32*b)
  knee=joint(thigh,foot,.327,.34,hr@V((s*.38,-1,0)))
  apply('thigh'+U,thigh,align((.062*s,-.07,-.302),knee-thigh),(knee-thigh).length/.316)
  apply('shin'+U,knee,align((.018*s,.07,-.319),foot-knee),(foot-knee).length/.327)
  apply('foot'+U,foot,F)
 return res
