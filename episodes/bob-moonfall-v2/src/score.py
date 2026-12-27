import json
from pathlib import Path
# actor, start, clip, duration, label, priority, [hit frame, power]...
moves=[]
def act(i,start,clip,n,title='',rank=0,*hits):
 moves.append(dict(i=i,start=start,clip=clip,n=n,title=title,rank=rank,hits=hits))
for i in range(4):act(i,0,'Run',44)
def axe(t,show=0):act(0,t,'Triad',117,'三连斩',show,(24,1820),(46,2260),(82,3530))
def bolts(t,show=0,run=False):act(1,t,'RunCast' if run else 'Triad',72,'移动施法' if run else '引星三式',show,(22,1240),(39,1510),(63,2720))
def arrows(t,show=0):act(2,t,'Barrage',60,'穿林连矢',show,(19,1180),(33,1630),(54,2550))
def blades(t,show=0):act(3,t,'Tricut',54,'月牙三切',show,(8,1400),(17,1680),(35,2070))
axe(44,1);bolts(134,1);arrows(201,1);blades(259,1)
act(1,331,'Blink',22,'星隙',1);act(2,332,'Slip',20,'掠草步',1);act(3,333,'Shift',18,'换影',1)
act(0,368,'Vault',108,'腾空旋斩',2,(65,12490))
act(2,463,'Falcon',84,'猎隼破空',2,(54,11670))
act(3,539,'Hunt',90,'双月回猎',2,(29,2670),(43,2780),(66,7820))
act(1,630,'Nova',108,'坠星天幕',2,(78,15950))
bolts(738,1,True)
act(0,811,'Rift',130,'霜焰裂界',3,(46,4790),(72,5980),(90,15780),(101,6130))
act(2,944,'Tempest',126,'万羽天征',3,(59,5870),(71,6220),(83,6980),(96,15060))
act(3,1074,'Mirage',132,'镜月千杀',3,*[(t,2900+14*t) for t in [29,37,45,53,61,69,77]],(98,16980))
act(1,1210,'Gate',144,'星门终焉',3,(68,5210),(80,5580),(92,6320),(112,36880))
danger=[dict(start=t,hit=h,name=name,kind=k) for t,h,name,k in [(124,153,'荒神重锤','fist'),(304,347,'赤狱锁定','mark'),(727,785,'蚀日狂潮','wave'),(916,953,'荒神重锤','fist'),(1179,1214,'焚天裂爪','claw')]]
for i in range(4):
 seq=sorted([m for m in moves if m['i']==i],key=lambda a:a['start'])
 for a,b in zip(seq,seq[1:]):assert a['start']+a['n']<=b['start'],(a,b)
data=dict(moves=moves,danger=danger,N=1440,shield=66000,hp=163000)
print(sum(p for m in moves for f,p in m['hits']),sum(p for m in moves for f,p in m['hits'] if m['start']+f<=708))
Path('src/score.json').write_text(json.dumps(data,ensure_ascii=False,indent=1))
