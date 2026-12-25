from lib import *;from catalog import CAT;from scipy.interpolate import RBFInterpolator
import sys
c=np.load('ctrl.npz');W=RBFInterpolator(c['s'],c['d'],kernel='thin_plate_spline',smoothing=c['w'],degree=1);WI=RBFInterpolator(c['d'],c['s'],kernel='thin_plate_spline',smoothing=c['w'],degree=1)
OUT='/home/claude/app/public/models/';os.makedirs(OUT,exist_ok=True)
used=set();parts={};meta=[]
G={'m':'direito esquerdo','f':'direita esquerda','mp':'direitos esquerdos','fp':'direitas esquerdas'}
def male(src,t):
    if src=='@cord': return None
    if src.startswith('@eye'):
        v,f=bp(find('eyeball')[0]);s=1 if src.endswith('L') else -1;k=(v[f][:,:,0].mean(1)*s>0);return simp(v,f[k],t) if 1 else 0
    ms=[]
    for r in src.split(';'):
        ids=find(r)
        if not ids: print('!! M sem malha',r)
        used.update(ids);ms+= [bp(i) for i in ids]
    # per-part decimation proportional to sqrt-ish area
    A=np.array([trimesh.Trimesh(v,f,process=False).area for v,f in ms]);w=A**.75;w/=w.sum()
    return cat([simp(v,f,max(60,t*x)) for (v,f),x in zip(ms,w)])
def fem(src,t):
    ms=[]
    for s in re.split(r';(?=H:)',src):
        _,fn,rx=s.split(':',2);fn=(K+fn[3:] if fn.startswith('/K/') else fn)+'.glb'
        g=[x for n,x in scene(fn).items() if re.fullmatch(rx,n)]
        if not g: print('!! F sem malha',s)
        ms+=g
    A=np.array([trimesh.Trimesh(v,f,process=False).area for v,f in ms]);w=A**.75;w/=w.sum()
    return cat([simp(v,f,max(40,t*x)) for (v,f),x in zip(ms,w)])
for row in CAT.strip().split('\n'):
    # regexes may contain '|': split from both ends
    p=row.split('|');idb,lay,dep,g,nm,fn=p[:6];t=int(p[-1]);mid='|'.join(p[6:-1])
    i=mid.rfind('|H:') if '|H:' in mid else mid.rfind('|')
    if '|H:' in mid: i=mid.find('|H:')
    ms,fsrc=mid[:i],mid[i+1:]
    sided='{S}' in mid or '{H}' in mid or '{h}' in mid
    for S,H,si in ([('right','R',0),('left','L',1)] if sided else [(None,None,0)]):
        r=lambda x:x.replace('{S}',S or '').replace('{H}',H or '').replace('{h}',(H or '').lower())
        id=idb+('-'+'de'[si] if sided else '');name=nm+(' '+G[g].split()[si] if sided else '')
        if sided and '(' in nm: a,b=nm.split(' (',1);name=a+' '+G[g].split()[si]+' ('+b
        m=None
        if r(ms)=='@cord': m=simp(*cat(scene('v1.3/models/VH_F_Spinal_Cord.glb').values()),t);m=(WI(m[0]),m[1]);mo='hra-adapt'
        elif ms: m=male(r(ms),t);mo='bp3d'
        e=dict(id=id,base=idb,layer=lay,depth=int(dep),name=name,info=fn)
        if m is not None: parts.setdefault(('m',lay),[]).append((id,*m));e['m']=mo
        if fsrc=='=': parts.setdefault(('f',lay),[]).append((id,W(m[0]),m[1]));e['f']='bp3d-adapt'
        elif fsrc: parts.setdefault(('f',lay),[]).append((id,*fem(r(fsrc),t)));e['f']='hra'
        meta.append(e)
for b in 'mf':
    s=np.load(f'skin_{b}.npz');parts[(b,'pele')]=[('pele',*simp(s['v'],s['f'],34000))]
meta.append(dict(id='pele',base='pele',layer='pele',depth=0,name='Pele',info='Barreira contra infecções, perda de água e variações de temperatura.',m='bp3d',f='hra'))
# common origin: feet at y=0
tot={}
for (b,l),ps in parts.items():
    dy=0 if b=='m' else -float(np.load('skin_f.npz')['v'][:,1].min()); dz=(-.05 if b=='m' else .06)
    ps=[(n,v+np.array([0,dy,dz]),f) for n,v,f in ps]
    write_glb(f'{OUT}{b}-{l}.glb',ps);k=sum(len(f) for _,_,f in ps);tot[b]=tot.get(b,0)+k;print(b,l,len(ps),k,os.path.getsize(f'{OUT}{b}-{l}.glb')//1024,'KB')
print(tot)
json.dump(meta,open('/home/claude/work/structures.json','w'),ensure_ascii=False)
un=[FILES[i] for i in FILES if i not in used];print('fora:',len(un),'; '.join(sorted(n for n in un if not n.startswith('left'))))
