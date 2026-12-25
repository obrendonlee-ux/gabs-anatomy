from lib import *
v,f=bp('FMA7163')
m=trimesh.Trimesh(v,f,process=False)
ctr=m.triangles_center; print(len(f))
from embreex import rtcore_scene as rs
from trimesh.ray.ray_pyembree import RayMeshIntersector
R=RayMeshIntersector(m)
keep=np.zeros(len(f),int)
rng=np.random.default_rng(0)
n=48;k=np.arange(n)+.5;ph=np.arccos(1-2*k/n);th=np.pi*(1+5**.5)*k
D=np.stack([np.cos(th)*np.sin(ph),np.cos(ph)*.8,np.sin(th)*np.sin(ph)],1);D/=np.linalg.norm(D,axis=1,keepdims=True)
for d in D:
    # from the surface outwards: visible if nothing is hit
    o=ctr+d*0.0008
    hit=R.intersects_any(o,np.tile(d,(len(o),1)))
    keep+=~hit
vis=keep>=2
print(vis.sum())
f2=f[vis]
mm=trimesh.Trimesh(v,f2,process=False);mm.remove_unreferenced_vertices()
cc=trimesh.graph.connected_components(mm.face_adjacency,min_len=200,nodes=np.arange(len(mm.faces)))
sel=np.concatenate(cc);print(len(cc),[len(c) for c in cc][:8])
mm.update_faces(np.isin(np.arange(len(mm.faces)),sel));mm.remove_unreferenced_vertices()
V,F=simp(np.asarray(mm.vertices),np.asarray(mm.faces),60000)
np.savez('skin_m.npz',v=V,f=F);print(len(V),len(F))
write_glb('skin_m.glb',[('skin',V,F)])
