import bpy as B, math, json, os, sys
from pathlib import Path
from mathutils import Vector as V, Matrix as M, Quaternion as Q
from math import sin,cos,pi,radians,sqrt
P=Path(__file__).resolve().parents[1]; w=P/'work'; out=P/'deliver'
D=json.loads((w/'parts.json').read_text()); bones=D['bones'];parts=D['parts']
B.ops.wm.read_factory_settings(use_empty=True)
sc=B.context.scene;sc.render.fps=120
B.ops.import_scene.gltf(filepath=str(w/'eclipse.glb'))
a=next(o for o in sc.objects if o.type=='ARMATURE')
print('START',a.matrix_world,B.data.objects['p000_ink'].matrix_world, a.data.bones['bhead'].head_local)
a.animation_data_clear()
for act in list(B.data.actions):B.data.actions.remove(act)
a.name='Shiyue';a.data.name='Shiyue · Eclipse'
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
 m=B.data.materials.new('SY_'+name);m.use_nodes=True
 vals=[(int(h[i:i+2],16)/255)**2.2 for i in (0,2,4)]+[1]
 m.diffuse_color=vals
 node=m.node_tree.nodes.get('Principled BSDF');node.inputs['Base Color'].default_value=vals
 m.metallic=0 if name in ['pine','jade','mint','hair','ink','ice','eye','star','ruby','plum','boot','iris','silk','snow','shade','black'] else .68 if name in ['gold','edge','iron','silver','steel','bronze','light'] else .49
 m.roughness=.29 if m.metallic>.5 else .42 if m.metallic else .65
 node.inputs['Metallic'].default_value=m.metallic;node.inputs['Roughness'].default_value=m.roughness
 if name in ['eye','ice','star','ruby']:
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
 me.materials.clear();me.materials.append(mat[c])
 if me.has_custom_normals:
  B.context.view_layer.objects.active=o
  B.ops.mesh.customdata_custom_splitnormals_clear()
 bm=bmesh.new();bm.from_mesh(me);bmesh.ops.remove_doubles(bm,verts=list(bm.verts),dist=.000008)
 bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
 # slim highlights on edged metal
 if c in ('gold','bronze','steel','iron','silver','light','edge') and len(bm.faces)<110:
  edges=[e for e in bm.edges if e.is_manifold and e.calc_face_angle()>.76 and e.calc_length()>.024]
  if edges:
   bmesh.ops.bevel(bm,geom=edges,offset=.003 if not bone.startswith('ring') else .0024,segments=1,affect='EDGES',clamp_overlap=True)
 for e in bm.edges:e.smooth=e.is_manifold and e.calc_face_angle(0)<.72
 for f in bm.faces:f.smooth=True
 bm.to_mesh(me);bm.free();me.update()
 vg=o.vertex_groups.new(name=bone);vg.add(list(range(len(me.vertices))),1,'REPLACE')
 o.select_set(True);objects.append(o)
B.context.view_layer.objects.active=objects[0];B.ops.object.join()
body=B.context.object;body.name='Eclipse · Twin chakrams';body.parent=a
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
exec((P/'src/motion.py').read_text())
# Convert the world-space solution to local F-curves. Use uniform joint scales only on rigid parts.
B.ops.object.mode_set(mode='EDIT')
for e in a.data.edit_bones:
 if e.name.startswith(('forearm_','hand_')):e.parent=a.data.edit_bones['chest']
 if e.name.startswith('foot_'):e.parent=a.data.edit_bones['root']
B.ops.object.mode_set(mode='OBJECT')
a.animation_data_create()
clips={'Idle':96,'Run':24,'Tricut':54,'Hunt':90,'Shift':18}
diag={}
for name,N in clips.items():
 act=B.data.actions.new(name);a.animation_data.action=act
 prev={};stats=[];curves={}
 for tick in range(N*4+1):
  f=tick/4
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
   for ch in ['location','rotation_quaternion','scale']:
    for j,v in enumerate(getattr(pb,ch)): curves.setdefault((k,ch,j),[]).extend([tick,v])
  stats.append([round((t['hand_'+u].translation-t['ring_'+u].translation).length,5) for u in 'lr'])
 for (k,ch,j),values in curves.items():
  fc=act.fcurve_ensure_for_datablock(a,a.pose.bones[k].path_from_id(ch),index=j,group_name=k)
  fc.keyframe_points.add(len(values)//2)
  fc.keyframe_points.foreach_set('co',values)
  for kp in fc.keyframe_points:kp.interpolation='LINEAR'
  fc.update()
 act.use_fake_user=True
 diag[name]=stats
 print('ACTION',name,act.frame_range[:], 'hand distances',min(stats), min(x[1] for x in stats))
 a.animation_data.action=None
(w/'diag.json').write_text(json.dumps(diag))
a.animation_data.action=B.data.actions['Idle']
sc.frame_start=0;sc.frame_end=384;sc.frame_set(0)
B.context.view_layer.update()
print('EVAL',a.pose.bones['head'].matrix.translation,a.pose.bones['hand_l'].matrix.translation)
B.ops.object.select_all(action='DESELECT');body.select_set(True);a.select_set(True);B.context.view_layer.objects.active=a
B.ops.export_scene.gltf(filepath=str(out/'Shiyue.glb'),export_format='GLB',use_selection=True,export_animations=True,export_animation_mode='ACTIONS',export_force_sampling=True,export_optimize_animation_size=True,export_frame_range=False,export_skins=True,export_yup=True)
a.show_in_front=False;a.hide_set(True)
sc.world=B.data.worlds.new('Studio');sc.world.color=(.09,.1,.12)
for screen in B.data.screens:
 for ar in screen.areas:
  if ar.type=='VIEW_3D':
   sp=ar.spaces.active;sp.overlay.show_overlays=False;sp.shading.type='SOLID';sp.shading.color_type='MATERIAL'
   sp.region_3d.view_distance=4.35;sp.region_3d.view_location=V((.12,0,1.20));sp.region_3d.view_rotation=(V((.25,-1,.14))).to_track_quat('Z','Y')
B.ops.wm.save_as_mainfile(filepath=str(out/'Shiyue.blend'))
