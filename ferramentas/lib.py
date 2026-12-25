import trimesh,numpy as np,os,re,json,struct,functools
import fast_simplification as fs
B='/home/claude/dl/BodyParts3D/assets/BodyParts3D_data/';C='/home/claude/dl/ccf-releases/';K='/home/claude/dl/hra-kg/digital-objects/ref-organ/'
NM={}
for l in open(B+'parts_list_e.txt',errors='replace'):
    p=l.rstrip('\n').split('\t')
    if len(p)>1:NM[p[0]]=p[1]
FILES={}
for f in os.listdir(B+'stl'):
    i=f[:-4]; FILES[i]=NM.get(i,NM.get(i.replace('nsn',''),i)).replace(', nsn','')
def yup(v): return np.stack([v[:,0],v[:,2],-v[:,1]],1)/1000
@functools.lru_cache(None)
def bp(i):
    m=trimesh.load(B+'stl/'+i+'.stl'); m.merge_vertices()
    return yup(np.asarray(m.vertices)),np.asarray(m.faces)
def find(rx):
    r=re.compile(rx); return sorted(i for i,n in FILES.items() if r.fullmatch(n))
@functools.lru_cache(None)
def scene(f):
    p=f if f.startswith('/') else C+f
    s=trimesh.load(p); out={}
    for n in s.graph.nodes_geometry:
        T,g=s.graph.get(n); m=s.geometry[g]
        if not hasattr(m,'faces'): continue
        m=trimesh.Trimesh(m.vertices,m.faces,process=False); m.merge_vertices(merge_tex=True,merge_norm=True)
        out[re.sub('^(VH_[FM]_|Allen_)','',n)]=(m.vertices@T[:3,:3].T+T[:3,3],np.asarray(m.faces))
    return out
def cat(ms):
    V=[];F=[];o=0
    for v,f in ms: V.append(v);F.append(f+o);o+=len(v)
    return np.vstack(V),np.vstack(F)
def simp(v,f,t):
    # weld, drop degenerate
    m=trimesh.Trimesh(v,f,process=False); m.merge_vertices(digits_vertex=6); v,f=np.asarray(m.vertices),np.asarray(m.faces)
    f=f[(f[:,0]!=f[:,1])&(f[:,1]!=f[:,2])&(f[:,0]!=f[:,2])]
    if len(f)>t:
        v,f=fs.simplify(v.astype(np.float32),f.astype(np.int32),target_count=int(t),agg=4)
    return np.asarray(v,float),np.asarray(f)
def normals(v,f):
    a,b,c=v[f[:,0]],v[f[:,1]],v[f[:,2]]; n=np.cross(b-a,c-a); N=np.zeros_like(v)
    for k in range(3): np.add.at(N,f[:,k],n)
    return N/np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-20)
def write_glb(path,parts):
    """parts: list of (name,v,f). int16 positions + int8 normals (KHR_mesh_quantization, no decoder needed)."""
    bin=bytearray();bv=[];ac=[];me=[];no=[]
    def view(b,stride=None,target=34962):
        while len(bin)%4: bin.append(0)
        d=dict(buffer=0,byteOffset=len(bin),byteLength=len(b),target=target)
        if stride:d['byteStride']=stride
        bin.extend(b);bv.append(d);return len(bv)-1
    for name,v,f in parts:
        N=normals(v,f); lo,hi=v.min(0),v.max(0);c=(lo+hi)/2;s=max((hi-lo).max()/2,1e-6)
        q=np.round((v-c)/s*32767).astype('<i2'); qq=np.zeros((len(v),4),'<i2');qq[:,:3]=q
        nn=np.zeros((len(v),4),'i1');nn[:,:3]=np.round(N*127)
        big=len(v)>65535
        a0=len(ac)
        ac.append(dict(bufferView=view(qq.tobytes(),8),componentType=5122,normalized=True,count=len(v),type='VEC3',min=[int(x) for x in q.min(0)],max=[int(x) for x in q.max(0)]))
        ac.append(dict(bufferView=view(nn.tobytes(),4),componentType=5120,normalized=True,count=len(v),type='VEC3'))
        ac.append(dict(bufferView=view(f.astype('<u4' if big else '<u2').tobytes(),None,34963),componentType=5125 if big else 5123,count=int(f.size),type='SCALAR'))
        me.append(dict(name=name,primitives=[dict(attributes=dict(POSITION=a0,NORMAL=a0+1),indices=a0+2)]))
        no.append(dict(name=name,mesh=len(me)-1,translation=[float(x) for x in c],scale=[float(s)]*3))
    while len(bin)%4: bin.append(0)
    g=dict(asset=dict(version='2.0',generator='anatomy-lab pipeline'),extensionsUsed=['KHR_mesh_quantization'],extensionsRequired=['KHR_mesh_quantization'],scene=0,scenes=[dict(nodes=list(range(len(no))))],nodes=no,meshes=me,accessors=ac,bufferViews=bv,buffers=[dict(byteLength=len(bin))])
    j=json.dumps(g,separators=(',',':')).encode(); j+=b' '*(-len(j)%4)
    open(path,'wb').write(struct.pack('<4sII',b'glTF',2,28+len(j)+len(bin))+struct.pack('<I4s',len(j),b'JSON')+j+struct.pack('<I4s',len(bin),b'BIN\0')+bytes(bin))
