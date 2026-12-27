"""Custom Bob geometry, Z up, -Y forward. Armor pieces stay rigid on the anatomical rig."""
from math import *
from pathlib import Path
import json
root=Path(__file__).resolve().parents[1]/'work'
bones={'root':((0,0,0),None),'hips':((0,0,.76),'root'),'chest':((0,0,1.07),'hips'),'head':((0,0,1.41),'chest'),'staff':((0,0,0),'root'),'dial':((0,0,.94),'staff'),'cape':((0,.21,1.27),'chest'),'tip':((.462,.05,2.688),'head'),'skirt':((0,0,.76),'hips')}
for s,u in [(1,'l'),(-1,'r')]:
 for name,pos,parent in [('thigh',(.154*s,0,.76),'hips'),('shin',(.216*s,-.07,.458),'thigh'),('foot',(.234*s,0,.139),'shin'),('arm',(.362*s,0,1.235),'chest'),('forearm',(.427*s,0,.89),'arm'),('hand',(.427*s,0,.573),'forearm'),('pad',(.362*s,0,1.235),'chest')]:
  bones[name+'_'+u]=(pos,parent+('_'+u if parent not in ['hips','chest'] else ''))
pal={'ink':'13112c','black':'201534','plum':'421d61','indigo':'281c63','violet':'4a2793','iris':'9c6bda','silk':'dfb4ff','snow':'fff2db','hair':'eccda9','shade':'cb828e','boot':'332040','gold':'f6ad45','bronze':'ac532c','light':'ffdf84','ice':'52eaff','eye':'bfffff','star':'fff89c','crystal':'b736fb'}
def fmt(x):
 if isinstance(x,str):return '"'+x+'"'
 if isinstance(x,(int,float)):return ('%.5f'%x).rstrip('0').rstrip('.') or '0'
 return ('(' if isinstance(x,tuple) else '[')+','.join(fmt(i) for i in x)+(')' if isinstance(x,tuple) else ']')
# Explicit names without Bob automatic bilateral duplication
bn=lambda k:'b'+k.replace('_','X')
sk=[(bn(k),v,(v[0],v[1],v[2]+.08),bn(p) if p else 0) for k,(v,p) in bones.items()]
lines=['# ASTERIA / Starlight sorceress','render(frames=1, fps=30)','rig = skeleton('+fmt(sk)+')','p = pose(rig)']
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
# Face, gold star pupils and pearl sidelocks
shell('ink',[(1.375,.16,.19),(1.43,.306,.32),(1.56,.405,.385),(1.77,.453,.422),(1.98,.425,.395),(2.054,.31,.31)],n=32,ex=1)
ball('shade',(0,.126,1.728),(.465,.425,.455),24)
for s in [-1,1]:
 x=.164*s
 ball('plum',(x,-.382,1.686),(.088,.045,.132))
 ball('star',(x,-.411,1.685),(.054,.031,.104))
 ball('snow',(x-.012,-.438,1.722),(.021,.012,.031),10)
 for j in range(3):
  xx=s*(.203+.028*j)
  line('shade',(xx,-.343+.016*j,1.562),(xx+.014*s,-.349+.016*j,1.59),.008)
 # scalloped bangs
 for j in range(3):
  x=s*(.09+.129*j)
  rod('hair',[(x,-.283+.063*j,2.02),(x+.016*s,-.333+.036*j,1.956),(x-.018*s,-.377+.042*j,1.88),(x-.074*s,-.412+.05*j,1.836-j*.041)],[.116,.129,.074,.006],14)
 for j in range(5):
  a=radians(65+25*j)*s;xx=.437*sin(a);yy=-.416*cos(a)+.04
  rod('hair' if j%2==0 else 'silk',[(xx*.78,yy*.75,1.924),(xx,yy,1.769),(xx*1.04,yy+.01,1.52),(xx*1.13,yy+.064,1.39),(xx*1.22,yy+.14,1.46)],[.144,.124,.093,.053,.004],12)
 rod('hair',[(s*.312,-.265,1.97),(s*.384,-.297,1.78),(s*.354,-.317,1.564),(s*.305,-.348,1.478),(s*.258,-.369,1.496)],[.081,.08,.047,.027,.004],12)
 star('gold',s*.382,-.373,1.72,.075)
 diamond('crystal',s*.382,-.385,1.72,.021,.035)
star('gold',0,-.433,1.814,.056)
# Broad lifted brim, asymmetrical fabric folds, gilt piping
def rim(a,r,h=0):
 return (r*sin(a),-r*.904*cos(a),2.013+h+r*(.086*sin(a)+.042*cos(a))+.051*sin(3*a+.2)*r*r+.14*max(0,r-.61))
def brim(c,levels):
 loft(c,[[rim(2*pi*i/56,r,h) for i in range(56)] for r,h in levels])
brim('indigo',[(.26,-.059),(.61,-.094),(.879,-.034),(.883,.022),(.734,.018),(.516,.024),(.35,.046)])
for c,r,h,rad in [('gold',.881,-.004,.029),('light',.872,.018,.009),('violet',.818,.011,.025),('gold',.754,.024,.009),('gold',.812,-.061,.01)]:
 arc(c,lambda a:rim(a,r,h),rad,359.95,58)
for j in range(24):
 a=j*pi/12
 line('light' if j%3==0 else 'gold',rim(a,.765,.024),rim(a,.835,.025),.012 if j%3==0 else .006)
 if j%3==0:ball('crystal',rim(a,.807,.034),.023,8)
# Kinked crown
shell('violet',[(1.94,.497,.441),(2.106,.502,.461),(2.258,.438,.398,-.022,.01),(2.323,.453,.381,-.032,.022),(2.39,.368,.33,-.058,.04),(2.537,.32,.277,-.104,.079),(2.686,.223,.2,-.035,.088),(2.77,.117,.14,.072,.08),(2.79,.05,.086,.152,.08)],n=32,ex=1)
rod('violet',[(-.05,.08,2.554),(.011,.08,2.635),(.171,.077,2.715),(.316,.058,2.741),(.47,.05,2.68)],[.213,.181,.114,.071,.009],20)
for z,w,d,c,h in [(2.17,.51,.469,'plum',.156),(2.111,.512,.477,'bronze',.04),(2.12,.515,.48,'gold',.021),(2.246,.492,.443,'gold',.031),(2.265,.477,.432,'light',.009)]:
 shell(c,[(z-h/2,w,d),(z+h/2,w-.016,d-.016)],n=32,ex=1)
for i in range(22):
 a=i*pi/11
 ball('light',xy(a,.498,2.183,.927),.02,8)
for i in range(6):
 a=pi*i/3+.36
 rod('iris',[(x+sin(a)*r,y-cos(a)*r*.91,z) for x,y,z,r in [(-.03,.02,2.308,.442),(-.055,.04,2.39,.368),(-.104,.079,2.537,.32),(-.035,.088,2.686,.223),(.072,.08,2.77,.119)]],.009,6)
for x,y,z,r in [(-.16,-.26,2.47,.063),(.09,-.204,2.568,.034),(.24,-.258,2.409,.05),(-.39,-.169,2.408,.03)]:
 star('light',x,y,z,r)
for side in [-1,1]:
 for j in range(3):
  x=side*(.122+j*.055)
  plate('gold' if j!=1 else 'light',[(x,2.141+j*.028),(x+side*.101,2.163+j*.041),(x+side*.166,2.255+j*.069),(x+side*.055,2.215+j*.041)],-.467+.016*j,.026)
star('bronze',0,-.49,2.195,.203,.05)
star('light',0,-.518,2.195,.184,.032)
jewel(0,-.545,2.19,1.13)
# hanging beads and crescent on the upturned edge
for j in range(3):
 a=1.22+j*.194
 x,y,z=rim(a,.876,-.029)
 length=[.122,.235,.093][j]
 line('gold',(x,y,z),(x,y,z-length),.006)
 ball('light',(x,y,z-length*.46),.014,8)
 if j==1:
  arc('gold',lambda q:(x+.066*sin(q),y,z-length-.055+.072*cos(q)),.013,292,21,18)
  diamond('ice',x-.014,y-.003,z-length-.053,.014,.038)
 else:diamond('light',x,y,z-length,.019,.047)
# pendant on hat
b='tip'
ball('gold',(.462,.05,2.688),.046)
line('gold',(.462,.05,2.688),(.488,.05,2.465),.009)
star('gold',.488,.05,2.421,.106,.032,.8)
diamond('star',.488,.026,2.421,.026,.061)
b='hips'
shell('plum',[(.603,.317,.245),(.77,.28,.24),(.873,.275,.222)])
b='chest'
shell('indigo',[(.741,.282,.224),(.956,.254,.224),(1.224,.372,.258),(1.352,.252,.214)],ex=1)
for s in [-1,1]:
 plate('silk',[(s*.035,.912),(s*.205,1.269),(s*.245,1.27),(s*.072,.925)],-.236)
 rod('gold',[(s*.04,-.237,.84),(s*.125,-.249,1.1),(s*.275,-.197,1.282)],.014)
for c,z,w,d,h in [('boot',.871,.308,.248,.123),('gold',.811,.31,.25,.025),('light',.927,.3,.244,.022),('plum',1.333,.411,.36,.18),('gold',1.265,.395,.336,.028),('violet',1.382,.418,.366,.054)]:
 shell(c,[(z-h/2,w*.934,d*.94),(z+h/2,w,d)],n=24,ex=1)
for s in [-1,1]:
 for j in range(2):
  rod('gold' if j else 'light',[(s*.036,-.334,1.261),(s*.15,-.304,1.134-j*.067),(s*.231,-.237,1.115-j*.066),(s*.347,-.17,1.212)],.011,7)
  riv(s*.22,-.254,1.098-j*.065,.022)
star('gold',0,-.354,1.248,.173,.045)
jewel(0,-.385,1.25,.95)
jewel(0,-.262,.864,.614)
# Overlapping embroidered fabric panels wrap the back and leave the stride open
for b,angles in [('cape',range(3,10)),('skirt',range(-5,7))]:
 for i in angles:
  a=i*pi/6
  cape=b=='cape'
  z=.27+.096*cos(2*a) if cape else .455+.127*max(0,cos(a))
  def pt(t,k,h=0):
   r=(.383+.335*t) if cape else (.266+.217*t)
   return (r*sin(a+k),-r*.86*cos(a+k)+(.096*t if cape else 0), (1.33 if cape else .819)*(1-t)+z*t+h)
  col=('indigo' if i%2 else 'violet') if cape else ('violet' if i%2 else 'indigo')
  def hem(c,t1,t2,l):
   loft(c,[[pt(t,k,.098*abs(k/.29)*t*t+e) for t,e in [(t1,0),(t2,0),(t2,l),(t1,l)]] for k in [-.29,-.155,0,.155,.29]])
  hem(col,0,1,-.032)
  for t,c in [(.98,'gold'),(.87,'silk' if i%2 else 'iris')]:
   rod(c,[pt(t,k,.098*abs(k/.29)*t*t) for k in [-.28,-.135,0,.135,.28]],.012 if t>.9 else .008,7)
  for s in [-1,1]:
   line('gold',pt(.57,s*.151,.018),pt(.842,0),.008)
  ball('ice' if not i%3 else 'gold',pt(.786,0),(.019,.019,.034),8)
for s,u in [(1,'_l'),(-1,'_r')]:
 x=s*.362
 b='pad'+u
 ball('indigo',(x,0,1.225),(.15,.196,.141))
 for r,z,c in [(.168,1.211,'gold'),(.137,1.292,'light')]:
  trim(c,z,r,.188 if z<1.25 else .154,.015,x)
 star('gold',x,-.188,1.223,.082)
 b='arm'+u
 rod('plum',[(x,0,1.246),(s*.424,0,1.033),(s*.427,0,.871)],[.105,.129,.094],14)
 b='forearm'+u;x=s*.427
 shell('violet',[(.617,.163,.16),(.69,.159,.154),(.878,.102,.102),(.94,.105,.105)],x,0,16,1)
 for z,r,c in [(.627,.164,'gold'),(.671,.159,'plum'),(.708,.155,'light'),(.868,.111,'bronze')]:trim(c,z,r,r,.014,x)
 jewel(x,-.151,.728,.546)
 b='hand'+u
 ball('boot',(x,0,.573),(.108,.106,.112))
 for j in range(4):
  ball('plum',(x+(.025 if s<0 else .058),-.078+j*.049,.539),(.073,.031,.065),10)
 ball('boot',(x-.067*s,-.058,.615),(.048,.061,.072),12)
 star('gold',x,-.11,.567,.049)
 b='thigh'+u
 rod('black',[(s*.154,0,.76),(s*.216,-.07,.458)],.115)
 b='shin'+u;x=.228*s
 rod('boot',[(s*.216,-.07,.47),(x,-.014,.256),(s*.234,0,.135)],[.129,.104,.111],12)
 for z,d,c in [(.36,.139,'gold'),(.319,.129,'violet'),(.23,.11,'light')]:
  trim(c,z,d,d,.016,x,-.034)
 b='foot'+u;x=.234*s
 for z,c,h,r in [(0,'black',.063,.156),(.054,'gold',.025,.157),(.071,'boot',.117,.158)]:
  shell(c,[(z,r,.222,x,-.062),(z+h,r*.93,.21 if z<.07 else .153,x,-.037)],n=16)
 star('gold',x,-.239,.118,.069)
# Raised gold filigree on cape, trailing stars
b='cape'
for j in range(5):
 a=pi+(j-2)*pi/6
 for r,h in [(.52,.885),(.487,.992),(.56,.774)]:
  ball('light',(sin(a)*(r+.036),-cos(a)*(r+.028)*.875+.045,h),.019,8)
for s in (-1,1):
 rod('gold',[(0,.47,1.13),(.18*s,.482,.952),(.364*s,.386,.912),(.419*s,.231,1.064)],.012,7)
star('gold',0,.554,.856,.156,.04)
diamond('plum',0,.579,.856,.041,.085)
diamond('ice',0,.599,.856,.025,.059)
# The spindle is fixed to the hand. The inner star turns independently.
b='staff'
for c,z1,z2,r in [('boot',-.91,.75,.046),('gold',-.936,-.777,.06),('bronze',-.746,-.265,.042),('gold',.19,.658,.047),('indigo',.214,.607,.051),('gold',.548,.671,.077)]:
 line(c,(0,0,z1),(0,0,z2),r)
for z in [-.916,-.79,-.7,-.623,-.26,-.19,.175,.239,.52,.57,.647]:
 trim('light',z,.057,.057,.012)
for j in range(3):
 arc('light',lambda a:(.047*sin(a+j*2*pi/3),-.047*cos(a+j*2*pi/3),-.617+.351*a/(pi*2)),.006,359,21)
diamond('gold',0,0,-.949,.056,.064,.063)
for c,r,w in [('gold',.324,.027),('bronze',.3,.012),('light',.254,.009)]:
 arc(c,lambda a:(r*sin(a),0,.94+r*cos(a)),w,359.95,48)
for j in range(16):
 a=j*pi/8
 x=.324*sin(a);z=.94+.324*cos(a)
 if j%4==0:
  star('light',x,-.018,z,.102,.043)
  diamond('ice',x,-.046,z,.021,.036)
 else:ball('crystal' if j%2 else 'gold',(x,-.022,z),.027,10)
for s in [-1,1]:
 for j in range(3):
  x=.065*j+.057;z=.474+.056*j
  plate('gold' if j!=1 else 'light',[(s*x,z),(s*(x+.104),z+.072),(s*(x+.202),z+.253),(s*(x+.056),z+.147)],.023,.042)
jewel(0,-.062,.595,.624)
b='dial'
for c,r,y,t in [('bronze',.257,.002,.063),('light',.234,-.025,.051),('violet',.168,-.053,.035)]:
 star(c,0,y,.94,r,t,.82)
star('gold',0,-.076,.94,.116,.042)
ball('ice',(0,-.103,.94),.071,12)
star('eye',0,-.177,.94,.048)
(root/'mage.pipe').write_text('\n'.join(lines)+'\n')
(root/'parts.json').write_text(json.dumps(dict(bones=bones,parts=parts,pal=pal)))
print(len(parts))
