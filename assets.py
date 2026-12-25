import bpy as b,os,math
ops=b.ops
ctx=b.context
def material(name,col):
 m=b.data.materials.new(name)
 m.diffuse_color=(*[pow(int(col[i:i+2],16)/255,2.2) for i in (0,2,4)],1)
 return m
def obj(name,pos,r,m,bone=None,box=False):
 if box:ops.mesh.primitive_cube_add(size=2,location=pos)
 else:ops.mesh.primitive_uv_sphere_add(segments=12,ring_count=8,location=pos)
 o=ctx.object;o.scale=r;o.name=name;o.data.materials.append(m)
 if bone:
  group=o.vertex_groups.new(name=bone);group.add(list(range(len(o.data.vertices))),1.0,'REPLACE')
 return o
def export(name):
 path=os.path.abspath('models/'+name)
 ops.wm.save_as_mainfile(filepath=path+'.blend')
 ops.export_scene.gltf(filepath=path+'.glb',export_format='GLB',export_animations=False)
for female in [False,True]:
 ops.wm.read_factory_settings(use_empty=True)
 name='Meera' if female else 'Arjun'
 hair=material('hair','201b1a');coat=material('shell','ff7722' if female else '168596');pants=material('pants','1d2d3d');skin=material('skin','a55934');line=material('rope','ff9f35');light=material('light','83fff8');boots=material('boots','412b24')
 bones={'Root':(0,0,.4),'Head':(0,0,.77)}
 obj('Jacket',(0,0,.62),(.2,.15,.24),coat,'Root')
 obj('Hood',(0,-.045,.78),(.2,.16,.09),coat,'Root')
 obj('Belt',(0,0,.46),(.19,.146,.05),pants,'Root')
 obj('Face',(0,.035,.958),(.166,.17,.198),skin,'Head')
 obj('Hair',(0,-.022,1.045),(.186,.18,.158),hair,'Head')
 obj('Pack',(0,-.157,.63),(.14,.061,.154),pants,'Root',True)
 obj('Pack light',(0,-.221,.66),(.074,.01,.016),light,'Root',True)
 if female:
  for k in range(6):obj('Braid',(.04,-.18-k*.013,1-k*.065),(.047,.058,.056),hair,'Head')
 else:
  obj('Beard',(0,.106,.867),(.151,.1,.095),hair,'Head')
  for i in range(12):
   a=i*math.pi/6;obj('Coil',(.1+.105*math.sin(a),-.231,.555+.109*math.cos(a)),(.04,.022,.04),line,'Root')
 for i in [-1,1]:
  arm='Arm'+str(i+2);leg='Leg'+str(i+2)
  bones[arm]=(i*.2,0,.73);bones[leg]=(i*.101,0,.44)
  obj('Sleeve',(i*.212,0,.592),(.084,.093,.197),coat,arm)
  obj('Hand',(i*.217,.03,.39),(.061,.07,.083),skin,arm)
  obj('Cuff',(i*.215,.012,.46),(.081,.091,.037),pants,arm)
  obj('Pant',(i*.098,0,.298),(.087,.097,.219),pants,leg)
  obj('Boot',(i*.102,.032,.086),(.089,.144,.083),boots,leg)
  obj('Eye',(i*.062,.195,.97),(.013,.014,.021),hair,'Head')
 ops.object.select_all(action='SELECT');ops.object.join();mesh=ctx.object
 ops.object.transform_apply(location=True,rotation=True,scale=True)
 ops.object.armature_add(enter_editmode=True);rig=ctx.object;rig.name=name
 data=rig.data.edit_bones;data.remove(data[0])
 for key,p in bones.items():
  bone=data.new(key);bone.head=p;bone.tail=(p[0],p[1],p[2]+(.18 if key in ['Root','Head'] else -.25))
  if key!='Root':bone.parent=data['Root']
 ops.object.mode_set(mode='OBJECT')
 mesh.parent=rig;mesh.modifiers.new('Deform','ARMATURE').object=rig
 export(name)
# Modular spillway architecture
ops.wm.read_factory_settings(use_empty=True)
dark=material('iron','21303a');gold=material('safety','e9a235')
for i in [-1,1]:
 obj('Pylon',(i*.49,0,.58),(.085,.14,.58),dark,box=True)
 obj('Band',(i*.49,0,.94),(.09,.145,.064),gold,box=True)
obj('Arch',(0,0,1.2),(.6,.16,.076),dark,box=True)
for i in range(5):obj('Stripe',((i-2)*.18,0,1.28),(.055,.14,.01),gold,box=True)
export('Portal')
