# V2: inlaid frost feathers echo the profile of the double axe.
def crest(x,y,z,k=1):
 for s in [-1,1]:
  for j in range(3):
   base=z-(j*.035)*k
   p=[(x+s*a*k,base+dz*k) for a,dz in [(.036,.009),(.129-j*.014,.046),(.17-j*.02,.095),(.16-j*.02,.013),(.11-j*.014,-.008),(.034,-.017)]]
   plate(['gold','edge','light'][j],p,y-j*.004,.022*k)
 jewel(x,y-.025*k,z-.022*k,.86*k)
def radial(c,rr,seq,w=.006):
 rod(c,[(rr*sin(radians(a)),-rr*.983*cos(radians(a)),z) for a,z in seq],w,6)
b='head'
for s in (-1,1):
 for j in range(3):
  radial('light' if j==0 else 'gold',.459,[(a*s,z-j*.023) for a,z in [(12,2.021),(21,2.001),(32,2.027),(44,2.027),(51,2.04)]],.007 if j==0 else .005)
 radial('gold',.451,[(s*a,z) for a,z in [(8,2.066),(20,2.064),(42,2.058),(66,2.01)]],.011)
 for j in [12,23,34,45]:
  radial('edge',.463,[(s*(j-3),1.529+j*.001),(s*(j-3),1.642+j*.0015)],.006)
  a=s*radians(j);ball('gold',(.459*sin(a),-.454*cos(a),1.503+j*.001),.010,8)
 for c,shift in [('gold',0),('edge',.034),('gold',.068)]:
  radial(c,.458,[(s*a,z-shift) for a,z in [(54,1.674),(66,1.619),(74,1.64),(81,1.617)]],.008)
 # diamond cut side guards, temple pivots
 for d,c in [(.45,'bronze'),(.465,'gold'),(.477,'iron'),(.484,'blue')]:
  k=1-(d-.45)*8
  add(c,'extrude2d('+fmt([(y*k,1.676+z*k) for y,z in [(-.125,.092),(-.067,.153),(.089,.128),(.125,.037),(.081,-.123),(-.002,-.213),(-.104,-.115)]])+',-.016,.016) | rot(90,0,90)'+mv((s*d,0,0)))
 for z in [1.58,1.62]:
  rod('light',[(s*.5,-.053,z+.038),(s*.5,0,z),(s*.5,.051,z+.033)],.008,6)
 for d,c,r in [(.51,'gold',.086),(.526,'ink',.063),(.534,'ice',.041),(.543,'eye',.022)]:rod(c,[(s*(d-.021),0,1.735),(s*d,0,1.735)],r,8)
 # extra embossed horn ferrules
 for t in [0,.023]:
  rod('bronze' if not t else 'light',[(s*(.544+t),-.005,1.96+t*.78),(s*(.558+t),-.006,1.971+t*.78)],[.111-t*.25,.109-t*.25],12)
 # rear nape lames
 for j in range(3):
  radial('gold' if j==2 else 'edge',.454,[(s*a,1.54+j*.062+(a-110)*.0005) for a in range(110,181,10)],.01)
b='chest'
# inset collar rosette and chainmail
for i in range(11):
 x=(i-5)*.035
 add('gold','torus(.024,.005,segs=10) | rot(75,'+str(16*(i%2))+','+str(25*(-1)**i)+')'+mv((x,-.30+.09*abs(x),.99+abs(x)*.29)))
for s in [-1,1]:
 for i in range(4):
  x=s*(.135+.045*i);rod('iron',[(x,-.294,1.16+i*.022),(x+s*.019,-.294,1.208+i*.014)],.007,5)
 for j in range(2):
  x=s*(.171+j*.044);riv(x,-.3,1.184+j*.018,.012)
crest(0,.234,1.156,1.46)
b='hips'
for x in [-.231,-.173,.173,.231]:
 box('gold',(x,-.191,.84),(.024,.045,.099),.005)
for s,k in [(-1,'r'),(1,'l')]:
 b='pad_'+k;x=s*.535
 # wrap wings on the dome with three offset quills in each direction
 for side in [-1,1]:
  for j in range(3):
   def shoulder(t,z,r):return (x+side*r*sin(t),-r*cos(t),z)
   arc=[shoulder(.184,1.321+j*.021,.27-j*.014),shoulder(.47,1.304+j*.028,.27-j*.017),shoulder(.79,1.323+j*.032,.26-j*.021),shoulder(1.04,1.375+j*.024,.216-j*.025)]
   rod(['gold','light','gold'][j],arc,[.012,.014,.011,.002],6)
 for j in range(2):
  zz=1.066+j*.102; xx=s*(.565-j*.016);r=.237+j*.026
  for step in range(-2,3):
   an=step*pi/6
   ball('light',(xx+r*sin(an),-(r-.008)*cos(an),zz+.032),.013,8)
  rod('bronze',[(xx+r*sin(i*pi/12),-r*cos(i*pi/12),zz+.012) for i in range(-6,7)],.009,6)
 # outer shield crests
 for c,d,k1 in [('gold',.0,1),('iron',.014,.84),('blue',.022,.68),('ice',.029,.34)]:
  add(c,'extrude2d('+fmt([(yy*k1,1.199+dz*k1) for yy,dz in [(0,.135),(.119,.037),(.083,-.062),(0,-.152),(-.083,-.062),(-.119,.037)]])+',-.012,.012) | rot(90,0,90)'+mv((s*(.821+d),0,0)))
 b='forearm_'+k;x=s*.53
 for i in range(3):
  z=.66+i*.041
  plate('light' if i==0 else 'gold',[(x+dx,z+dz) for dx,dz in [(-.092,.037),(0,0),(.092,.037),(.079,.05),(0,.021),(-.079,.05)]],-.133-.009*i,.017)
 diamond('ice',x,-.157,.771,.021,.033,.011)
 b='hand_'+k
 for j in range(4):riv(x+s*.045,-.141,.573+(j-1.5)*.052,.010)
 b='thigh_'+k
 # chased double chevron on every fauld
 for j in range(3):
  xx=s*(.307-.02*j);zz=.549+j*.082
  rod('gold' if j==2 else 'edge',[(xx+dx,-.205,zz+dz) for dx,dz in [(-.069,.066),(0,.033),(.069,.066)]],.007,6)
  diamond('ice' if j==2 else 'gold',xx,-.21,zz+.069,.014,.024,.011)
 b='shin_'+k
 crest(s*.275,-.29,.451,.70)
 for i in [-1,1]:rod('gold',[(s*.293+i*.084,-.15,.23),(s*.293+i*.067,-.182,.307),(s*.275+i*.084,-.198,.40)],.01,7)
 b='foot_'+k;x=s*.305
 for dx in [-.128,.128]:
  for j in range(3):ball('gold',(x+dx,-.273+j*.064,.172+j*.027),.014,8)
 for dx in [-.127,.127]:riv(x+dx,-.302,.11,.014)
 plate('gold',[(x+dx,.11+z) for dx,z in [(-.11,.043),(0,.009),(.11,.043),(.089,.055),(0,.036),(-.089,.055)]],-.316,.018)
b='axe'
for s in [-1,1]:
 for y in [-1,1]:
  for a in [-1,1]:
   rod('light',[(s*x,y*.06,1.128+a*z) for x,z in [(.134,.112),(.218,.135),(.292,.203),(.32,.145)]],.006,6)
   for i in range(4):
    x=.424-i*.016
    rod('edge',[(s*x,y*.036,1.128+a*(.029+i*.046)),(s*(x+.043),y*.036,1.128+a*(.017+i*.046))],.006,5)
  for z in [.965,1.293]:ball('light',(s*.054,y*.104,z),.013,8)
for j in range(9):
 z=-.56+.109*j
 rod('bronze',[(.061*cos(i*pi/6),.061*sin(i*pi/6),z+.108*i/12) for i in range(13)],.005,5)
for j in range(3):rod('light',[(0,0,.724+j*.032),(0,0,.738+j*.032)],.089+j*.009,10)
