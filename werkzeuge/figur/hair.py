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
