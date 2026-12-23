import os
SEX=os.environ.get('SEX','male');FEM=SEX=='female';OUT=os.environ.get('OUT','/home/user/t4/')
import bpy,bmesh,json,gzip,numpy as np,sys,collections
from mathutils import Vector,noise
B='/home/user/mh/r_mpfb2/src/mpfb/data/'
V=[];VT=[];F=[];grp=collections.defaultdict(list);cur=None
for l in open(B+'3dobjs/base.obj'):
    p=l.split()
    if not p:continue
    if p[0]=='v':V.append([float(x) for x in p[1:4]])
    elif p[0]=='vt':VT.append([float(x) for x in p[1:3]])
    elif p[0]=='g':cur=p[1]
    elif p[0]=='f':
        t=[[int(y) if y else 0 for y in x.split('/')] for x in p[1:]];grp[cur].append(([a[0]-1 for a in t],[a[1]-1 for a in t]))
V=np.array(V)
def target(n,k):
    global V
    for l in gzip.open(B+'targets/macrodetails/'+n+'.target.gz','rt'):
        p=l.split()
        if len(p)==4 and p[0][0]!='#':V[int(p[0])]+=k*np.array([float(x) for x in p[1:]])
V0=V.copy()
def form(sex,mix):
    """mix: Liste (Muskel, Gewicht, Anteil), liefert Punkte in Metern, z nach oben"""
    global V
    V=V0.copy();target(f'caucasian-{sex}-young',1.0)
    for m,w,k in mix:
        target(f'universal-{sex}-young-{m}muscle-{w}weight',k);target(f'proportions/{sex}-young-{m}muscle-{w}weight-idealproportions',k*.8)
    q=V*.1;q=np.stack([q[:,0],-q[:,2],q[:,1]],1);q[:,2]-=q[body_idx][:,2].min();return q
body_idx=sorted({i for f,_ in grp['body'] for i in f})
MALE=form('male',[('max','average',.62),('average','average',.38)])
SETS={'male':{'slim':[('average','min',.75),('average','average',.25)],'strong':[('max','average',.75),('max','max',.35)],'heavy':[('average','max',.72),('average','average',.28)]},
 'female':{'slim':[('average','min',.7),('average','average',.3)],'strong':[('max','average',1.05)],'heavy':[('average','max',.7),('average','average',.3)]}}[SEX]
VAR={k:form(SEX,m) for k,m in SETS.items()}
V=form('female',[('max','average',.35),('average','average',.65)]) if FEM else MALE.copy()
lip=np.array([V[i] for f,_ in grp['body'] for i in f]);
print('groups',{k:len(v) for k,v in grp.items() if not k.startswith('joint')},'height',V[body_idx][:,2].max())
rig=json.load(open(B+'rigs/standard/rig.game_engine.json'));rig=rig.get('bones',rig)
W=json.load(open(B+'rigs/standard/weights.game_engine.json'))['weights']
CI={k:sorted({i for f,_ in v for i in f}) for k,v in grp.items() if k.startswith('joint')}
def joints(V):
    jp=lambda e:V[CI[e['cube_name']]].mean(0) if e['strategy']=='CUBE' else V[e['vertex_indices']].mean(0) if e['strategy']=='MEAN' else V[e['vertex_index']]
    return {n:(jp(b['head']),jp(b['tail'])) for n,b in rig.items()}
JM=joints(MALE)
WL=[[] for _ in range(len(V))]
for n,l in W.items():
    if n in rig:
        for i,w in l:
            if w>.001:WL[i].append((n,w))
from mathutils.kdtree import KDTree
_kd=KDTree(len(body_idx))
for k,i in enumerate(body_idx):_kd.insert(V[i],k)
_kd.balance()
for i in range(len(V)):
    if not WL[i]:WL[i]=WL[body_idx[_kd.find(V[i])[1]]]
def fit(V,Jt):
    """schiebt die Punkte so, dass das Skelett von V auf Jt liegt; Körperumfänge bleiben"""
    J=joints(V);o=V.copy()
    for i in range(len(V)):
        d=np.zeros(3);tot=0
        for n,w in WL[i]:
            h,t=J[n];H,T_=Jt[n];ax=t-h;L=ax@ax
            k=0 if n=='head' or L<1e-8 else min(1,max(0,(V[i]-h)@ax/L));d+=w*((H-h)*(1-k)+(T_-t)*k);tot+=w
        o[i]=V[i]+d/max(tot,1e-6)
    return o
if FEM:
    k=MALE[body_idx][:,2].max()/V[body_idx][:,2].max();V=V*k;VAR={n:v*k for n,v in VAR.items()};J0=joints(V);JT={n:[a.copy(),b.copy()] for n,(a,b) in JM.items()}
    for sx in('_l','_r'):
        dx=(J0['upperarm'+sx][0]-JM['upperarm'+sx][0])[0];print('schulter',sx,J0['upperarm'+sx][0],JM['upperarm'+sx][0])
        for n in rig:
            if n.endswith(sx) and any(q in n for q in('upperarm','lowerarm','hand','index','middle','ring','pinky','thumb')):JT[n][0][0]+=dx;JT[n][1][0]+=dx
        JT['clavicle'+sx][1][0]+=dx
    V=fit(V,JT)
else:JT=JM
VAR={n:fit(v,JT) for n,v in VAR.items()};DV={n:v-V for n,v in VAR.items()}
for n,d in DV.items():print('form',n,np.abs(d[body_idx]).max(0))
_m=np.asarray(__import__('PIL.Image',fromlist=['x']).open(B+'textures/mpfb_lips.jpg').convert('L'))/255.
lipv=sorted({i for f,t in grp['body'] for i,q in zip(f,t) if _m[min(_m.shape[0]-1,int((1-VT[q][1])*_m.shape[0])),min(_m.shape[1]-1,int(VT[q][0]*_m.shape[1]))]>.4})
LP=V[lipv];mw=np.abs(LP[:,0]).max();mz=LP[np.abs(LP[:,0])>mw*.85].mean(0);print('mund',len(lipv),mw,mz)
for sx in(1,-1):
    c=np.array([sx*mw,mz[1],mz[2]]);d2=((V-c)**2).sum(1);k=np.exp(-d2/.013**2)[:,None];V=V+k*np.array([sx*.0022,.0012,.0036])
J={n:(np.array(a),np.array(b)) for n,(a,b) in JT.items()}
bpy.ops.wm.read_factory_settings(use_empty=True);C=bpy.context;col=C.scene.collection
arm=bpy.data.armatures.new('rig');ao=bpy.data.objects.new('rig',arm);col.objects.link(ao);C.view_layer.objects.active=ao
bpy.ops.object.mode_set(mode='EDIT');
for n,b in rig.items():
    e=arm.edit_bones.new(n);e.head,e.tail=J[n]
    if (e.tail-e.head).length<.01:e.tail=e.head+Vector((0,0,.05))
for n,b in rig.items():
    if b['parent']:arm.edit_bones[n].parent=arm.edit_bones[b['parent']]
bpy.ops.object.mode_set(mode='OBJECT')
names=list(rig);gi={n:i for i,n in enumerate(names)}
vw=collections.defaultdict(dict)
for n,l in W.items():
    if n in gi:
        for i,w in l:
            if w>.001:vw[i][gi[n]]=w
def mat(n,c,r=.7,m=0):
    x=bpy.data.materials.new(n);x.use_nodes=True;p=x.node_tree.nodes['Principled BSDF'];p.inputs['Base Color'].default_value=(*c,1);p.inputs['Roughness'].default_value=r;return x
def tex(m,arr,name,jpg=True):
    from PIL import Image
    p=OUT+'tex_'+SEX+name+('.jpg' if jpg else '.png');Image.fromarray(arr).save(p,**({'quality':90} if jpg else {}))
    n=m.node_tree;i=n.nodes.new('ShaderNodeTexImage');i.image=bpy.data.images.load(p);n.links.new(i.outputs['Color'],n.nodes['Principled BSDF'].inputs['Base Color']);return m
def make(gs):
    bm=bmesh.new();dl=bm.verts.layers.deform.new();uv=bm.loops.layers.uv.new();mp={}
    for g in gs:
        for f,t in grp[g]:
            for i in f:
                if i not in mp:
                    v=mp[i]=bm.verts.new(V[i])
                    for k,w in vw[i].items():v[dl][k]=w
            try:bf=bm.faces.new([mp[i] for i in f])
            except ValueError:continue
            bf.smooth=True
            for lp,q in zip(bf.loops,t):lp[uv].uv=VT[q]
    bm.normal_update();return bm
def finish(bm,name,m):
    me=bpy.data.meshes.new(name);bmesh.ops.triangulate(bm,faces=bm.faces);bm.to_mesh(me);o=bpy.data.objects.new(name,me);col.objects.link(o)
    for n in names:o.vertex_groups.new(name=n)
    me.materials.append(m);o.parent=ao;md=o.modifiers.new('a','ARMATURE');md.object=ao;print(name,len(me.vertices));return o
ARM={gi[n+s] for n in('upperarm','lowerarm','hand')for s in('_l','_r')}|{i for n,i in gi.items() if any(q in n for q in('index','middle','ring','pinky','thumb'))}
LEG={s:{gi[n+s] for n in('thigh','calf','foot','ball')} for s in('_l','_r')}
HEAD={gi['head'],gi['neck_01']}
def wsum(v,dl,S):return sum(w for k,w in v[dl].items() if k in S)
def cut(bm,co,no,sel):
    """entfernt alles auf der Plusseite von (co,no) unter den mit sel gewählten Flächen"""
    co=Vector(co);no=Vector(no).normalized();dl=bm.verts.layers.deform.active
    fs=[f for f in bm.faces if sel(f,dl)];g=set(fs)|{e for f in fs for e in f.edges}|{v for f in fs for v in f.verts}
    tag=bm.faces.layers.int.get('t') or bm.faces.layers.int.new('t');dl=bm.verts.layers.deform.active
    fs=[f for f in bm.faces if sel(f,dl)]
    for f in bm.faces:f[tag]=0
    for f in fs:f[tag]=1
    g=set(fs)|{e for f in fs for e in f.edges}|{v for f in fs for v in f.verts}
    bmesh.ops.bisect_plane(bm,geom=list(g),plane_co=co,plane_no=no,dist=1e-5)
    bmesh.ops.delete(bm,geom=[f for f in bm.faces if f[tag]==1 and (f.calc_center_median()-co).dot(no)>0],context='FACES')
    bm.normal_update()
isarm=lambda f,dl:sum(wsum(v,dl,ARM) for v in f.verts)/len(f.verts)>.5
def lerp(a,b,t):return Vector(a)+(Vector(b)-Vector(a))*t
def limbcut(bm,bone,t,S,flip=1):
    h,tl=J[bone];cut(bm,lerp(h,tl,t),(Vector(tl)-Vector(h))*flip,lambda f,dl:sum(wsum(v,dl,S) for v in f.verts)/len(f.verts)>.5 and f.calc_center_median().x*h[0]>0)
def shell(bm,d,it,rim=.006):
    dl=bm.verts.layers.deform.active;base={v:v.co.copy() for v in bm.verts};nr={v:v.normal.copy() for v in bm.verts}
    for v in bm.verts:v.co+=nr[v]*d
    for _ in range(it):
        new={}
        for v in bm.verts:
            nb=[e.other_vert(v) for e in v.link_edges if (not v.is_boundary) or e.is_boundary]
            if nb:new[v]=v.co.lerp(sum((q.co for q in nb),Vector())/len(nb),.5)
        for v,c in new.items():
            h=(c-base[v]).dot(nr[v])
            v.co=c+nr[v]*max(0,d*.75-h)
    bm.normal_update()
    be=[e for e in bm.edges if e.is_boundary];r=bmesh.ops.extrude_edge_only(bm,edges=be)
    for v in r['geom']:
        if isinstance(v,bmesh.types.BMVert):
            q=min((e.other_vert(v) for e in v.link_edges if e.other_vert(v) in nr),key=lambda q:(q.co-v.co).length,default=None)
            if q:v.co-=nr[q]*rim
    for f in bm.faces:f.smooth=True
    bm.normal_update()
hipz=J['thigh_l'][0][2];waist=J['spine_01'][0][2];neck=Vector(J['neck_01'][0])
# --- Shirt
WA=hipz-.04;S_T=.52
notarm=lambda f,dl:not isarm(f,dl)
bs=make(['body'])
for s in('_l','_r'):limbcut(bs,'upperarm'+s,S_T,ARM)
NC=neck+Vector((0,-.02,-.004));NN=Vector((0,-.52,.85))
cut(bs,NC,NN,notarm);cut(bs,(0,0,WA),(0,0,-1),notarm)
# lose Teile entfernen: größte Komponente behalten
def biggest(bm):
    seen=set();best=[]
    for f in bm.faces:
        if f in seen:continue
        st=[f];comp=[];seen.add(f)
        while st:
            q=st.pop();comp.append(q)
            for e in q.edges:
                for g in e.link_faces:
                    if g not in seen:seen.add(g);st.append(g)
        if len(comp)>len(best):best=comp
    k=set(best);bmesh.ops.delete(bm,geom=[f for f in bm.faces if f not in k],context='FACES')
biggest(bs)
_a=np.asarray(__import__('PIL.Image',fromlist=['x']).open(B+'textures/mpfb_aureolae.jpg').convert('L'))/255.
av=sorted({i for f,t in grp['body'] for i,q in zip(f,t) if _a[min(_a.shape[0]-1,int((1-VT[q][1])*_a.shape[0])),min(_a.shape[1]-1,int(VT[q][0]*_a.shape[1]))]>.4})
for sx in(1,-1):
    c=V[[i for i in av if V[i][0]*sx>0]].mean(0);near=[v for v in bs.verts if v.co.y<0 and (v.co.x-c[0])**2+(v.co.z-c[2])**2<.07**2]
    A=[];Yv=[]
    fn=lambda p:[1,p.x-c[0],p.z-c[2],(p.x-c[0])**2,(p.z-c[2])**2,(p.x-c[0])*(p.z-c[2])]
    dist=lambda p:((p.x-c[0])**2+(p.z-c[2])**2)**.5
    for v in near:
        if (.024<dist(v.co)<.05 if FEM else dist(v.co)>.03):A.append(fn(v.co));Yv.append(v.co.y)
    k,*_=np.linalg.lstsq(np.array(A),np.array(Yv),rcond=None);print('brust',c,len(near))
    for v in near:
        d=dist(v.co);w=max(0,min(1,(.026-d)/.010)) if FEM else max(0,min(1,(.05-d)/.02));v.co.y=v.co.y*(1-w)+float(np.dot(fn(v.co),k))*w
bs.normal_update();shell(bs,.008,34 if FEM else 26)
for v in bs.verts:
    k=max(0,min(1,(waist+.16-v.co.z)/.2))
    if abs(v.co.x)<.3:
        n=Vector((v.co.x,v.co.y-J['spine_01'][0][1],0));v.co+=n.normalized()*((.016 if v.co.y<J['spine_01'][0][1] else .008)*k*(.35 if FEM else 1))
    v.co+=v.normal*.0022*noise.noise(v.co*13+Vector((3,1,7)))*(1+k)
bs.normal_update();finish(bs,'shirt',mat('shirt',(.72,.045,.016),.86))
# --- Hose
bs=make(['body']);T_H=.62
allf=lambda f,dl:True
cut(bs,(0,0,WA+.08),(0,0,1),allf)
bs2=[f for f in bs.faces if isarm(f,bs.verts.layers.deform.active)];bmesh.ops.delete(bs,geom=bs2,context='FACES')
for s in('_l','_r'):limbcut(bs,'thigh'+s,T_H,LEG[s])
biggest(bs)
for v in bs.verts:pass
shell(bs,.006,8)
for v in bs.verts:
    s='_l' if v.co.x>0 else '_r';h,t=map(Vector,J['thigh'+s]);ax=(t-h);k=(v.co-h).dot(ax)/ax.length_squared
    if k>.12:
        r=v.co-(h+ax*k);v.co+=r.normalized()*.016*min(1,(k-.12)/.4)*(1 if v.co.x*h.x>0 and abs(v.co.x)>.03 else .3)
bs.normal_update();finish(bs,'shorts',mat('shorts',(.018,.03,.085),.8))
# --- Schuhe
sh=make(['body']);Z=.105
cut(sh,(0,0,Z),(0,0,1),allf)
for v in sh.verts:
    v.co+=v.normal*.007*min(1,max(.3,(Z-v.co.z)/.03))
me=bpy.data.meshes.new('sh0');bmesh.ops.holes_fill(sh,edges=[e for e in sh.edges if e.is_boundary]);sh.to_mesh(me);so=bpy.data.objects.new('sh0',me);col.objects.link(so);C.view_layer.objects.active=so
md=so.modifiers.new('r','REMESH');md.mode='VOXEL';md.voxel_size=.0045
md=so.modifiers.new('s','SMOOTH');md.iterations=14;md.factor=.6
dg=C.evaluated_depsgraph_get();m2=bpy.data.meshes.new_from_object(so.evaluated_get(dg));bpy.data.objects.remove(so)
from mathutils.kdtree import KDTree
fi=[i for i in body_idx if V[i][2]<.2];kd=KDTree(len(fi))
for k,i in enumerate(fi):kd.insert(V[i],k)
kd.balance()
def skin(bm):
    dl=bm.verts.layers.deform.verify()
    for v in bm.verts:
        acc=collections.Counter();tot=0
        for c,k,d in kd.find_n(v.co,6):
            w=1/(d+.002);tot+=w
            for g,x in vw[fi[k]].items():acc[g]+=w*x
        for g,x in acc.most_common(4):v[dl][g]=x/tot
for part in('shoe','sole'):
    bm=bmesh.new();bm.from_mesh(m2);bmesh.ops.delete(bm,geom=[f for f in bm.faces if f.calc_center_median().z>Z-.006],context='FACES')
    L=.021
    g=list(bm.verts)+list(bm.edges)+list(bm.faces)
    if part=='shoe':
        bmesh.ops.bisect_plane(bm,geom=g,plane_co=(0,0,L-.004),plane_no=(0,0,-1),clear_outer=True)
    else:
        # Umriss des Schuhs knapp über dem Boden als glatte Sohle extrudieren
        import math
        pts=np.array([v.co for v in bm.verts if v.co.z<.034]);bm.clear();
        for sx in(1,-1):
            q=pts[pts[:,0]*sx>0][:,:2];ct=(q.max(0)+q.min(0))/2;ax=np.array([J['ball_l'][0][0]*sx,J['ball_l'][0][1]])-np.array([J['foot_l'][0][0]*sx,J['foot_l'][0][1]]);ax/=np.linalg.norm(ax);n2=np.array([-ax[1],ax[0]])
            u=(q-ct)@ax;w=(q-ct)@n2;ub=np.linspace(u.min(),u.max(),40);lo=[];hi=[]
            for i in range(40):
                k=np.abs(u-ub[i])<.009;lo.append(w[k].min());hi.append(w[k].max())
            sm3=lambda a:np.convolve(np.pad(a,3,'edge'),np.ones(7)/7,'valid')
            lo,hi=sm3(np.array(lo)),sm3(np.array(hi));e=.0015
            for _i,_k in((0,.45),(1,.78),(38,.80),(39,.5)):m_=(lo[_i]+hi[_i])/2;h_=(hi[_i]-lo[_i])/2*_k;lo[_i]=m_-h_;hi[_i]=m_+h_
            ring=[(ub[i],hi[i]+e) for i in range(40)]+[(ub[i],lo[i]-e) for i in range(39,-1,-1)]
            ring=[(a+(-.003 if 38<=j<=41 else .002 if j in(0,1,78,79) else 0),c) for j,(a,c) in enumerate(ring)]
            prof=[(.030,-.004),(.028,0),(.016,.0015),(.002,.0015),(-.010,-.001),(-.012,-.004)]
            toe=lambda a:.010*max(0,(a-.62*ub[-1])/(.38*ub[-1]))**2
            rows=[]
            for z,o in prof:
                row=[]
                for a,c in ring:
                    cx=a*(1+o/.13);cy=c*(1+o/.045);p2=ct+ax*cx+n2*cy;row.append(bm.verts.new((p2[0],p2[1],z+toe(a))))
                rows.append(row)
            for r0,r1 in zip(rows,rows[1:]):
                for i in range(80):
                    f=[r0[i],r0[(i+1)%80],r1[(i+1)%80],r1[i]];bm.faces.new(f if sx>0 else f)
            for i in range(39):bm.faces.new([rows[-1][i],rows[-1][i+1],rows[-1][78-i],rows[-1][79-i]])
        bmesh.ops.recalc_face_normals(bm,faces=bm.faces)
    bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=.0004)
    skin(bm)
    for f in bm.faces:f.smooth=True
    o=finish(bm,part,mat(part,(.88,.88,.86) if part=='sole' else (.03,.045,.11),.6))
    if len(o.data.vertices)>5000:
        C.view_layer.objects.active=o;md=o.modifiers.new('d','DECIMATE');md.ratio=5000/len(o.data.vertices);o.modifiers.move(1,0)
# --- Socken
sk=make(['body']);cut(sk,(0,0,.155),(0,0,1),allf);cut(sk,(0,0,.07),(0,0,-1),allf);shell(sk,.004,2,.004);finish(sk,'socks',mat('socks',(.9,.9,.9),.9))
# --- Haare
hd=J['head'][0];top=V[body_idx][:,2].max()
def hairsel(c):
    y=c.y-hd[1];z=c.z-hd[2];x=abs(c.x)
    # Haaransatz: Stirn, Schläfe, hinter dem Ohr, Nacken
    return z,y,x
hb=make(['body']);dl=hb.verts.layers.deform.active
face=V[body_idx];hf=face[face[:,2]>hd[2]+.02];fy=hf[:,1].min();by=hf[:,1].max();H=top-hd[2];print('kopf',hd,top,fy,by)
def line(y): # Höhe des Haaransatzes über Kopfgelenk, abhängig von der Tiefe
    t=(y-fy)/(by-fy)
    pts=[(0,.74),(.12,.72),(.22,.64),(.31,.54),(.38,.38),(.43,.27),(.47,.27),(.51,.38),(.58,.40),(.64,.20),(.75,.05),(1,-.02)] if FEM else [(0,.79),(.12,.755),(.24,.66),(.32,.60),(.38,.42),(.42,.20),(.47,.18),(.505,.38),(.58,.40),(.64,.20),(.75,.05),(1,-.02)]
    for (a,p),(b,q) in zip(pts,pts[1:]):
        if t<=b:return H*(p+(q-p)*max(0,(t-a)/(b-a)))
    return H*pts[-1][1]
ears=set()
fld=lambda c:c.z-hd[2]-line(c.y)
bmesh.ops.delete(hb,geom=[f for f in hb.faces if f.calc_center_median().z<hd[2]-.05],context='FACES')
bmesh.ops.subdivide_edges(hb,edges=hb.edges,cuts=1,use_grid_fill=True,smooth=.0)
dl=hb.verts.layers.deform.active
for e in list(hb.edges):
    a,b=e.verts;fa,fb=fld(a.co),fld(b.co)
bmesh.ops.triangulate(hb,faces=hb.faces)
sp=[]
for e in list(hb.edges):
    a,b=e.verts;fa,fb=fld(a.co),fld(b.co)
    if fa*fb<0 and min(abs(fa),abs(fb))>.0008:sp.append((e,a,fa/(fa-fb)))
new=set()
for e,a,t in sp:
    _,v=bmesh.utils.edge_split(e,a,t);new.add(v)
for f in list(hb.faces):
    vs=[v for v in f.verts if v in new]
    if len(vs)==2:
        try:bmesh.utils.face_split(f,vs[0],vs[1])
        except Exception:pass
bmesh.ops.delete(hb,geom=[f for f in hb.faces if fld(f.calc_center_median())<0],context='FACES');biggest(hb);hb.normal_update()
json.dump(1,open('/dev/null','w'))
MZ=float(mz[2])
EC=V[sorted({i for f,_ in grp['helper-l-eye'] for i in f})].mean(0)
def bartfeld(x,y,z):
    """1 im Bart, 0 außerhalb"""
    s_=lambda a,b,v:np.clip((v-a)/(b-a),0,1)**2*(3-2*np.clip((v-a)/(b-a),0,1))
    x=np.abs(x);back=s_(EC[1]+.022,EC[1]+.075,y);top=MZ+.024-.016*s_(.018,.034,x)*(1-back)+(EC[2]-.012-MZ-.024)*back**1.5
    neck=MZ-.062+.030*back
    return s_(EC[1]+.080,EC[1]+.064,y)*s_(top+.004,top-.006,z)*s_(neck-.010,neck+.012,z)
crown=Vector((0,(fy*.25+by*.75),top));_b=make(['body'])
from mathutils.bvhtree import BVHTree
bv=BVHTree.FromBMesh(_b);_o=Vector((0,(fy+by)/2,hd[2]+H*.5));_d=Vector((0,.80,.60));tie=bv.ray_cast(_o+_d*.4,-_d,.4)[0]
from PIL import Image,ImageFilter
rng=np.random.default_rng(4);hs=512;st=np.zeros((hs,hs))
for k,a in((512,.5),(170,.8),(60,.6)):
    b=rng.random((9,k));y_=np.linspace(0,8,hs,endpoint=False);i_=y_.astype(int);w_=(y_-i_)[:,None];w_=w_*w_*(3-2*w_);q=b[i_]*(1-w_)+b[(i_+1)%9]*w_;q=np.asarray(Image.fromarray((q*255).astype('uint8')).resize((hs,hs),Image.BICUBIC))/255.;st+=a*q
st=(st-st.min())/(st.max()-st.min());st=np.asarray(Image.fromarray((st*255).astype('uint8')).filter(ImageFilter.GaussianBlur(1.1)))/255.
hc=np.repeat((105+st*150)[...,None],3,2);hairm=tex(mat('hair',(.5,.5,.5),.62),hc.astype('uint8'),'hair')
sst=lambda a,b,x:(lambda t:t*t*(3-2*t))(max(0,min(1,(x-a)/(b-a))))
def style(name,disp,pole,vs=3.2,us=1,sub=0):
    h=hb.copy()
    if sub:bmesh.ops.subdivide_edges(h,edges=h.edges,cuts=1,use_grid_fill=True);bmesh.ops.triangulate(h,faces=h.faces)
    h.verts.layers.deform.verify();h.normal_update();n0=[v.normal.copy() for v in h.verts];uv=h.loops.layers.uv.active
    for v,n in zip(h.verts,n0):
        c=v.co.copy();f=max(0,fld(c));t=(c.y-fy)/(by-fy);up=sst(.52,.87,(c.z-hd[2])/H);v.co+=disp(c,n,f,t,up)
    h.normal_update();P0=pole-Vector((0,(fy+by)/2,hd[2]+H*.55));ax=P0.normalized();e1=ax.cross(Vector((1,0,0))).normalized();e2=ax.cross(e1)
    for f in h.faces:
        f.smooth=True;q=[]
        for lp in f.loops:
            d=lp.vert.co-pole;q.append((np.arctan2(d.dot(e2),d.dot(e1))/(2*np.pi)+.5,d.length*vs))
        if max(u[0] for u in q)-min(u[0] for u in q)>.5:q=[(u[0]+(1 if u[0]<.5 else 0),u[1]) for u in q]
        for lp,u in zip(f.loops,q):lp[uv].uv=(u[0]*us,u[1])
    return finish(h,name,hairm)
nz=lambda c,a,b,d:noise.noise(Vector((c.x*a,c.y*b,c.z*d)))
style('h_kurz',lambda c,n,f,t,up:n*(.0012+min(1,f/.018)*(.0028+up*(.013+.012*max(0,1-t*1.5))*(1+.55*(nz(c,42,16,20)*.5+nz(c,95,30,40)*.3)))),crown)
def curl(c,n,f,t,up):
    k=sst(0,.03,f);a=nz(c,70,70,70)*.5+nz(c+Vector((5,1,2)),130,130,130)*.35+abs(nz(c+Vector((1,7,3)),45,45,45))
    return n*(.001+k*(.013+.021*up+.012*a))+Vector((nz(c,60,60,60),nz(c+Vector((9,0,0)),60,60,60),0))*.007*k
style('h_locken',curl,crown,14,5,1)
style('h_eng',lambda c,n,f,t,up:n*(.0008+min(1,f/.012)*(.0032+.0022*up+.0012*nz(c,60,60,60))),tie)
# Bob: Scheitelkappe und fallender Vorhang um den Kopf, vorn offen
ctr=Vector((0,(fy*.42+by*.58),0))
def bob():
    m=bmesh.new();dl=m.verts.layers.deform.verify();uv=m.loops.layers.uv.new();NP=73;NZ=26;z1=hd[2]+H*.93;z0=hd[2]-.028;G=[]
    for lay in(0,1):
        for i in range(NP):
            row=[];rmax=0
            for j in range(NZ):
                k=j/(NZ-1);lim=1-.44*sst(.05,.27,k)+.05*sst(.4,1,k);a=lim*np.pi*(-1+2*i/(NP-1));dr=Vector((np.sin(a),np.cos(a),0));zz=z1+(z0+.010*np.cos(a*2)-z1)*k;o=ctr+Vector((0,0,zz));hit=bv.ray_cast(o+dr*.4,-dr,.4)[0]
                rr=(hit-o).dot(dr) if hit and zz>hd[2]+.02 else 0;rmax=max(rmax*.999,rr)
                w=.012+.010*sst(0,.5,k)+.004*nz(Vector((np.sin(a),np.cos(a),k*.4)),7,7,3)+.002*nz(Vector((np.sin(a),np.cos(a),k*.2)),30,30,4)-.012*sst(.8,1,k)*(1 if lay==0 else 1)
                p=o+dr*(rmax+w-(.009 if lay else 0)*sst(0,.3,k));v=m.verts.new(p);v[dl][gi['head']]=1;row.append(v)
            G.append(row)
    for lay in(0,1):
        for i in range(NP-1):
            for j in range(NZ-1):
                q=[G[lay*NP+i][j],G[lay*NP+i+1][j],G[lay*NP+i+1][j+1],G[lay*NP+i][j+1]]
                f=m.faces.new(q if lay==1 else q[::-1]);f.smooth=True
                ix=[(i,j),(i+1,j),(i+1,j+1),(i,j+1)];ix=ix if lay==1 else ix[::-1]
                for lp,(x_,y_) in zip(f.loops,ix):lp[uv].uv=(x_/(NP-1)*1.3,y_/(NZ-1)*.7)
    for i in range(NP-1): # untere Kante schließen
        f=m.faces.new([G[i][-1],G[i+1][-1],G[NP+i+1][-1],G[NP+i][-1]]);f.smooth=True
    bmesh.ops.delete(m,geom=[v for v in m.verts if not v.link_faces],context='VERTS');m.normal_update();return finish(m,'h_bob',hairm)
bob()
# Vollbart: Schale über Kiefer und Oberlippe, am Rand auf die Haut auslaufend
if not FEM:
    eyeV=EC0=V[sorted({i for f,_ in grp['helper-l-eye'] for i in f})].mean(0);LPT=V[lipv]
    def bf(c):return float(bartfeld(c.x,c.y,c.z))*sst(.003,.009,float(np.sqrt(((LPT-np.array(c))**2).sum(1).min())))
    bd=make(['body']);bmesh.ops.delete(bd,geom=[f for f in bd.faces if f.calc_center_median().z<mz[2]-.10 or f.calc_center_median().z>eyeV[2] or f.calc_center_median().y>eyeV[1]+.12],context='FACES')
    bmesh.ops.subdivide_edges(bd,edges=bd.edges,cuts=1,use_grid_fill=True);bd.normal_update()
    bmesh.ops.delete(bd,geom=[f for f in bd.faces if max(bf(v.co) for v in f.verts)<.02],context='FACES');bd.normal_update()
    nn={v:v.normal.copy() for v in bd.verts};uv=bd.loops.layers.uv.active
    for v in bd.verts:
        c=v.co.copy();k=bf(c);chin=sst(.055,.0,abs(c.x))*sst(eyeV[2]-.085,eyeV[2]-.115,c.z);v.co+=nn[v]*(-.0012+k*(.0050+.0065*chin+.002*nz(c,110,60,50)))
    for f in bd.faces:
        for lp in f.loops:c=lp.vert.co;lp[uv].uv=(np.arctan2(c.x,-(c.y-eyeV[1]-.06))*.55+.5,c.z*3.4)
    finish(bd,'beard',hairm)
# --- Körper: Verdecktes entfernen
bb=make(['body'])
SH=J['upperarm_l'][0]
def inside(f):
    c=f.calc_center_median();dl=bb.verts.layers.deform.active
    if isarm(f,dl):return False
    if c.z<.075:return True
    if c.z>WA+.05:return (c-NC).dot(NN.normalized())<-.03 and not (abs(c.x)>SH[0]-.075 and c.z>SH[2]-.17)
    return False
bmesh.ops.delete(bb,geom=[f for f in bb.faces if inside(f)],context='FACES')
from PIL import Image,ImageFilter
N=1024;pos=np.full((N,N,3),np.nan)
for f,t in grp['body']:
    P=V[f];U=np.array([VT[q] for q in t])*[N,-N]+[0,N]
    for tri in((0,1,2),(0,2,3))[:len(f)-2]:
        a,b,c=U[list(tri)];x0,y0=np.floor(np.minimum(np.minimum(a,b),c)-1).astype(int);x1,y1=np.ceil(np.maximum(np.maximum(a,b),c)+1).astype(int)
        X,Y=np.meshgrid(np.arange(max(0,x0),min(N,x1+1)),np.arange(max(0,y0),min(N,y1+1)));den=(b[1]-c[1])*(a[0]-c[0])+(c[0]-b[0])*(a[1]-c[1])
        if abs(den)<1e-9 or X.size==0:continue
        w0=((b[1]-c[1])*(X+.5-c[0])+(c[0]-b[0])*(Y+.5-c[1]))/den;w1=((c[1]-a[1])*(X+.5-c[0])+(a[0]-c[0])*(Y+.5-c[1]))/den;w2=1-w0-w1
        k=(w0>-.35)&(w1>-.35)&(w2>-.35);k&=np.isnan(pos[Y,X,0])|((w0>=0)&(w1>=0)&(w2>=0))
        pos[Y[k],X[k]]=(w0[...,None]*P[tri[0]]+w1[...,None]*P[tri[1]]+w2[...,None]*P[tri[2]])[k]
def mask(n):return np.asarray(Image.open(B+'textures/mpfb_'+n+'.jpg').convert('L').resize((N,N)))/255.
def fbm(sz,seed):
    q=np.random.default_rng(seed);o=0
    for k in(sz,sz*2,sz*4):o=o+np.asarray(Image.fromarray((q.random((k,k))*255).astype('uint8')).resize((N,N),Image.BICUBIC))/255.*(sz/k)
    return (o-o.mean())/o.std()
sk=np.ones((N,N,3))*[214,158,126];sk+=fbm(24,1)[...,None]*[3,4,4]+fbm(160,2)[...,None]*[2.2,2.8,2.8]
def mix(m,c):
    global sk
    m=np.nan_to_num(np.clip(m,0,1))[...,None];sk=sk*(1-m)+np.array(c)*m
x,y,z=np.abs(pos[...,0]),pos[...,1],pos[...,2];sm=lambda a,b,v:np.clip((v-a)/(b-a),0,1)**2*(3-2*np.clip((v-a)/(b-a),0,1))
for n,c,k in(('lips',[192,96,90] if FEM else [186,104,92],.72 if FEM else .62),('ears',[205,130,104],.35),('eyelids',[186,122,98],.35),('fingernails',[228,176,152],.6)):print(n,mask(n).mean());mix(mask(n)*k,c)
eye=V[sorted({i for f,_ in grp['helper-l-eye'] for i in f})];ec=eye.mean(0);er=(eye.max(0)-eye.min(0))[2]/2;print('auge',ec,er)
front=sm(ec[1]+.03,ec[1]-.005,y)
g=lambda q,m,s:np.exp(-((q-m)/s)**2)
mix(g(x,ec[0]+.018,.02)*g(z,ec[2]-.038,.018)*front*.28,[208,112,88])            # Wangen
mix(g(x,0,.014)*g(z,ec[2]-.045,.014)*front*.25,[205,112,90])                    # Nase
_ok=~np.isnan(pos[...,0]);jaw=np.zeros((N,N));_p=pos[_ok];_j=bartfeld(_p[:,0],_p[:,1],_p[:,2]);_q=np.where(_j>.001)[0]
_j[_q]*=np.clip((np.array([np.sqrt(((V[lipv]-c)**2).sum(1).min()) for c in _p[_q]])-.0025)/.005,0,1);jaw[_ok]=_j
KB=np.nan_to_num(np.clip(jaw*(.8+.28*fbm(400,5)),0,1))
# Augenbrauen
bx=(x-(ec[0]-.021))/.052;arc=ec[2]+(.0215 if FEM else .0205)+(.0088 if FEM else .0075)*np.sin(np.clip(bx,0,1)*2.3)-.004*np.clip(bx,0,1)
th=(.0036 if FEM else .0052)*(1-.62*np.clip(bx,0,1));hairs=.92
None if 1 else mix(np.where((bx>-.05)&(bx<1.03),np.exp(-np.abs((z-arc)/th)**3),0)*sm(-.05,.12,bx)*sm(1.03,.85,bx)*front*hairs*(.8 if FEM else .92),[-1]) if 0 else None
KA=np.nan_to_num(np.where((bx>-.05)&(bx<1.03),np.exp(-np.abs((z-arc)/th)**3),0)*sm(-.05,.12,bx)*sm(1.03,.85,bx)*front*hairs*(.85 if FEM else .95))
# weicher Haaransatz
hl=np.vectorize(line)(np.nan_to_num(y));dh=z-hd[2]-hl
KC=np.nan_to_num(sm(-.006,.006,dh)*(z>hd[2]-.03)*np.clip(.82+.18*fbm(420,8),0,1))
Image.fromarray((np.clip(np.stack([KA,KB,KC],-1),0,1)*255).astype('uint8')).resize((1024,1024)).save(OUT+'mask-'+SEX+'.jpg',quality=92,subsampling=0)
sk=np.clip(sk,0,255).astype('uint8');sk[np.isnan(pos[...,0])]=[214,158,126]
finish(bb,'skin',tex(mat('skin',(.75,.48,.35),.55),sk,'skin'))
# Auge
q=512;yy,xx=np.mgrid[0:q,0:q]/q*2-1;rr=np.hypot(xx,yy);an=np.arctan2(yy,xx);ey=np.ones((q,q,3))*[236,232,228]
def lay(m,c):
    global ey
    ey=ey*(1-m[...,None])+np.array(c)*m[...,None]
lay(sm(.55,1,rr)*.5,[214,170,160]);ir=.46
lay(1-sm(ir-.02,ir+.02,rr),[52,34,24]);lay((1-sm(ir-.09,ir-.03,rr)),[104,70,42]);lay((1-sm(ir-.09,ir-.03,rr))*(.25+.25*np.sin(an*38))*sm(.18,.3,rr),[156,112,66]);lay(1-sm(.18,.21,rr),[8,6,6])
eyem=tex(mat('eye',(.9,.9,.9),.12),ey.astype('uint8'),'eye')
print({k for k in grp if 'helper' in k})
for g,n,c in(('helper-l-eye','eyeL',(.9,.9,.9)),('helper-r-eye','eyeR',(.9,.9,.9))):
    b=make([g]);P=np.array([v.co for v in b.verts]);m0=(P.max(0)+P.min(0))/2;R=(P.max(0)-P.min(0)).max()/2;u=b.loops.layers.uv.active
    for f in b.faces:
        for lp in f.loops:c=lp.vert.co;lp[u].uv=(.5+(c.x-m0[0])/R/2*.98,.5+(c.z-m0[2])/R/2*.98)
    finish(b,n,eyem)
for g,n in(('helper-l-eyelashes-2','l1'),('helper-r-eyelashes-2','r1')):
    if g in grp:finish(make([g]),n,bpy.data.materials.get('lash') or mat('lash',(.03,.02,.015),.9))
# --- Körperformen als Zielgestalten
src=body_idx+sorted({i for g in grp if g.startswith('helper-') and ('eye' in g) for i in {i for f,_ in grp[g] for i in f}})
P_=V[src];kb=KDTree(len(src))
for k,p in enumerate(P_):kb.insert(p,k)
kb.balance()
for o in list(bpy.data.objects):
    if o.type!='MESH' or o.name in('shoe','sole','socks'):continue
    n=14 if o.name in('shirt','shorts') else 8 if o.name[:2]=='h_' or o.name=='beard' else 1;o.shape_key_add(name='Basis');me=o.data;near=[kb.find_n(v.co,n) for v in me.vertices]
    for kn,d in DV.items():
        sk_=o.shape_key_add(name=kn);ds=d[src]
        for v,ns in zip(me.vertices,near):
            w=np.array([1/(q[2]+.004) for q in ns]);w/=w.sum();x=sum(a*ds[q[1]] for a,q in zip(w,ns))
            if o.name[:3]=='eye' :x=eshift[kn][o.name] if 0 else x
            sk_.data[v.index].co=Vector(v.co)+Vector(x)
J2={n:[list(map(float,a)),list(map(float,b))] for n,(a,b) in J.items()}
json.dump({'eye':list(map(float,ec)),'er':float(er),'tie':list(tie),'j':J2},open(OUT+'info-'+SEX+'.json','w'))
bpy.ops.export_scene.gltf(filepath=OUT+SEX+'.glb',export_animations=False,export_apply=False,export_skins=True,export_yup=True,export_tangents=False,export_morph=True,export_morph_normal=True,export_try_sparse_sk=True)
