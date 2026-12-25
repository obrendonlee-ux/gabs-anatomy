from lib import *
from scipy.spatial import cKDTree
from scipy.interpolate import RBFInterpolator
C1='v1.3/models/'
def bpn(rx):
    ids=find(rx); assert ids,rx; return cat([bp(i) for i in ids])[0]
def hr(f,rx='.*'):
    s=scene(f if f.startswith('/') else f); m=[g for n,g in s.items() if re.fullmatch(rx,n)]; assert m,(f,rx); return cat(m)[0]
rng=np.random.default_rng(1)
def fps(p,k):
    i=[int(np.argmin(p[:,1]))];d=np.linalg.norm(p-p[i[0]],axis=1)
    while len(i)<k: j=int(np.argmax(d));i.append(j);d=np.minimum(d,np.linalg.norm(p-p[j],axis=1))
    return p[i]
src=[];dst=[];tag=[]
def add(a,b,t): src.append(a);dst.append(b);tag.append((t,len(a)))
def icp(a,b,k,name,it=40,affine=True):
    a=a[rng.choice(len(a),min(len(a),4000),False)];b=b[rng.choice(len(b),min(len(b),4000),False)]
    qa=np.percentile(a,[1,99],axis=0);qb=np.percentile(b,[1,99],axis=0)
    s=(qb[1]-qb[0])/(qa[1]-qa[0]); A=np.diag(s);t=qb.mean(0)-A@qa.mean(0)
    tb=cKDTree(b)
    if affine:
      for _ in range(it):
        x=a@A.T+t; d,i=tb.query(x); ta=cKDTree(x); d2,j=ta.query(b)
        X=np.vstack([a,a[j]]);Y=np.vstack([b[i],b]);w=np.r_[d,d2];ok=w<=np.percentile(w,90);X=X[ok];Y=Y[ok]
        M=np.linalg.lstsq(np.c_[X,np.ones(len(X))],Y,rcond=None)[0];A=M[:3].T;t=M[3]
    sv=np.linalg.svd(A)[1]; r=tb.query(a@A.T+t)[0].mean()*1000
    print(name,'scale',sv.round(2),'resid mm',r.round(1))
    p=fps(a,k); add(p,p@A.T+t,name)
for S,h in (('left','L'),('right','R')):
    kn=C1+f'VH_F_Knee_{h}.glb'
    names=list(scene(kn)); 
    if h=='L': print(names)
    icp(bpn(S+' femur'),hr(kn,'.*[Ff]emur.*'),24,S+'femur')
    icp(bpn(S+' tibia'),hr(kn,'.*[Tt]ibia(?!.*fib).*'),16,S+'tibia')
    icp(bpn(S+' hip bone'),hr(C1+'VH_F_Pelvis.glb',f'(ilium|ischium|pubis)_compact_bone_{h}'),22,S+'hip')
    
    icp(bpn('(upper|lower) lobe of right lung|middle lobe of lung' if S=='right' else '(upper|lower) lobe of left lung'),hr('v1.4/models/3d-vh-f-lung.glb',('(left|lingula)' if S=='left' else 'right')+'.*segm.*'),12,S+'lung',affine=False)
    icp(bpn(S+' kidney'),hr(C1+f'VH_F_Kidney_{h}.glb','kidney_capsule.*'),6,S+'kid',affine=False)
icp(bpn('sacrum'),hr(C1+'VH_F_Pelvis.glb','sacrum'),12,'sacrum')
icp(bpn('body of sternum'),hr(K+'sternum-female/v1.0/raw/3d-vh-f-sternum.glb'),10,'sternum',affine=False)
icp(bpn('manubrium'),hr(K+'manubrium-female/v1.0/raw/3d-vh-f-manubrium.glb'),8,'manub',affine=False)
icp(bpn('.*(gyrus|occipital lobe)'),hr('v2.0/models/3d-vh-f-allen-brain.glb','.*gyr.*|.*pole.*'),24,'brain',affine=False)
icp(bpn('cerebellum'),hr('v2.0/models/3d-vh-f-allen-brain.glb','.*of_cerebellum.*'),10,'cereb',affine=False)
icp(bpn('thyroid cartilage'),hr('v1.4/models/3d-vh-f-larynx.glb','thyroid_cartilage'),8,'larynx',affine=False)
icp(bpn('liver'),hr(C1+'VH_F_Liver.glb','capsule.*|.*segment.*'),12,'liver',affine=False)
icp(bpn('spleen'),hr(C1+'VH_F_Spleen.glb'),6,'spleen',affine=False)
# eyes: BP eyeball mesh may hold both
e=bpn('eyeball|left eyeball|right eyeball')
for sg,h in ((1,'l'),(-1,'r')):
    a=e[e[:,0]*sg>0]; b=hr(f'v1.4/models/3d-vh-f-eye-{h}.glb','sclera.*'); print('eye',len(a))
    if len(a): add(a.mean(0)[None],b.mean(0)[None],'eye')
# spinal canal
cord=hr(C1+'VH_F_Spinal_Cord.glb')
vn=['atlas','axis']+[x+' cervical vertebra' for x in 'third fourth fifth sixth seventh'.split()]+[x+' thoracic vertebra' for x in 'first second third fourth fifth sixth seventh eighth ninth tenth eleventh twelfth'.split()]+[x+' lumbar vertebra' for x in 'first second third fourth fifth'.split()]
can=[]
for n in vn:
    p=bpn(n);cx=np.median(p[:,0]);q=np.sort(p[abs(p[:,0]-cx)<.0025][:,2]);g=np.diff(q);i=np.argmax(np.where((g>.008),g,0));y=(p[:,1].min()+p[:,1].max())/2
    z=(q[i]+q[i+1])/2; can.append([cx,y,z,g[i]])
can=np.array(can);print((can*1000).round())
np.save('canal.npy',can)
# cord levels: C1..L1 vertebrae map linearly in arc to cord top..conus
top,bot=cord[:,1].max()-.006,cord[:,1].min()+.012
ys=can[:20,1]; yt=bot+(ys-ys[19])/(ys[0]-ys[19])*(top-bot)
tgt=[]
for y in yt:
    s=cord[abs(cord[:,1]-y)<.006];tgt.append([s[:,0].mean(),y,s[:,2].mean()])
tgt=np.array(tgt); add(can[:20,:3],tgt,'canal')
S0=dict(np.load('skin_m.npz'));S1=dict(np.load('skin_f.npz'))
def dense(s):
    m=trimesh.Trimesh(s['v'],s['f'],process=False);p,_=trimesh.sample.sample_surface(m,400000,seed=0);return p
P0,P1=dense(S0),dense(S1)
def ring(P,c,d,u,rad,n=8,th=.006):
    d=d/np.linalg.norm(d);u=u-d*(u@d);u/=np.linalg.norm(u);w=np.cross(d,u)
    q=P-c;m=(abs(q@d)<th)&(np.linalg.norm(q-np.outer(q@d,d),axis=1)<rad);q=q[m];x,y=q@u,q@w
    cc=np.array([(x.min()+x.max())/2,(y.min()+y.max())/2]);x-=cc[0];y-=cc[1];a=np.arctan2(y,x);r=np.hypot(x,y);c2=c+u*cc[0]+w*cc[1];out=[]
    for k in range(n):
        an=-np.pi+2*np.pi*k/n;df=abs((a-an+np.pi)%(2*np.pi)-np.pi);s=df<.16
        rr=np.percentile(r[s],90) if s.sum()>3 else np.percentile(r,50);out.append((rr,u*np.cos(an)+w*np.sin(an)))
    return c2,out
def addring(c0,r0,c1,r1,sh,t):
    add(np.array([c0+r*d for r,d in r0]+[c0]),np.array([c1+r*sh*d for r,d in r1]+[c1]),t)
X=np.array([1.,0,0]);Y=np.array([0,1.,0]);Z=np.array([0,0,1.])
# legs, matched through femur/tibia ends
for sg,S,h in ((1,'left','L'),(-1,'right','R')):
    fe,ti=bpn(S+' femur'),bpn(S+' tibia');kn=C1+f'VH_F_Knee_{h}.glb';Fe=hr(kn,'.*[Ff]emur.*');Ti=hr(kn,'.*[Tt]ibia(?!.*fib).*')
    def ax(p):lo=p[p[:,1]<np.percentile(p[:,1],4)].mean(0);hi=p[p[:,1]>np.percentile(p[:,1],96)].mean(0);return hi,lo
    a,b=ax(fe),ax(Fe)
    for t in (.3,.5,.7,.9):
        c0=a[0]+(a[1]-a[0])*t;c1=b[0]+(b[1]-b[0])*t
        q0=P0[P0[:,0]*sg>.002];q1=P1[(P1[:,0]*sg>.002)]
        addring(*ring(q0,c0,-Y,X,.14),*ring(q1,c1,-Y,X,.15),.84,'thigh')
    a,b=ax(ti),ax(Ti)
    for t in (.12,.3,.5,.75,.97):
        c0=a[0]+(a[1]-a[0])*t;c1=b[0]+(b[1]-b[0])*t
        addring(*ring(P0[P0[:,0]*sg>0],c0,-Y,X,.12),*ring(P1[P1[:,0]*sg>0],c1,-Y,X,.12),.9,'calf')
    # foot box
    y0=.05
    def foot(P,y0):
        p=P[(P[:,0]*sg>0)&(P[:,1]<P[:,1].min()+y0)];lo,hi=np.percentile(p,[.5,99.5],axis=0);o=[]
        for zt in (.0,.25,.5,.75,1):
            zz=lo[2]+(hi[2]-lo[2])*zt;s=p[abs(p[:,2]-zz)<.008]
            for xx in (np.percentile(s[:,0],3),np.percentile(s[:,0],97)):
                o.append([xx,lo[1]+.004,zz]);o.append([xx,lo[1]+.02,zz])
        return np.array(o)
    add(foot(P0,y0),foot(P1,y0),'foot')
    # arms
    hu,ra,ul=bpn(S+' humerus'),bpn(S+' radius'),bpn(S+' ulna')
    s0=hu[hu[:,1]>hu[:,1].max()-.035].mean(0);e0=hu[hu[:,1]<hu[:,1].min()+.02].mean(0);w0=np.vstack([ra[ra[:,1]<ra[:,1].min()+.01],ul[ul[:,1]<ul[:,1].min()+.01]]).mean(0)
    s1=np.array([sg*.150,.525,-.085]);w1g=np.array([sg*.354,.078,-.05]);
    def cen(c,d):return ring(P1,c,d,Z,.075)[0]
    l0,l1=np.linalg.norm(e0-s0),np.linalg.norm(w0-e0)
    e1=s1+(w1g-s1)*l0/(l0+l1);e1=cen(e1,e1-s1);w1=cen(w1g,w1g-e1);w1=cen(w1,w1-e1)
    print(S,'S',s0,s1,'E',e0,e1,'W',w0,w1,np.linalg.norm(e1-s1),np.linalg.norm(w1-e1),l0,l1)
    fp=fps(hu[hu[:,1]>hu[:,1].max()-.05],6);k=.93;add(fp,s1+(fp-s0)*k,'shoulder')
    for A0,B0,A1,B1,ts in ((s0,e0,s1,e1,(.4,.6,.8,1.)),(e0,w0,e1,w1,(.2,.4,.6,.8,1.))):
        for t in ts:
            c0=A0+(B0-A0)*t;c1=A1+(B1-A1)*t
            if t==1. and B0 is e0: d0=w0-s0;d1=w1-s1
            else: d0=B0-A0;d1=B1-A1
            r0=.075;addring(*ring(P0[P0[:,0]*sg>.1],c0,d0,Z,r0),*ring(P1[P1[:,0]*sg>.12],c1,d1,Z,.075),.88 if t<.75 or B0 is e0 else .95,'arm')
    # fingers
    def tips(P,w,d):
        q=P[((P-w)@d>.05)&(np.linalg.norm(P-w,axis=1)<.24)&(P[:,0]*sg>.15)];T=cKDTree(q);r=np.linalg.norm(q-w,axis=1);loc=[i for i in range(len(q)) if r[i]>=r[T.query_ball_point(q[i],.013)].max()]
        return q[loc]
    t1=tips(P1,w1,(w1-e1)/np.linalg.norm(w1-e1));
    t0=np.array([ (lambda p:p[np.argmax(np.linalg.norm(p-w0,axis=1))])(bpn(f'distal phalanx of {S} {x}')) for x in ('thumb','index finger','middle finger','ring finger','little finger')])
    m0=np.array([ (lambda p:p[np.linalg.norm(p-w0,axis=1)<np.linalg.norm(p-w0,axis=1).min()+.006].mean(0))(bpn(f'proximal phalanx of {S} {x}')) for x in ('thumb','index finger','middle finger','ring finger','little finger')])
    print('tips',len(t1),t1.round(3).tolist())
    if len(t1)>=5:
        d1=(w1-e1)/np.linalg.norm(w1-e1)
        lat=np.array([d1[1],-d1[0],0])*-sg  # toward thumb (lateral) side guess
        ang=lambda t,w,d,l:np.arctan2((t-w)@l,(t-w)@d)
        o=np.argsort([-ang(t,w1,d1,lat) for t in t1]); t1=t1[o][:5]
        print('ord',t1.round(3).tolist(), [round(float(ang(t,w1,d1,lat)),2) for t in t1])
        if len(t1)==5:
            tt=t1-(t1-w1)/np.linalg.norm(t1-w1,axis=1,keepdims=True)*.006
            m1=w1+(tt-w1)*(np.linalg.norm(m0-w0,axis=1)/np.linalg.norm(t0-w0,axis=1))[:,None]
            add(t0,tt,'tips');add(m0,m1,'mcp');add((t0+m0)/2,(tt+m1)/2,'mid')
# torso and head rings, level map
def lv(p,q):return np.percentile(p[:,1],q)
bm,fm=bpn('manubrium'),hr(K+'manubrium-female/v1.0/raw/3d-vh-f-manubrium.glb')
L0=[lv(bpn('sacrum'),50),lv(bpn('sacrum'),99),lv(bpn('body of sternum'),1),lv(bm,99),P0[:,1].max()]
L1=[lv(hr(C1+'VH_F_Pelvis.glb','sacrum'),50),lv(hr(C1+'VH_F_Pelvis.glb','sacrum'),99),lv(hr(K+'sternum-female/v1.0/raw/3d-vh-f-sternum.glb'),1),lv(fm,99),P1[:,1].max()]
print('levels',np.round(L0,3),np.round(L1,3))
for y in list(np.linspace(L0[0]+.02,L0[2]-.01,5)):
    y1=np.interp(y,L0,L1);hw0=.165;hw1=.19
    addring(*ring(P0[abs(P0[:,0])<hw0],np.array([0,y,-.05+0*y]),-Y,X,.3),*ring(P1[abs(P1[:,0])<hw1],np.array([0,y1,-.05]),-Y,X,.3),.86,'abd')
for fr in (.12,.2,.3,.42,.55,.7,.85):
    y=L0[3]+(L0[4]-L0[3])*fr;y1=L1[3]+(L1[4]-L1[3])*fr
    c0=P0[abs(P0[:,1]-y)<.004];c1=P1[abs(P1[:,1]-y1)<.004]
    if fr<.25: c0=c0[abs(c0[:,0])<.08];c1=c1[abs(c1[:,0])<.09]
    addring(*ring(P0[abs(P0[:,0])<.1],np.array([0,y,c0[:,2].mean()]),-Y,X,.14),*ring(P1[abs(P1[:,0])<.1],np.array([0,y1,c1[:,2].mean()]),-Y,X,.14),.97,'head')
s=np.vstack(src);d=np.vstack(dst)
soft={'leftlung':3e-3,'rightlung':3e-3,'liver':1e-2,'spleen':1e-2,'leftkid':1e-2,'rightkid':1e-2,'abd':1e-3,'thigh':3e-4,'calf':3e-4,'arm':3e-4,'canal':3e-5,'sternum':3e-5,'manub':3e-5}
w=np.concatenate([np.full(n,soft.get(t,3e-5)) for t,n in tag])
lab0=np.concatenate([[t]*n for t,n in tag])
m=~np.isin(lab0,['arm','abd','tips','mcp','mid','thigh','calf','foot']);
W1=RBFInterpolator(s[m],d[m],kernel='thin_plate_spline',smoothing=np.maximum(w[m],3e-3),degree=1)
rb=fps(bpn('(left|right) .* rib|(left|right) .*costal cartilage'),90)
s=np.vstack([s,rb]);d=np.vstack([d,W1(rb)]);w=np.r_[w,np.full(90,4e-5)];tag.append(('ribs',90))
_l=np.concatenate([[t]*n for t,n in tag]);_o=~((_l=='arm')&(cKDTree(bpn('(left|right) .* rib')).query(s)[0]<.045))
s,d,w=s[_o],d[_o],w[_o];_L=_l[_o]
keep=[];T=cKDTree(s);bad=set()
for i in np.argsort(w,kind='stable'):
    if i in bad: continue
    keep.append(i);bad.update(j for j in T.query_ball_point(s[i],.006) if j!=i)
s,d,w=s[keep],d[keep],w[keep];lab=_L[keep]
W=RBFInterpolator(s,d,kernel='thin_plate_spline',smoothing=w,degree=1)
r=np.linalg.norm(W(s)-d,axis=1)*1000
for t in dict.fromkeys(lab): print(t,r[lab==t].mean().round(1),r[lab==t].max().round(1),end='; ')
np.savez('ctrl.npz',s=s,d=d,w=w)
