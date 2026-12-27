"""Custom Bob geometry, Z up, -Y forward. Armor pieces stay rigid on the anatomical rig."""
from math import *
from pathlib import Path
import json
root=Path(__file__).resolve().parents[1]/'work'
bones={'root':((0,0,0),None),'hips':((0,0,.76),'root'),'chest':((0,0,1.07),'hips'),'head':((0,0,1.41),'chest'),'knot':((0,.337,1.347),'chest')}
for u in ['l','r']:
 t=1 if u=='l' else -1
 bones['ring_'+u]=((0,0,0),'root')
 bones['fingers_'+u]=((t*.427,-.065,.573),'hand_'+u)
 bones['charm_'+u]=((t*.484,-.171,1.686),'head')
 bones['tail_'+u]=((t*.088,.331,1.338),'chest')
 bones['tip_'+u]=((t*.265,.801,1.082),'tail_'+u)
for s,u in [(1,'l'),(-1,'r')]:
 for name,pos,parent in [('thigh',(.154*s,0,.76),'hips'),('shin',(.216*s,-.07,.458),'thigh'),('foot',(.234*s,0,.139),'shin'),('arm',(.362*s,0,1.235),'chest'),('forearm',(.427*s,0,.89),'arm'),('hand',(.427*s,0,.573),'forearm'),('pad',(.362*s,0,1.235),'chest')]:
  bones[name+'_'+u]=(pos,parent+('_'+u if parent not in ['hips','chest'] else ''))
pal={'ink':'100f20','black':'181629','plum':'35233e','iron':'2b2b43','edge':'766886','steel':'aac4d9','silver':'e4f3fd','snow':'fff1d7','crimson':'98162a','red':'dc2233','wine':'630d29','leather':'442434','gold':'e29946','light':'ffdf8e','bronze':'994c2d','ice':'80dbff','eye':'ffcc57','ruby':'ff283b','star':'ffe6ba'}
def fmt(x):
 if isinstance(x,str):return '"'+x+'"'
 if isinstance(x,(int,float)):return ('%.5f'%x).rstrip('0').rstrip('.') or '0'
 return ('(' if isinstance(x,tuple) else '[')+','.join(fmt(i) for i in x)+(')' if isinstance(x,tuple) else ']')
# Explicit names without Bob automatic bilateral duplication
bn=lambda k:'b'+k.replace('_','X')
for k in ("fingers_l","fingers_r"):bones[k]=bones.pop(k)
sk=[(bn(k),v,(v[0],v[1],v[2]+.08),bn(p) if p else 0) for k,(v,p) in bones.items()]
lines=['# SHIYUE / ECLIPSE','render(frames=1, fps=30)','rig = skeleton('+fmt(sk)+')','p = pose(rig)']
parts={}; b='head'
def add(color,expr,tag=''):
 n='p%03d'%len(parts)+'_'+(tag or color)
 parts[n]=[b,color]
 rgb=tuple((int(pal[color][i:i+2],16)/255)**2.2 for i in (0,2,4))
 lines.append(f'{n} = {expr} | bind(p,"{bn(b)}") | mat("{color}",color={fmt(rgb)},metallic=0.55,roughness=0.32)')
def mv(p):return ' | move'+fmt(p)
def ball(c,p,sz,n=16):
 if isinstance(sz,(int,float)):sz=(sz,)*3
 add(c,'sphere(1,segs=%d,rings=%d) | scale'%(n,n//2)+fmt(sz)+mv(p))
def rod(c,pts,r,n=10):add(c,'tube('+fmt(pts)+','+fmt(r)+',segs='+str(n)+')')
def box(c,p,d,bev=0,rot=(0,0,0)):
 add(c,'box'+fmt(d)+(f' | bevel(all,{bev},segs=2)' if bev else '')+' | rot'+fmt(rot)+mv(p))
def loft(c,rings):add(c,'loft('+fmt(rings)+')')
def shell(c,levels,x=0,y=0,n=16,ex=.8):
 def f(t):return copysign(abs(t)**ex,t)
 loft(c,[[((q[3] if len(q)>3 else x)+q[1]*f(sin(i*2*pi/n)),(q[4] if len(q)>4 else y)-q[2]*f(cos(i*2*pi/n)),q[0]) for i in range(n)] for q in levels])
def plate(c,poly,y,t=.025,sl=0):
 pts=[(x,z) for x,z in poly]
 add(c,'extrude2d('+fmt(pts)+','+fmt(-t/2)+','+fmt(t/2)+') | rot(90,0,0)'+mv((0,y,0)))
def diamond(c,x,y,z,w,h,t=.022):plate(c,[(x-w,z),(x,z-h),(x+w,z),(x,z+h)],y,t)
def jewel(x,y,z,k=1):
 for color,dy,w,h in [('bronze',0,.086,.119),('light',-.013,.076,.105),('ink',-.026,.057,.083),('ice',-.039,.044,.067),('eye',-.051,.024,.044)]:diamond(color,x,y+dy*k,z,w*k,h*k,.018*k)
def riv(x,y,z,size=.018):ball('gold',(x,y,z),(size,size*.69,size),10)
def star(c,x,y,z,r,t=.014,ratio=1):
 plate(c,[(x+r*k*sin(i*pi/4)*ratio,z+r*k*cos(i*pi/4)) for i in range(8) for k in [1 if not i%2 else .34]],y,t)
def line(c,p,q,r=.012):rod(c,[p,q],r,8)
def arc(c,fn,r=.01,end=360,n=32,start=0):
 pts=[fn(radians(start+(end-start)*i/n)) for i in range(n+1)]
 rod(c,pts,r,7)
def trim(c,z,w,d,r=.015,x=0,y=0):
 arc(c,lambda a:(x+w*sin(a),y-d*cos(a),z),r,359.95,28)
def xy(a,r,z,d=.91):return (sin(a)*r,-cos(a)*r*d,z)
def plume(p,v,width,col,edge,depth=.045):
 x,y,z=p;dx,dy,dz=v
 n=hypot(dx,dz)
 def q(t,k=0,h=0):return(x+t*dx-k*width*dz/n,y+t*dy+h,z+dz*t+k*width*dx/n)
 loft(col,[[q(t,-w),q(t,0,-depth*w),q(t,w),q(t,0,depth*w*.65)] for t,w in [(0,.22),(.34,1),(.62,.81),(.84,.35),(.995,.018)]])
 rod(edge,[q(t,0,-depth*w-.003) for t,w in [(0,.22),(.34,1),(.62,.81),(.917,.18)]],[.011,.012,.007,.002],6)
# Kitsune cowl and curved enamel half mask
shell('ink',[(1.37,.23,.21),(1.46,.397,.363),(1.67,.488,.451),(1.91,.494,.45),(2.07,.42,.38),(2.17,.24,.24),(2.20,.056,.055)],n=32)
ball('plum',(0,.105,1.857),(.528,.454,.415),28)
for s,u in [(1,'l'),(-1,'r')]:
 b='head'
 def mirror(poly):return [(s*x,z) for x,z in poly]
 for i,(c,y,k) in enumerate([('iron',.03,1.07),('gold',-.075,1.01),('snow',-.11,.96),('crimson',-.145,.68),('wine',-.166,.5)]):
  plate(c,mirror([(.374+(x-.374)*k,2.23+(z-2.23)*k) for x,z in [(.18,2.12),(.55,2.566),(.531,2.241),(.472,2.018),(.303,2.04)]]),y,.19 if not i else .043)
 for j in range(3):
  plume((s*(.31+j*.058),.005+j*.093,2.07),(s*(.3-j*.04),.06,.02-.18*j),.109,'iron' if j==0 else 'plum','edge')
  plume((s*.39,.03+j*.115,1.90),(s*(.197-.025*j),.15,-.41-.035*j),.13,'black','crimson')
 # cheek panels, each station follows curvature of face
 def skin(c,rows,off=0):
  loft(c,[[(s*x,y+off,z) for y,z in [(y1,lo),(y1-.012,hi),(y1+.056,hi),(y1+.06,lo)]] for x,y1,lo,hi in rows])
 skin('gold',[(.001,-.505,1.69,2.119),(.129,-.494,1.787,2.088),(.31,-.432,1.848,2.156),(.449,-.332,1.928,2.249),(.535,-.255,2.176,2.293)])
 skin('snow',[(.001,-.524,1.712,2.113),(.129,-.513,1.8,2.076),(.31,-.45,1.866,2.144),(.449,-.35,1.948,2.238),(.534,-.27,2.201,2.292)])
 skin('red',[(.065,-.54,1.848,1.85),(.198,-.518,1.897,1.953),(.337,-.455,1.962,2.03),(.507,-.321,2.20,2.203)])
 skin('wine',[(.149,-.532,1.981,1.984),(.26,-.488,2.006,2.036),(.355,-.438,2.095,2.098)])
 skin('silver',[(.206,-.457,1.519,1.542),(.326,-.399,1.574,1.732),(.446,-.313,1.65,1.916),(.501,-.21,1.763,1.99)])
 skin('red',[(.245,-.458,1.58,1.584),(.35,-.41,1.63,1.67),(.469,-.303,1.82,1.83)])
 skin('eye',[(.07,-.487,1.748,1.755),(.126,-.489,1.696,1.773),(.223,-.46,1.726,1.801),(.347,-.4,1.828,1.838)])
 diamond('star',s*.151,-.51,1.746,.019,.048)
 for j in range(3):line('edge',(s*(.036+j*.052),-.465+.009*j,1.562+j*.017),(s*(.051+j*.056),-.424+.014*j,1.50+j*.013),.009)
 arc('gold',lambda a:(s*(.477+.066*cos(a)),-.193,1.748+.081*sin(a)),.015,359.9,24)
 b='charm_'+u
 ball('gold',(s*.484,-.171,1.68),.038)
 diamond('ruby',s*.49,-.187,1.606,.035,.051)
 rod('red',[(s*.49,-.18,1.56),(s*.504,-.178,1.47),(s*.525,-.156,1.397)],[.021,.045,.061])
 trim('light',1.53,.038,.038,.008,s*.498,-.18)
b='head'
diamond('bronze',0,-.539,2.022,.104,.19)
diamond('gold',0,-.55,2.022,.091,.177)
diamond('wine',0,-.565,2.022,.073,.151)
arc('light',lambda a:(.052*cos(a),-.587,2.03+.055*sin(a)),.012,388,25,151)
star('star',0,-.59,2.051,.039,ratio=.62)
diamond('ruby',0,-.555,1.818,.025,.06)
b='chest'
shell('iron',[(.848,.213,.175),(1.02,.277,.199),(1.21,.343,.236),(1.324,.28,.19)])
for s in [-1,1]:
 for j in range(3):
  line(['gold','black','crimson'][j],(s*.289,-.144,1.3-j*.032),(-s*.125,-.223,1-j*.027),[.037,.042,.022][j])
for j in range(3):
 z=1.298+j*.056
 ball(['wine','crimson','red'][j],(0,0,z),(.425-j*.021,.353,.123))
 rod('gold' if j==0 else 'red',[(x,-.36+.16*(x/.355)**2,z-.071+.103*(x/.355)**2+.2*j*x) for x in [-.34,-.24,-.13,0,.13,.24,.34]],.012 if j==0 else .037)
jewel(.21,-.321,1.285,.64)
b='knot';ball('crimson',(0,.337,1.347),(.191,.117,.117))
for s,u in [(1,'l'),(-1,'r')]:
 for i in range(2):
  b=('tail_' if not i else 'tip_')+u
  def path(t,d=0,h=0):
   return (s*(.088+.356*t+.293*t*t+d*(.08+.099*t)),.331+.94*t+h,1.338-.51*t+.143*sin(2*pi*t)+d*.044)
  ts=[i*.5+j*.1 for j in range(6)]
  loft('crimson' if s==1 else 'wine',[[path(t,d,h) for d,h in [(-1,0),(0,-.038),(1,0),(0,.037)]] for t in ts])
  for d in [-.87,.87]:rod('gold',[path(t,d,-.014) for t in ts],.009)
  rod('red',[path(t,0,-.037) for t in ts],.017)
 for d in [-1,1]:plume(path(.97,.55*d),(s*.20,.225,.161*d+.089),.075,'red','gold')
b='hips'
shell('black',[(.602,.216,.178),(.747,.299,.216),(.983,.258,.19)])
for j,c in enumerate(['gold','wine','red','crimson','light']):trim(c,.853+j*.032,.297,.22,.027 if j in (1,2,3) else .012)
jewel(0,-.24,.914,.88)
for s,u in [(1,'l'),(-1,'r')]:
 for j in range(3):
  x=s*(.234+.042*j);z=.788-.088*j
  shell('iron' if j!=1 else 'plum',[(z-.105,.122,.204),(z+.077,.089,.172)],x)
  trim('gold' if j==2 else 'edge',z-.079,.122,.201,.012,x)
  riv(x,-.208,z-.021)
 b='thigh_'+u
 rod('plum',[(s*.154,0,.757),(s*.216,-.07,.451)],[.14,.12])
 b='shin_'+u
 shell('iron',[(.159,.096,.089,s*.234,0),(.33,.115,.121,s*.222,-.042),(.457,.116,.107,s*.216,-.07)])
 for j in range(3):trim(['bronze','crimson','gold'][j],.224+j*.078,.115,.119,.015,s*.223,-.025*j-.019)
 diamond('edge',s*.216,-.181,.42,.105,.135,.062);diamond('gold',s*.216,-.217,.428,.068,.095)
 diamond('wine',s*.216,-.233,.436,.048,.074)
 b='foot_'+u
 shell('ink',[(.002,.129,.19),(.052,.139,.203),(.12,.131,.195),(.197,.098,.104,s*.234,0)],s*.234,-.058,ex=.65)
 trim('bronze',.061,.14,.206,.012,s*.234,-.058)
 box('plum',(s*.234,-.19,.122),(.239,.145,.094),.034)
 diamond('red',s*.234,-.267,.11,.082,.042)
 b='arm_'+u
 rod('black',[(s*.362,0,1.235),(s*.427,0,.884)],[.121,.093])
 b='pad_'+u
 for j in range(3):
  x=s*(.362+.026*j);z=1.212-.079*j
  shell(['iron','wine','black'][j],[(z-.05,.159,.17),(z+.028,.141,.151),(z+.109,.063,.079)],x)
  trim(['gold','red','gold'][j],z-.043,.156,.173,.012,x)
  for d in [-1,1]:riv(x+d*.071,-.151,z-.012,.014)
 b='forearm_'+u
 x=s*.427
 shell('leather',[(.579,.084,.079),(.815,.122,.114),(.921,.084,.082)],x)
 for j in range(4):trim(['light','red','wine','gold'][j],.643+j*.065,.102+.007*j,.097+.007*j,.016,x)
 diamond('iron',x,-.115,.757,.092,.164,.051)
 diamond('gold',x,-.148,.757,.061,.112)
 diamond('crimson',x,-.165,.757,.048,.083)
 b='hand_'+u
 ball('black',(x,.023,.573),(.088,.079,.103));ball('leather',(x-s*.066,-.034,.61),(.048,.045,.054))
 b='fingers_'+u
 for j in range(4):box('plum' if j else 'bronze',(x,-.064,.513+.039*j),(.125,.05,.037),.012)
 b='hips'
# Revolving blades. The central wrapped bar passes through the palm.
for s,u in [(1,'l'),(-1,'r')]:
 b='ring_'+u
 col='ruby' if s>0 else 'ice';en='crimson' if s>0 else 'edge'
 line('bronze',(0,0,-.286),(0,0,.286),.031)
 for j in range(11):
  z=-.168+.032*j
  line('light' if j%5==0 else 'leather',(0,0,z),(0,0,z+.029),.037)
 for d in [-1,1]:
  diamond('gold',0,0,d*.251,.065,.088,.069)
  diamond(col,0,-.04,d*.25,.033,.052)
 def pol(a,r,y=0):return (r*sin(a)*s,y,r*cos(a))
 for r,y,w,c in [(.264,0,.019,'gold'),(.285,0,.027,'iron'),(.298,-.025,.008,col),(.298,.025,.008,col)]:
  arc(c,lambda a:pol(a,r,y),w,359.97,52)
 for j in range(4):
  a=j*pi/2
  def blade(c,levels):
   loft(c,[[pol(a+t,r,y) for r,y in [(lo,-w),(hi,0),(lo,w),(lo-.005,0)]] for t,lo,hi,w in levels])
  blade('silver',[(0,.288,.30,.012),(.31,.293,.36,.031),(.71,.304,.39,.032),(1.10,.317,.399,.027),(1.51,.341,.41,.014),(1.83,.415,.421,.003)])
  blade(en,[(.02,.277,.31,.022),(.4,.283,.347,.043),(.88,.291,.36,.041),(1.25,.311,.373,.033),(1.59,.373,.38,.009)])
  for d in [-1,1]:
   rod('light',[pol(a+t,r,d*w) for t,r,w in [(.03,.285,.026),(.4,.303,.037),(.88,.319,.032),(1.25,.329,.026),(1.52,.363,.017)]],[.006,.01,.008,.005,.002])
   ball('gold',pol(a+.35,.291,d*.043),.034,10)
   ball(col,pol(a+.35,.291,d*.066),.021,10)
(root/'eclipse.pipe').write_text('\n'.join(lines)+'\n')
(root/'parts.json').write_text(json.dumps(dict(bones=bones,parts=parts,pal=pal)))
print(len(parts))
