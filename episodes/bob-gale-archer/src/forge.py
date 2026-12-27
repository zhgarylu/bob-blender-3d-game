"""Custom Bob geometry, Z up, -Y forward. Armor pieces stay rigid on the anatomical rig."""
from math import *
from pathlib import Path
import json
root=Path(__file__).resolve().parents[1]/'work'
bones={'root':((0,0,0),None),'hips':((0,0,.76),'root'),'chest':((0,0,1.07),'hips'),'head':((0,0,1.41),'chest'),'cape':((0,.226,1.31),'chest'),'quiver':((0,.31,1.144),'chest'),'tuft':((.04,.16,2.127),'head'),'scarf':((.19,.134,1.318),'chest'),'bow':((0,0,0),'root'),'nock':((0,.203,.12),'bow')}
for side,u in [(1,'top'),(-1,'bottom')]:
 bones['limb_'+u]=((0,0,.21*side),'bow')
 bones['string_'+u]=((0,.203,.12),'nock')
for i in range(3):bones['arrow'+str(i)]=((0,0,0),'root')
for s,u in [(1,'l'),(-1,'r')]:
 for name,pos,parent in [('thigh',(.154*s,0,.76),'hips'),('shin',(.216*s,-.07,.458),'thigh'),('foot',(.234*s,0,.139),'shin'),('arm',(.362*s,0,1.235),'chest'),('forearm',(.427*s,0,.89),'arm'),('hand',(.427*s,0,.573),'forearm'),('pad',(.362*s,0,1.235),'chest')]:
  bones[name+'_'+u]=(pos,parent+('_'+u if parent not in ['hips','chest'] else ''))
pal={'ink':'061a22','black':'102631','pine':'064439','jade':'08755b','mint':'30b88e','slate':'174654','silk':'e9deb3','snow':'fff8dc','hair':'dc7235','shade':'98391c','boot':'4a251e','leather':'915028','gold':'ec9d34','bronze':'ad5628','light':'ffda7c','ice':'29ffd1','eye':'adfff1','star':'f8ffa0','crystal':'bafa58'}
def fmt(x):
 if isinstance(x,str):return '"'+x+'"'
 if isinstance(x,(int,float)):return ('%.5f'%x).rstrip('0').rstrip('.') or '0'
 return ('(' if isinstance(x,tuple) else '[')+','.join(fmt(i) for i in x)+(')' if isinstance(x,tuple) else ']')
# Explicit names without Bob automatic bilateral duplication
bn=lambda k:'b'+k.replace('_','X')
sk=[(bn(k),v,(v[0],v[1],v[2]+.08),bn(p) if p else 0) for k,(v,p) in bones.items()]
lines=['# QINGLING / Wind falcon','render(frames=1, fps=30)','rig = skeleton('+fmt(sk)+')','p = pose(rig)']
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
# Falcon hood and asymmetric silver-edged crest
shell('ink',[(1.359,.214,.222),(1.466,.354,.347),(1.654,.435,.399),(1.831,.437,.403),(1.986,.355,.344)],n=32,ex=1)
shell('pine',[(1.345,.335,.302,0,.136),(1.52,.478,.398,0,.093),(1.748,.516,.466,0,.073),(1.932,.505,.474,0,.032),(2.087,.435,.407,0,.025),(2.212,.271,.298,0,.068),(2.269,.129,.145,0,.135)],n=32,ex=1)
for s in [-1,1]:
 # Eye sockets and elf ears
 x=.164*s
 ball('black',(x,-.379,1.673),(.094,.038,.124))
 ball('ice',(x,-.405,1.665),(.063,.029,.088))
 ball('eye',(x,-.426,1.664),(.037,.016,.066))
 ball('snow',(x-.013,-.439,1.702),.019,10)
 rod('gold',[(s*.068,-.411,1.74),(s*.166,-.419,1.765),(s*.266,-.352,1.816)],[.01,.021,.004])
 for j in range(2):line('mint',(s*(.214+.032*j),-.35+j*.024,1.562),(s*(.241+.032*j),-.341+j*.025,1.601),.009)
 # cheek locks
 for j in range(2):
  rod('shade' if j==0 else 'hair',[(s*(.303+j*.064),-.259,1.913),(s*(.343+j*.052),-.269,1.695),(s*(.288+j*.053),-.312,1.508),(s*(.245+j*.049),-.342,1.424+j*.018)],[.092,.084,.049,.004],12)
 for j in range(3):
  x=s*(.055+.119*j)
  rod('hair' if j!=1 else 'shade',[(x,-.314+.04*j,1.978),(x+.045*s,-.357+.034*j,1.88),(x-.032*s,-.424+.025*j,1.796+.012*j)],[.1,.109,.006],12)
 # Sculpted brow ribs, cheek borders
 for c,y,r in [('bronze',0,.059),('gold',-.012,.048),('light',-.045,.017)]:
  rod(c,[(s*i,j+y,k) for i,j,k in [(0,-.453,1.816),(.166,-.452,1.912),(.312,-.373,1.972),(.426,-.257,1.905),(.472,-.194,1.728),(.438,-.213,1.526),(.353,-.231,1.399)]],r,10)
 for j in range(3):
  plume((.053*s,-.484+.017*j,1.846+j*.071),(.394*s,.212,.15+j*.012),.068,['jade','mint','pine'][j],'light' if j!=1 else 'jade')
 for j in range(3):
  plume((s*.421,-.205+.014*j,1.534+j*.072),(s*(.191+j*.028),.224,.104+j*.052),.073,['jade','silk','snow'][j],'gold')
 ball('bronze',(s*.468,-.171,1.724),(.071,.11,.113))
 jewel(.463*s,-.282,1.725,.64)
 line('gold',(s*.46,-.196,1.675),(s*.456,-.192,1.484))
 diamond('ice',s*.456,-.191,1.457,.027,.057)
 # Gilded seams over the hood
 for j in range(3):
  a=s*(1.28+j*.595)
  track=[(sin(a)*w,y-cos(a)*d,z) for z,w,d,y in [(1.51,.476,.398,.093),(1.748,.519,.468,.073),(1.932,.508,.477,.032),(2.087,.438,.411,.025),(2.212,.273,.302,.068),(2.268,.13,.148,.135)]]
  rod('jade',track,.017,7)
  rod('light',[(x*1.021,y*1.021,z+.006) for x,y,z in track],.006,6)
  for x,y,z in track[1:4]:ball('gold',(x*1.023,y*1.023,z),.017,8)
 for j in range(3):
  x=.116+j*.103
  plume((s*x,-.358+j*.065,1.977+j*.017),(s*.121,.151,.159-j*.026),.044,'mint','light')
# Rear seam, feather tips
for s in [-1,1]:
 for j in range(3):
  plume((0,.541-j*.007,1.61+j*.087),(.282*s,-.05,.125),.049,'jade' if j!=1 else 'gold','light')
diamond('gold',0,.575,1.816,.061,.118)
diamond('ice',0,.595,1.816,.031,.082)
# Tapered beak, emerald inlay and falling feathers
for c,z,y,r in [('bronze',1.979,-.491,.151),('light',1.986,-.51,.133),('pine',2.008,-.526,.092)]:
 diamond(c,0,y,z,r,r*1.59,.044)
jewel(0,-.553,2.018,.715)
for c,r in [('bronze',.082),('gold',.069)]:
 rod(c,[(0,-.493,1.899),(0,-.539,1.844),(0,-.553,1.743)],[r,r*.72,.003],9)
b='tuft'
for j,(s,h,c) in enumerate([(1,.532,'snow'),(-1,.317,'jade'),(1,.32,'mint')]):
 plume((.05+.092*(j-1),.109,2.138),(.304*s+.13,.495,h*1.14),.094,c,'gold',.058)
for j in range(3):trim('gold',2.213+j*.039,.106-.015*j,.129-.016*j,.016,.096,.153+j*.025)
# Chest and archery harness
b='chest'
shell('jade',[(.728,.279,.23),(.932,.226,.196),(1.231,.364,.235),(1.33,.255,.198)],n=20)
for c,z,w,d,h in [('boot',.849,.286,.246,.126),('gold',.789,.291,.245,.022),('light',.907,.279,.242,.021),('silk',1.302,.384,.325,.145),('snow',1.36,.402,.338,.056),('gold',1.239,.365,.307,.025)]:
 shell(c,[(z-h/2,w*.964,d*.946),(z+h/2,w,d)],n=24,ex=1)
for s in [-1,1]:
 for j in range(3):
  plume((0,-.242, .946+j*.075),(.282*s,.064,.106),.046,'pine' if j==1 else 'jade','light')
 for j in range(3):riv(s*(.11+.055*j),-.23+.022*j,.852)
rod('boot',[(-.28,-.183,1.276),(-.152,-.294,1.178),(.118,-.264,.979),(.242,-.213,.87)],.038)
for j in range(4):riv(-.161+.082*j,-.325+j*.011,1.18-.061*j,.014)
for s in [-1,1]:
 for j in range(2):plume((0,-.352,1.226+j*.05),(.202*s,.058,.024+.048*j),.038,'gold','light')
jewel(0,-.36,1.238,.91);jewel(0,-.257,.848,.596)
b='hips'
shell('black',[(.586,.279,.215),(.787,.274,.239)])
for s in [-1,1]:
 for j in range(3):
  x=s*(.122+j*.075)
  plume((x,-.224+.039*j,.805),(.069*s,-.049,-.302-.017*j),.081,'jade' if j!=1 else 'pine','gold')
 box('boot',(s*.284,-.059,.736),(.127,.198,.193),.021)
 box('leather',(s*.29,-.077,.789),(.142,.203,.092),.015)
 riv(.29*s,-.186,.781,.024)
# Staggered feather mantle flowing away from shoulder
b='cape'
for i in range(-3,4):
 x=i*.076
 plume((x,.251,1.311),(i*.081,.321,-.786+.087*abs(i)),.135,['jade','pine','mint','pine'][abs(i)],'gold')
 line('light',(x*1.53,.485,1.018+.033*abs(i)),(x*1.83,.565,.741+.067*abs(i)),.009)
b='scarf'
for j in range(2):
 plume((.179,.135,1.312),(.426+.126*j,.583,-.336+j*.202),.067,'snow' if not j else 'silk','gold')
b='quiver'
def qp(t,x=0,y=0):return (.114-.653*t+x,.437+.06*t+y,.666+.859*t+.76*x)
line('boot',qp(0),qp(1),.163)
line('leather',qp(.086),qp(.939),.164)
for t in [.02,.137,.71,.86,.956,1.01]:line('gold' if t!=.86 else 'pine',qp(t-.022),qp(t+.022),.185)
for j in range(6):
 t=.23+j*.069
 for s in [-1,1]:
  line('gold',qp(t,0,.165),qp(t+.125,.092*s,.135),.009)
for x in [-.14,.14]:
 line('gold',qp(.18,x,.096),qp(.713,x,.096),.011)
for j in range(5):
 x=(j-2)*.049;y=(-1)**j*.055
 a=1.264+.049*((j*3)%5)
 line('light',qp(.98,x,y),qp(a,x,y),.016)
 for s in [-1,1]:
  u=qp(a-.155,x,y)
  plume(u,(-.096+s*.045,0,.153+.03*s),.034,'snow' if j%2 else 'mint','gold',.012)
# Bracers, bow glove, archery tab and divided boots
for s,u in [(1,'_l'),(-1,'_r')]:
 x=s*.362
 b='pad'+u
 ball('pine',(x,0,1.225),(.15,.196,.141))
 for r,z,c in [(.168,1.211,'gold'),(.137,1.292,'light')]:
  trim(c,z,r,.188 if z<1.25 else .154,.015,x)
 star('gold',x,-.188,1.223,.082)
 b='arm'+u
 rod('leather',[(x,0,1.246),(s*.424,0,1.033),(s*.427,0,.871)],[.105,.129,.094],14)
 b='forearm'+u;x=s*.427
 shell('jade',[(.617,.125,.122),(.69,.125,.117),(.878,.102,.102),(.94,.105,.105)],x,0,16,1)
 for z,r,c in [(.627,.128,'gold'),(.671,.125,'leather'),(.708,.122,'light'),(.868,.111,'bronze')]:trim(c,z,r,r,.014,x)
 jewel(x,-.125,.728,.546)
 b='hand'+u
 ball('boot',(x,0,.573),(.108,.106,.112))
 for j in range(4):
  ball('leather',(x+(.025 if s<0 else .058),-.078+j*.049,.539),(.073,.031,.065),10)
 ball('boot',(x-.067*s,-.058,.615),(.048,.061,.072),12)
 star('gold',x,-.11,.567,.049)
 b='thigh'+u
 rod('black',[(s*.154,0,.76),(s*.216,-.07,.458)],.115)
 b='shin'+u;x=.228*s
 rod('boot',[(s*.216,-.07,.47),(x,-.014,.256),(s*.234,0,.135)],[.129,.104,.111],12)
 for z,d,c in [(.36,.139,'gold'),(.319,.129,'jade'),(.23,.11,'light')]:
  trim(c,z,d,d,.016,x,-.034)
 b='foot'+u;x=.234*s
 for z,c,h,r in [(0,'black',.063,.156),(.054,'gold',.025,.157),(.071,'boot',.117,.158)]:
  shell(c,[(z,r,.222,x,-.062),(z+h,r*.93,.21 if z<.07 else .153,x,-.037)],n=16)
 star('gold',x,-.239,.118,.069)
# Sculpted recurve, thumb shelf and nocking point. Downrange is -Y.
b='bow'
rod('boot',[(.012,0,-.236),(.057,0,-.125),(.062,0,.137),(.014,0,.232)],.043)
for i in range(6):trim('leather',-.115+i*.044,.044,.045,.009,.059,0)
for s,u in [(1,'top'),(-1,'bottom')]:
 rod('gold',[(.059,0,s*.123),(.059,0,s*.169),(0,0,s*.246)],[.057,.072,.05])
 ball('bronze',(0,0,s*.213),.09,14)
 b='limb_'+u
 def p(y,z,x=0):return(x,y,s*z)
 path=[(0,.21),(-.066,.337),(-.083,.413),(-.038,.561),(.096,.742),(.205,.872),(.234,.944),(.195,1.028),(.152,1.064)]
 rod('pine',[p(*v) for v in path],[.057,.088,.078,.062,.046,.038,.033,.03,.006],14)
 for k in [-1,1]:
  rod('gold',[p(y,z,r*k) for (y,z),r in zip(path,[.051,.076,.072,.057,.041,.038,.029,.023,.003])],[.018,.021,.024,.017,.011,.01,.012,.009,.004],8)
  for j in range(3):
   a=.057*j
   # Side laminations with split feather tips
   poly=[(-.035+a,.302+a),(.031+a,.345+a),(.154+a,.607+a),(.024+a,.506+a)]
   add(['gold','silk','mint'][j],'extrude2d('+fmt([(y,z*s) for y,z in poly])+',-.018,.018) | rot(90,0,90)'+mv((k*.039,0,0)))
  for r,c,x in [(.076,'bronze',.072),(.063,'light',.087),(.048,'jade',.092),(.029,'ice',.101)]:
   line(c,p(-.058,.341,k*x),p(-.058,.341,k*(x+.028)),r)
 rod('ice',[p(y-r,z) for (y,z),r in zip(path,[.066,.09,.08,.064,.052,.043,.036,.029,.01])],.011,7)
 for y,z in [(0,.207),(.125,.777),(.212,.886),(.234,.944)]:
  ball('gold',p(y,z),(.055,.048,.046),10)
 ball('eye',p(.152,1.064),.02,10)
 b='string_'+u
 line('eye',(0,.203,.12),(0,.203,1.12),.0072)
 line('gold',(0,.203,.12),(0,.203,.212),.012)
 b='bow'
b='bow'
for s in [-1,1]:
 for side in [-1,1]:
  for j in range(2):
   plume((.037*side,0,.212*s),(.128*side,.064,.066*s+j*.072*s),.032,'silk' if j else 'gold','light',.019)
 for c,y,k in [('gold',-.079,1),('jade',-.094,.73),('ice',-.112,.42)]:
  diamond(c,0,y,s*.213,.056*k,.079*k,.031)
b='nock';ball('gold',(0,.203,.12),.021,8)
for j in range(3):
 b='arrow'+str(j)
 line('light',(0,0,0),(0,-1.083,0),.015)
 line('ice',(0,-.189,0),(0,-.926,0),.009)
 for k in range(3):
  a=2*pi*k/3
  rod('snow' if k!=1 else 'mint',[(sin(a)*x,-y,cos(a)*x) for x,y in [(.051,.028),(.045,.078),(.009,.212)]],[.01,.022,.005],7)
 rod('gold',[(0,-.954,0),(0,-1.045,0),(0,-1.179,0)],[.016,.061,.001],6)
 for s in [-1,1]:
  rod('ice',[(0,-.992,s*.086),(0,-1.082,s*.034),(0,-1.17,0)],[.003,.025,.001],5)
(root/'archer.pipe').write_text('\n'.join(lines)+'\n')
(root/'parts.json').write_text(json.dumps(dict(bones=bones,parts=parts,pal=pal)))
print(len(parts))
