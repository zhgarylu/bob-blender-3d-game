import bpy as B, math, json, os, sys
from pathlib import Path
from mathutils import Vector as V, Matrix as M, Quaternion as Q
from math import sin,cos,pi,radians,sqrt
P=Path(__file__).resolve().parents[1]; w=P/'work'; out=P/'deliver'
D=json.loads((w/'parts.json').read_text()); bones=D['bones'];parts=D['parts']
B.ops.wm.read_factory_settings(use_empty=True)
sc=B.context.scene;sc.render.fps=30
B.ops.import_scene.gltf(filepath=str(w/'warden.glb'))
a=next(o for o in sc.objects if o.type=='ARMATURE')
print('START',a.matrix_world,B.data.objects['p000_ink'].matrix_world, a.data.bones['bhead'].head_local)
a.animation_data_clear()
for act in list(B.data.actions):B.data.actions.remove(act)
a.name='Emberhorn';a.data.name='Warden · articulated plate'
B.context.view_layer.objects.active=a
B.ops.object.mode_set(mode='EDIT')
eb=a.data.edit_bones
for e in list(eb):
 if e.name.endswith('_half'):eb.remove(e)
for k,(pt,par) in bones.items():
 e=eb['b'+k.replace('_','X')];e.name=k;e.use_connect=False
 e.head=V(pt);e.tail=V(pt)+V((0,0,.11));e.roll=0
B.ops.object.mode_set(mode='OBJECT')
a.matrix_world=M.Identity(4)
mat={}
for name,h in D['pal'].items():
 m=B.data.materials.new('EH_'+name);m.use_nodes=True
 vals=[(int(h[i:i+2],16)/255)**2.2 for i in (0,2,4)]+[1]
 m.diffuse_color=vals
 node=m.node_tree.nodes.get('Principled BSDF');node.inputs['Base Color'].default_value=vals
 m.metallic=0 if name in ['cloth','red','boot','wrap','ink','eye','ice','horn'] else .68 if name in ['gold','edge','steel','bronze','light'] else .49
 m.roughness=.29 if m.metallic>.5 else .42 if m.metallic else .65
 node.inputs['Metallic'].default_value=m.metallic;node.inputs['Roughness'].default_value=m.roughness
 if name in ['eye','ice']:
  node.inputs['Emission Color'].default_value=vals;node.inputs['Emission Strength'].default_value=2.6 if name=='eye' else .69
 mat[name]=m
# Weld Bob's split normals, chamfer plate rims, recalculate outward orientation, consolidate materials.
import bmesh
B.ops.object.select_all(action='DESELECT')
objects=[]
for k,(bone,c) in parts.items():
 o=B.data.objects[k];o.modifiers.clear();o.vertex_groups.clear()
 o.parent=None;o.matrix_world=M.Identity(4)
 me=o.data
 if bone.startswith(('foot','shin','thigh')):
  center=V(bones[bone][0]);amount=1.135 if bone.startswith('foot') else 1.095 if bone.startswith('shin') else 1.036
  for v in me.vertices:
   v.co.x=center.x+amount*(v.co.x-center.x);v.co.y*=amount
 if bone=='tail':
  for v in me.vertices:
   v.co.x*=1.22
   v.co.z+=.152*max(0,-v.co.x-.27)
 me.materials.clear();me.materials.append(mat[c])
 if me.has_custom_normals:
  B.context.view_layer.objects.active=o
  B.ops.mesh.customdata_custom_splitnormals_clear()
 bm=bmesh.new();bm.from_mesh(me);bmesh.ops.remove_doubles(bm,verts=list(bm.verts),dist=.000008)
 bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
 # slim highlights on edged metal
 if c in ('gold','bronze','steel','iron','blue','light','edge') and len(bm.faces)<110:
  edges=[e for e in bm.edges if e.is_manifold and e.calc_face_angle()>.76 and e.calc_length()>.024]
  if edges:
   bmesh.ops.bevel(bm,geom=edges,offset=.003 if bone!='axe' else .0024,segments=1,affect='EDGES',clamp_overlap=True)
 for e in bm.edges:e.smooth=e.is_manifold and e.calc_face_angle(0)<.72
 for f in bm.faces:f.smooth=True
 bm.to_mesh(me);bm.free();me.update()
 vg=o.vertex_groups.new(name=bone);vg.add(list(range(len(me.vertices))),1,'REPLACE')
 o.select_set(True);objects.append(o)
B.context.view_layer.objects.active=objects[0];B.ops.object.join()
body=B.context.object;body.name='Frostfire · Armor and cleaver';body.parent=a
mod=body.modifiers.new('Rigid plate weights','ARMATURE');mod.object=a
print('GEO',body.dimensions,len(body.data.vertices),len(body.data.polygons))
print('BOUNDS',[(v.co[:]) for v in list(body.data.vertices)[:2]])
B.context.view_layer.objects.active=a
# Apply world transforms to the imported skeleton in parent order.
I=M.Identity(3)
def rot(axis,deg):return M.Rotation(radians(deg),3,axis)
def mix(v,w,t):return v+(w-v)*t
def key(t,keys):
 for k1,k2 in zip(keys,keys[1:]):
  if t<=k2[0]:
   r=max(0,min(1,(t-k1[0])/(k2[0]-k1[0])));r=r*r*(3-2*r)
   return [mix(x,y,r) for x,y in zip(k1[1:],k2[1:])]
 return keys[-1][1:]
def align(v,r):return V(v).rotation_difference(r.normalized()).to_matrix()
def joint(p,q,u,v,bend):
 d=q-p;L=d.length;n=d.normalized()
 s=max(1,L/(u+v-.001));u*=s;v*=s
 off=(u*u-v*v+L*L)/(2*L)
 return p+n*off+(bend-n*n.dot(bend)).normalized()*sqrt(max(0,u*u-off*off))
# wind up, three impacts, follow-through, recover. Local weapon x points along its cutting direction.
# frame, body yaw, axe inclination from vertical, extra yaw, hands height, depth, crouch, forward pitch, bank, airborne, grip offset
rest=[0,55,0,.974,.566,0,0,0,0,.091]
combo=[(0,*rest),(11,40,41,-4,1.095,.566,-.11,9,-12,0,.055),
 (17,-39,79,-28,1.013,.555,-.064,13,-65,0,.01),
 (23,-91,101,-22,.956,.50,-.095,11,-32,0,-.046),
 (30,-104,105,-18,.957,.492,-.105,9,6,0,-.045),
 (36,-35,74,-32,1.028,.55,-.047,10,-85,0,0),
 (42,40,49,-12,1.11,.516,-.025,3,-75,0,.045),
 (51,15,13,-12,1.256,.598,.026,-7,-4,0,.12),
 (55,-12,16,-25,1.26,.608,.03,-6,0,0,.08),
 (61,-48,102,-30,.941,.562,-.111,18,2,0,.045),
 (64,-52,104,-29,.898,.545,-.123,20,0,0,.04),
 (70,-43,102,-29,.942,.55,-.092,13,0,0,.04),(84,*rest)]
jump=[(0,*rest),(12,-71,102,-21,.929,.52,-.205,21,-57,0,-.026),
 (17,-46,87,-26,1.012,.56,-.10,12,-62,0,.01),
 (24,58,67,-22,1.074,.55,0,-3,-85,.51,.021),
 (33,245,53,0,1.122,.507,0,-6,-92,.79,.037),
 (39,331,22,-3,1.236,.55,0,-7,-16,.68,.12),
 (44,350,12,-20,1.25,.573,0,-8,0,.438,.096),
 (51,313,104.9,-29,.948,.536,-.158,19,0,0,.032),
 (55,311,102.6,-29,.944,.533,-.19,20,0,0,.029),
 (63,324,96,-26,.925,.537,-.109,10,0,0,.042),(78,360,*rest[1:])]
def calc(name,f,N):
 u=f/N*2*pi;run=name=='Run';idle=name=='Idle'
 yaw,tilt,az,h,depth,dz,pitch,roll,lift,ox=rest
 if idle:
  yaw=2.2*sin(u);tilt+=2.4*sin(u);h+=.014*sin(u);dz=.014*sin(u);pitch=1.25*sin(u);roll=2*sin(u)
 if run:
  yaw=11*cos(u);tilt=60+4*cos(u);az=-8-5*sin(u);h=1.04+.037*sin(2*u);depth=.557;pitch=14+3*sin(2*u);dz=-.066-.046*sin(2*u);ox=.024
 if name in ('Triad','Vault'):yaw,tilt,az,h,depth,dz,pitch,roll,lift,ox=key(f,combo if name=='Triad' else jump)
 if name=='Vault' and 17<f<51:
  lift=.79*(1-((f-34)/17)**2)
  if f<44:
   k=(f-17)/27;yaw=-46+396*k*k*(3-2*k)
 if name=='Vault' and f>=44:yaw=key(f,jump)[0]
 zbase=dz+lift
 hip=V((.032*sin(u) if run else 0,0,.76+zbase))
 hr=rot('Z',yaw*(.44 if name=='Triad' else .92 if name=='Vault' else -.6 if run else .4))
 if name=='Vault':hr=rot('Z',yaw-10*sin(f/N*2*pi)) if 21<=f<=47 else rot('Z',yaw*(.5+.5*min(1,max(0,(f-17)/4))) if f<21 else (yaw-360)*(.5+.5*min(1,max(0,(51-f)/4))))
 R=rot('Z',yaw);C=R@rot('X',pitch)
 chest=hip+C@V((0,0,.31))
 head=chest+C@V((0,0,.34))
 H=rot('Z',yaw*(.38 if name=='Triad' else 1 if name=='Vault' else .28))@rot('X',pitch*.48+1.9*sin(u) if idle else pitch*.45)
 ctr=hip+R@V((ox,-depth-.42*sin(radians(pitch)),h-.76))
 A=R@rot('Z',az)@rot('Y',tilt)@rot('Z',roll)
 res={}
 def apply(k,pos,rotm,scale=1):
  m=rotm.to_4x4();m.translation=pos
  if scale!=1:m=m@M.Diagonal(V((1,1,scale,1)))
  res[k]=m
 apply('root',V((0,0,0)),I);apply('hips',hip,hr);apply('chest',chest,C);apply('head',head,H)
 apply('tail',chest+C@V((0,.23,.32)),C@rot('Z',-14-8*sin(u*2) if run else 8*sin(u))@rot('Y',6*sin(2*u)+lift*29))
 apply('axe',ctr,A)
 for s,k in [(1,'l'),(-1,'r')]:
  U='_'+k
  sh=chest+C@V((.465*s,0,.165)); hand=ctr+A@V((0,0,s*.224))
  elbow=joint(sh,hand,.374,.361,R@V((s*.87,.095,-.71)))
  apply('pad'+U,sh+R@V((s*(.014+.033*abs(sin(radians(pitch)))),.0,.01)),C@rot('Y',s*(sh.z-hand.z)*10))
  apply('arm'+U,sh,align((.065*s,0,-.345),elbow-sh),(elbow-sh).length/.351)
  apply('forearm'+U,elbow,align((0,0,-1),hand-elbow),(hand-elbow).length/.317)
  apply('hand'+U,hand,A@rot('Z',-roll))
  thigh=hip+hr@V((s*.185,0,0));foot=V((.305*s,.045*s,.139));F=rot('Z',s*10)
  if run:
   phase=(f/N+(.5 if s<0 else 0))%1
   g=max(0,sin((phase-.4)*pi/.6))
   yy=-.282+phase/.4*.564 if phase<=.4 else .282*cos((phase-.4)/.6*pi)
   foot=V((.25*s,yy,.139+.285*g+.006*min(1,g*14)));F=rot('Z',s*6)@rot('X',g*(29+23*cos((phase-.4)*pi/.6)))
  if name=='Vault':
   turn=rot('Z',yaw*min(1,lift*3) if f<30 else 360+(yaw-360)*min(1,lift*3))
   foot=turn@V((.305*s,s*.045+lift*(.24*s+.07),.139+lift*(1.20+.08*s)));F=turn@rot('Z',s*10)@rot('X',lift*(31+20*s))
  knee=joint(thigh,foot,.332,.34,hr@V((s*.38,-1,0)))
  apply('thigh'+U,thigh,align((.09*s,-.07,-.302),knee-thigh))
  apply('shin'+U,knee,align((.03*s,.07,-.319),foot-knee)@rot('Z',s*5),(foot-knee).length/.328)
  apply('foot'+U,foot,F)
 return res
# Convert the world-space solution to local F-curves. Use uniform joint scales only on rigid parts.
B.ops.object.mode_set(mode='EDIT')
for e in a.data.edit_bones:
 if e.name.startswith(('forearm_','hand_')):e.parent=a.data.edit_bones['chest']
 if e.name.startswith('hand_'):e.parent=a.data.edit_bones['axe']
 if e.name.startswith('foot_'):e.parent=a.data.edit_bones['root']
B.ops.object.mode_set(mode='OBJECT')
a.animation_data_create()
clips={'Idle':96,'Run':24,'Triad':84,'Vault':78}
diag={}
for name,N in clips.items():
 act=B.data.actions.new(name);a.animation_data.action=act
 prev={};stats=[]
 for f in range(N+1):
  t=calc(name,f,N)
  for pb in a.pose.bones:
   k=pb.name;pb.rotation_mode='QUATERNION'
   mat=t[k]@pb.bone.matrix_local
   mat.translation=t[k].translation
   if pb.parent:
    pm=t[pb.parent.name]@pb.parent.bone.matrix_local
    pm.translation=t[pb.parent.name].translation
    mat=pb.parent.bone.matrix_local@pm.inverted()@mat
   mb=pb.bone.matrix_local.inverted()@mat
   loc,q,sz=mb.decompose()
   if k in prev and q.dot(prev[k])<0:q.negate()
   prev[k]=q.copy()
   pb.location=loc;pb.rotation_quaternion=q;pb.scale=sz
   for ch in ['location','rotation_quaternion','scale']:pb.keyframe_insert(ch,frame=f,group=k)
  axe=t['axe'];hd=t['head'].translation+V((0,0,.4))
  blade=axe@V((0,0,1.128));wp=[axe@V((x,0,z)) for x,z in [(.307,1.513),(.5,1.128),(.307,.743),(-.307,1.513),(-.5,1.128),(-.307,.743),(0,1.607),(0,-.803)]]
  stats.append([round(min(i.z for i in wp),3),round(min((v-hd).length for v in wp+[blade]),3),round((blade-hd).length,3)])
 for layer in act.layers:
  for strip in layer.strips:
   for bag in strip.channelbags:
    for fc in bag.fcurves:
     for kp in fc.keyframe_points:kp.interpolation='LINEAR'
 act.use_fake_user=True
 diag[name]=stats
 print('ACTION',name,act.frame_range[:], 'min floor/head',min(stats), min(x[1] for x in stats))
 a.animation_data.action=None
(w/'diag.json').write_text(json.dumps(diag))
a.animation_data.action=B.data.actions['Idle']
sc.frame_start=0;sc.frame_end=96;sc.frame_set(0)
B.context.view_layer.update()
print('EVAL',a.pose.bones['head'].matrix.translation,a.pose.bones['hand_l'].matrix.translation)
B.ops.object.select_all(action='DESELECT');body.select_set(True);a.select_set(True);B.context.view_layer.objects.active=a
B.ops.export_scene.gltf(filepath=str(out/'Emberhorn.glb'),export_format='GLB',use_selection=True,export_animations=True,export_animation_mode='ACTIONS',export_force_sampling=True,export_optimize_animation_size=True,export_frame_range=False,export_skins=True,export_yup=True)
a.show_in_front=False;a.hide_set(True)
sc.world=B.data.worlds.new('Studio');sc.world.color=(.09,.1,.12)
for screen in B.data.screens:
 for ar in screen.areas:
  if ar.type=='VIEW_3D':
   sp=ar.spaces.active;sp.overlay.show_overlays=False;sp.shading.type='SOLID';sp.shading.color_type='MATERIAL'
   sp.region_3d.view_distance=4.35;sp.region_3d.view_location=V((.12,0,1.20));sp.region_3d.view_rotation=(V((.25,-1,.14))).to_track_quat('Z','Y')
B.ops.wm.save_as_mainfile(filepath=str(out/'Emberhorn.blend'))
