import json
from pathlib import Path
# actor, start, clip, duration, label, priority, [hit frame, power]...
moves=[]
def act(i,start,clip,n,title='',rank=0,*hits):
 moves.append(dict(i=i,start=start,clip=clip,n=n,title=title,rank=rank,hits=hits))
for i in range(4):act(i,0,'Run',36)
def axe(t,show=0):act(0,t,'Triad',117,'三连斩',show,(24,1820),(46,2260),(82,3530))
def bolts(t,show=0,run=False):act(1,t,'RunCast' if run else 'Triad',72,'移动施法' if run else '引星三式',show,(22,1240),(39,1510),(63,2720))
def arrows(t,show=0):act(2,t,'Barrage',60,'穿林连矢',show,(19,1180),(33,1630),(54,2550))
def blades(t,show=0):act(3,t,'Tricut',54,'月牙三切',show,(8,1400),(17,1680),(35,2070))
axe(36,1);bolts(63,1);arrows(104,1);blades(136,1)
act(1,189,'Blink',22,'星隙',1);act(2,190,'Slip',20,'掠草步',1);act(3,191,'Shift',18,'换影',1)
act(0,213,'Vault',108,'腾空旋斩',2,(65,12490))
bolts(225);blades(257)
act(2,294,'Falcon',84,'猎隼破空',2,(54,11670))
axe(353)
act(3,364,'Hunt',90,'双月回猎',2,(29,2670),(43,2780),(66,7820))
arrows(407)
act(1,434,'Nova',108,'坠星天幕',2,(78,15950))
blades(489);arrows(531)
bolts(551,1,True)
act(0,620,'Rift',130,'霜焰裂界',3,(46,4790),(72,5980),(90,15780),(101,6130))
blades(686)
act(2,741,'Tempest',126,'万羽天征',3,(59,5870),(71,6220),(83,6980),(96,15060))
bolts(781)
act(3,861,'Mirage',132,'镜月千杀',3,*[(t,2900+14*t) for t in [29,37,45,53,61,69,77]],(98,16980))
axe(853)
act(1,981,'Gate',144,'星门终焉',3,(68,5210),(80,5580),(92,6320),(112,36880))
arrows(1029);blades(1052);act(0,1024,'Vault',108,'腾空旋斩',0,(65,9130))
danger=[dict(start=t,hit=h,name=name,kind=k) for t,h,name,k in [(87,129,'荒神重锤','fist'),(158,200,'赤狱锁定','mark'),(301,346,'焚天裂爪','claw'),(460,495,'荒神重锤','fist'),(535,600,'蚀日狂潮','wave'),(750,800,'赤狱锁定','mark'),(883,934,'焚天裂爪','claw'),(998,1099,'灭世倒计时','doom')]]
for i in range(4):
 seq=sorted([m for m in moves if m['i']==i],key=lambda a:a['start'])
 for a,b in zip(seq,seq[1:]):assert a['start']+a['n']<=b['start'],(a,b)
data=dict(moves=moves,danger=danger,N=1230,shield=98000,hp=211000)
print(sum(p for m in moves for f,p in m['hits']),sum(p for m in moves for f,p in m['hits'] if m['start']+f<=512))
Path('src/score.json').write_text(json.dumps(data,ensure_ascii=False,indent=1))
