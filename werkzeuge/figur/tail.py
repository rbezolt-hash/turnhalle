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
