"""Run with blender -b -t 2 -P tools/studio.py -- 0 1 ... from project root.
Writes PNG frames and normalized display corners into the working directory.
"""
import bpy as b, math, random, sys, json
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view
from math import sin, cos, radians, pi

random.seed(20)
b.ops.wm.read_factory_settings(use_empty=True)
s=b.context.scene
s.render.engine='CYCLES'
s.cycles.samples=12
s.cycles.max_bounces=4
s.cycles.use_denoising=False
s.render.resolution_x=1000
s.render.resolution_y=750
s.render.resolution_percentage=100
s.world=b.data.worlds.new('Daylight')
s.world.color=(.84,.84,.79)
s.view_settings.view_transform='AgX'
s.view_settings.look='AgX - Medium High Contrast'
mesh=b.ops.mesh

def material(name,color,metal=0):
    mat=b.data.materials.new(name)
    mat.use_nodes=True
    shader=mat.node_tree.nodes.get("Principled BSDF")
    shader.inputs['Base Color'].default_value=(*color,1)
    shader.inputs['Metallic'].default_value=metal
    shader.inputs['Roughness'].default_value=.39
    return mat

ivory=material('Porcelain',(.84,.76,.59))
cream=material('Keycaps',(.94,.87,.7))
sage=material('Sage',(.29,.36,.20))
olive=material('Basil',(.086,.124,.054))
ink=material('Charcoal',(.019,.021,.015))
brass=material('Brass',(.78,.43,.14),.73)
orange=material('Vermilion',(.83,.19,.044))
brown=material('Coffee',(.065,.024,.007))
floor=material('Desk',(.85,.8,.65))
wire=material('Cord',(.39,.35,.26))

def finish(mat,r=0):
    o=b.context.object
    o.data.materials.append(mat)
    if r:
        mod=o.modifiers.new('Round','BEVEL')
        mod.width=r
        mod.segments=6
        mod.harden_normals=True
        o.modifiers.new('Normals','WEIGHTED_NORMAL')
    return o

def box(p,d,m,r=.02):
    mesh.primitive_cube_add(size=1,location=p)
    o=b.context.object
    o.dimensions=d
    b.ops.object.transform_apply(location=False,rotation=False,scale=True)
    return finish(m,r)

def drum(p,r,h,m,taper=1):
    mesh.primitive_cone_add(vertices=64,radius1=r*taper,radius2=r,depth=h,location=p)
    return finish(m,min(.025,h/4))

def line(points,r,m):
    curve=b.data.curves.new('Path','CURVE')
    curve.dimensions='3D'
    curve.bevel_depth=r
    curve.bevel_resolution=3
    path=curve.splines.new('BEZIER')
    path.bezier_points.add(len(points)-1)
    for point,co in zip(path.bezier_points,points):
        point.co=co
        point.handle_left_type=point.handle_right_type='AUTO'
    obj=b.data.objects.new('Curve',curve)
    s.collection.objects.link(obj)
    curve.materials.append(m)

desk=box((0,0,-.12),(80,80,.24),floor,0)
# Cast housing, separate back shell and recessed display
drum((0,.12,.11),1.22,.22,olive)
box((0,.1,.32),(3.65,2,.35),ivory,.14)
box((0,.45,2.13),(4.55,1.96,3.49),ivory,.26)
box((0,-.49,2.14),(4.53,.1,3.43),wire,.04)
box((0,-.8,2.13),(4.62,.6,3.55),ivory,.2)
box((0,-1.076,2.27),(4.19,.135,2.88),wire,.066)
box((0,-1.115,2.27),(4.1,.15,2.8),ink,.074)
for k in range(15):
    box((2.276,.05+k*.071,2.95),(.012,.035,1.1),ink,.006)
    box((1.16+k*.065,-1.103,.632),(.032,.012,.178),ink,.006)
box((.62,-1.104,.64),(.49,.018,.075),ink)
box((.45,-1.119,.64),(.1,.024,.04),orange)
for x in [-1.923,-1.84]:
    box((x,-1.108,.64),(.051,.016,.174),olive).rotation_euler.y=-.47
box((-1.765,-1.108,.64),(.051,.016,.174),olive).rotation_euler.y=.47
b.ops.object.text_add(location=(-1.64,-1.109,.59),rotation=(pi/2,0,0))
label=finish(olive)
label.data.body='Vertex Studio'
label.data.size=.165
label.data.extrude=.002
# Keyboard and mouse
box((-.38,-2.15,.115),(3.95,1.24,.225),ivory,.095)
box((-.38,-2.15,.217),(3.74,1.07,.04),ink)
for j in range(4):
    for i in range(15):
        if j==0 and 4<i<11: continue
        space=j==0 and i==4
        mat=orange if i==0 and j==3 else olive if i in (0,14) or space else sage if j==3 or i in (1,13) else cream
        box((-.38+(i-7+(3 if space else 0))*.247,-2.53+j*.255,.289),(1.71 if space else .228,.231,.15),mat,.035)
box((2.38,-1.99,.16),(.66,.94,.32),ivory,.152)
box((2.38,-1.84,.319),(.075,.21,.042),olive)
line([(2.38,-1.6,.17),(2.69,-1.22,.045),(2.8,-.22,.04),(2.2,.44,.06)],.025,wire)
line([(-2,-1.6,.14),(-2.4,-1.38,.052),(-2.48,-.59,.052),(-1,-.3,.12)],.03,wire)
# Ribbed ceramic planter with individually curved leaves
x,y=3.14,.44
drum((x,y,.54),.618,1.08,cream,.8)
drum((x,y,1.07),.555,.04,brown)
for k in range(48):
    a=k*pi/24
    line([(x+cos(a)*.5,y+sin(a)*.5,.05),(x+cos(a)*.61,y+sin(a)*.61,1.04)],.018,ivory)
for k in range(36):
    a=k*2.4
    h=random.uniform(.64,1.92)
    span=random.uniform(.6,1.28)*(1.5-h*.47)
    verts=[]
    for i in range(15):
        t=i/14
        width=.23*sin(pi*t)**.72
        u=.08+span*t**1.44
        for side in (-1,0,1):
            verts.append((x+cos(a)*u-sin(a)*side*width,y+sin(a)*u+cos(a)*side*width,1+h*t+.49*sin(pi*t)+abs(side)*width*.39))
    data=b.data.meshes.new('Leaf')
    data.from_pydata(verts,[],[(i,i+1,i+4,i+3) for i in range(42) if i%3!=2])
    obj=b.data.objects.new('Leaf',data)
    s.collection.objects.link(obj)
    data.materials.append(random.choice([olive,olive,sage]))
    obj.modifiers.new('Thickness','SOLIDIFY').thickness=.009
x,y=-3.02,-1.65
drum((x,y,.06),.69,.12,olive,.82)
drum((x,y,.44),.45,.67,olive,.62)
drum((x,y,.78),.42,.014,cream)
drum((x,y,.789),.391,.014,brown)
line([(x-.39,y,.67),(x-.66,y,.59),(x-.62,y,.37),(x-.32,y,.29)],.062,olive)
b.ops.object.light_add(type='AREA',location=(-4,-5,8))
light=b.context.object
light.data.energy=1150
light.data.shape='DISK'
light.data.size=4
light.rotation_euler=(-light.location).to_track_quat('-Z','Y').to_euler()
b.ops.object.camera_add()
s.camera=cam=b.context.object
cam.data.type='ORTHO'
cam.data.ortho_scale=9.45
target=Vector((.17,-.39,1.75))
# An emission pass gives the CSS background a precise silhouette.
import os
matte = os.getenv('MATTE')
if matte:
    desk.hide_render=True
    s.cycles.samples=1
    s.cycles.max_bounces=0
    s.render.film_transparent=True
    mat=b.data.materials.new("Silhouette")
    mat.use_nodes=True
    nodes=mat.node_tree.nodes
    mat.node_tree.links.new(nodes.new('ShaderNodeEmission').outputs[0],nodes['Material Output'].inputs[0])
    s.view_layers[0].material_override=mat

for n in map(int,sys.argv[sys.argv.index('--')+1:]):
    angle=radians(21+4*n)
    cam.location=target+Vector((sin(angle)*12,-cos(angle)*12,4.25))
    cam.rotation_euler=(target-cam.location).to_track_quat('-Z','Y').to_euler()
    b.context.view_layer.update()
    corners=[world_to_camera_view(s,cam,Vector(p)) for p in [(-1.965,-1.195,3.58),(1.965,-1.195,3.58),(-1.965,-1.195,.96)]]
    with open('view%d.json'%n,'w') as f:
        json.dump([[round(v.x,6),round(1-v.y,6)] for v in corners],f)
    s.render.filepath=b.path.abspath(('//mask%d.png' if matte else '//view%d.png')%n)
    b.ops.render.render(write_still=True)
