s=open('/home/user/t3/build.py').read()
def r(a,b,n=1):
    global s
    assert s.count(a)>=1,a[:80]
    s=s.replace(a,b) if n==0 else s.replace(a,b,n)
r("import bpy,bmesh,json,gzip","import os\nSEX=os.environ.get('SEX','male');FEM=SEX=='female';OUT=os.environ.get('OUT','/home/user/t4/')\nimport bpy,bmesh,json,gzip")
a=s.index("target('caucasian-male-young',1.0)");b=s.index("lip=np.array(")
s=s[:a]+'''V0=V.copy()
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
'''+s[b:]
r("V=V*.1;V=np.stack([V[:,0],-V[:,2],V[:,1]],1)\nbody_idx=sorted({i for f,_ in grp['body'] for i in f});V[:,2]-=V[body_idx][:,2].min()\n","")
# Smile-Verformung nach dem Anpassen an das Skelett: Block herausnehmen und später einsetzen
a=s.index("_m=np.asarray(__import__");b=s.index("cube={k:V[");smile=s[a:b];s=s[:a]+s[b:]
a=s.index("cube={k:V[");b=s.index("J={n:(jp(b['head'])")
s=s[:a]+'''rig=json.load(open(B+'rigs/standard/rig.game_engine.json'));rig=rig.get('bones',rig)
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
'''+smile+s[b:]
r("J={n:(jp(b['head']),jp(b['tail'])) for n,b in rig.items()}","J={n:(np.array(a),np.array(b)) for n,(a,b) in JT.items()}")
# Körper: Schultern, Arme und Beine unter der Kleidung behalten, die App blendet Verdecktes aus
a=s.index("def inside(f):");b=s.index("bmesh.ops.delete(bb,geom=[f for f in bb.faces if inside(f)]")
s=s[:a]+'''SH=J['upperarm_l'][0]
def inside(f):
    c=f.calc_center_median();dl=bb.verts.layers.deform.active
    if isarm(f,dl):return False
    if c.z<.075:return True
    if c.z>WA+.05:return (c-NC).dot(NN.normalized())<-.03 and not (abs(c.x)>SH[0]-.075 and c.z>SH[2]-.17)
    return False
'''+s[b:]
# Brauen, Bart, Haaransatz in eigene Maske
a=s.index("# Bartschatten");b=s.index("# Augenbrauen")
s=s[:a]+'''_ok=~np.isnan(pos[...,0]);jaw=np.zeros((N,N));_p=pos[_ok];_j=bartfeld(_p[:,0],_p[:,1],_p[:,2]);_q=np.where(_j>.001)[0]
_j[_q]*=np.clip((np.array([np.sqrt(((V[lipv]-c)**2).sum(1).min()) for c in _p[_q]])-.0025)/.005,0,1);jaw[_ok]=_j
KB=np.nan_to_num(np.clip(jaw*(.8+.28*fbm(400,5)),0,1))
'''+s[b:]
if 1:
    r("th=.0052*(1-.62*np.clip(bx,0,1))","th=(.0036 if FEM else .0052)*(1-.62*np.clip(bx,0,1))")
    r("arc=ec[2]+.0205+.0075*","arc=ec[2]+(.0215 if FEM else .0205)+(.0088 if FEM else .0075)*")
r("*front*hairs*.92,[44,28,20])","*front*hairs*(.8 if FEM else .92),[-1]) if 0 else None\nKA=np.nan_to_num(np.where((bx>-.05)&(bx<1.03),np.exp(-np.abs((z-arc)/th)**3),0)*sm(-.05,.12,bx)*sm(1.03,.85,bx)*front*hairs*(.85 if FEM else .95))")
r("mix(np.where((bx>-.05)","None if 1 else mix(np.where((bx>-.05)")
r("mix(sm(-.007,.003,dh)*(z>hd[2]-.03)*.75*(.85+.15*np.sin(x*3000)),[58,40,30])","KC=np.nan_to_num(sm(-.006,.006,dh)*(z>hd[2]-.03)*np.clip(.82+.18*fbm(420,8),0,1))\nImage.fromarray((np.clip(np.stack([KA,KB,KC],-1),0,1)*255).astype('uint8')).resize((1024,1024)).save(OUT+'mask-'+SEX+'.jpg',quality=92,subsampling=0)")
if 1:
    r("(('lips',[186,104,92],.62)","(('lips',[192,96,90] if FEM else [186,104,92],.72 if FEM else .62)")
r("/home/user/t3/tex_'+name","'+OUT+'tex_'+name") if 0 else None
s=s.replace("'/home/user/t3/tex_'+name","OUT+'tex_'+SEX+name").replace("/home/user/t3/hair_bump.png","/home/user/t4/hair_bump.png")
# Frisuren
a=s.index("co0={v:v.co.copy() for v in hb.verts}");b=s.index("# --- Körper: Verdecktes entfernen")
s=s[:a]+open('hair.py').read()+s[b:]
a=s.index("bpy.ops.export_scene.gltf(")
s=s[:a]+open('tail.py').read()
r("w=max(0,min(1,(.05-d)/.02))","w=max(0,min(1,(.026-d)/.010)) if FEM else max(0,min(1,(.05-d)/.02))")
r("if dist(v.co)>.03:A","if (.024<dist(v.co)<.05 if FEM else dist(v.co)>.03):A")
r("bs.normal_update();shell(bs,.008,26)","bs.normal_update();shell(bs,.008,34 if FEM else 26)")
r("(.016 if v.co.y<J['spine_01'][0][1] else .008)*k","(.016 if v.co.y<J['spine_01'][0][1] else .008)*k*(.35 if FEM else 1)")
r("pts=[(0,.80),(.12,.76),(.24,.66),(.34,.62),(.40,.44),(.50,.40),(.58,.40),(.64,.20),(.75,.05),(1,-.02)]","pts=[(0,.74),(.12,.72),(.22,.64),(.31,.54),(.38,.38),(.43,.27),(.47,.27),(.51,.38),(.58,.40),(.64,.20),(.75,.05),(1,-.02)] if FEM else [(0,.79),(.12,.755),(.24,.66),(.32,.60),(.38,.42),(.42,.20),(.47,.18),(.505,.38),(.58,.40),(.64,.20),(.75,.05),(1,-.02)]")
open('build2.py','w').write(s)
