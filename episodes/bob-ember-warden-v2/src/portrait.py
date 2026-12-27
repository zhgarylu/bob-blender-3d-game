import bpy as B, sys, math
from pathlib import Path
from mathutils import Vector
P=Path(__file__).resolve().parents[1]
B.ops.wm.open_mainfile(filepath=str(P/'deliver/Emberhorn.blend'))
sc=B.context.scene
sc.render.engine='CYCLES';sc.cycles.samples=10;sc.cycles.max_bounces=4;sc.cycles.use_denoising=True
sc.render.resolution_x=1320;sc.render.resolution_y=1320;sc.render.resolution_percentage=100
sc.render.image_settings.file_format='PNG'
sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Medium High Contrast'
sc.world.use_nodes=True
sc.world.node_tree.nodes['Background'].inputs[0].default_value=(.29,.39,.49,1)
sc.world.node_tree.nodes['Background'].inputs[1].default_value=.37
studio=B.data.collections.new('Studio • hide to isolate the character');sc.collection.children.link(studio)
def obj(name,data,p,target):
 o=B.data.objects.new(name,data);studio.objects.link(o);o.location=Vector(p);o.rotation_euler=(Vector(target)-o.location).to_track_quat('-Z','Y').to_euler();return o
camera=B.data.cameras.new('Portrait');camera.lens=59
sc.camera=obj('Portrait',camera,(-2.03,-5.26,2.24),(.07,0,1.18))
def light(name,p,color,power,w,h,target=(0,0,1.22)):
 l=B.data.lights.new(name,'AREA');l.energy=power;l.color=color;l.shape='RECTANGLE';l.size=w;l.size_y=h
 obj(name,l,p,target)
light('Softbox',(-3.4,-4,5.7),(1,.84,.68),465,3,3.7)
light('Strip • ice',(3,-2.3,2.5),(.58,.83,1),223,1.2,3.5)
light('Crown',(1.3,1.65,4.85),(.74,.91,1),680,2,1)
light('Strip • ember',(-3,1,2.5),(1,.38,.12),340,.7,2.8)
light('Bounce',(-1,-3,1.4),(.75,.81,1),55,2,2)
light('Backdrop wash',(0,1.4,3.6),(.43,.73,.91),295,3.2,2,(1.6,4.2,.45))
def surface(name,col,rough,metal):
 m=B.data.materials.new(name);m.use_nodes=True;m.diffuse_color=(*col,1)
 n=m.node_tree.nodes.get('Principled BSDF');n.inputs[0].default_value=m.diffuse_color;n.inputs['Metallic'].default_value=metal;n.inputs['Roughness'].default_value=rough
 return m
ground=surface('Stage · graphite',(.027,.041,.054),.43,.2)
trim=surface('Stage · brass',(.54,.28,.074),.38,.7)
back=surface('Slate',(.026,.045,.061),.76,0)
def link(o,m):
 for c in list(o.users_collection):c.objects.unlink(o)
 studio.objects.link(o);o.data.materials.append(m)
for r,top,depth,ma in [(1.52,-.055,.107,ground),(1.51,-.039,.012,trim),(1.50,0,.044,ground)]:
 B.ops.mesh.primitive_cylinder_add(vertices=160,radius=r,depth=depth,location=(0,0,top-depth/2))
 o=B.context.object;link(o,ma);mod=o.modifiers.new('Round','BEVEL');mod.width=.009;mod.segments=3
for r,minor in [(1.398,.005),(1.35,.002),(.95,.002)]:
 B.ops.mesh.primitive_torus_add(major_radius=r,minor_radius=minor,major_segments=160,minor_segments=6,location=(0,0,-.0004))
 link(B.context.object,trim)
# seamless curved backdrop
rows=[(-26,-.163),(2,-.163)]+[(2+2*math.sin(i*math.pi/40),1.837-2*math.cos(i*math.pi/40)) for i in range(1,21)]+[(4,20)]
me=B.data.meshes.new('Cyclorama');me.from_pydata([(x,y,z) for y,z in rows for x in (-21,21)],[],[(i,i+1,i+3,i+2) for i in range(0,2*len(rows)-2,2)])
o=B.data.objects.new('Backdrop',me);link(o,back)
for f in me.polygons:f.use_smooth=True
sc.frame_set(0);sc.render.filepath='//Emberhorn.png'
for screen in B.data.screens:
 for area in screen.areas:
  if area.type=='VIEW_3D':
   sp=area.spaces.active;sp.region_3d.view_perspective='CAMERA';sp.region_3d.view_camera_zoom=9
B.ops.wm.save_as_mainfile(filepath=str(P/'deliver/Emberhorn-Studio.blend'))
sc.render.filepath=str(P/'deliver/Emberhorn.png')
B.ops.render.render(write_still=True)
