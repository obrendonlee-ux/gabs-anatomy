from lib import *
C1='v1.3/models/'
v,f=scene(C1+'3d-vh-f-skin.glb')['skin'];V,F=simp(v,f,60000);np.savez('skin_f.npz',v=V,f=F)
write_glb('skin_f.glb',[('skin',V,F)])
P=[]
for g in ['v1.3/models/VH_F_Heart','v1.3/models/VH_F_Kidney_L','v1.3/models/VH_F_Kidney_R','v1.3/models/VH_F_Liver','v1.3/models/VH_F_Pelvis','v1.3/models/VH_F_Spinal_Cord','v1.3/models/VH_F_Uterus','v1.3/models/VH_F_Urinary_Bladder','v1.4/models/3d-vh-f-larynx','v1.3/models/SBU_F_Intestine_Large','v1.3/models/VH_F_Small_Intestine','v1.4/models/3d-vh-f-blood-vasculature','v1.3/models/VH_F_Spleen','v2.0/models/3d-vh-f-allen-brain','v1.4/models/3d-vh-f-trachea','v1.3/models/VH_F_Knee_L','v1.3/models/VH_F_Knee_R','v1.3/models/3d-vh-f-mammary-gland-l','v1.3/models/VH_F_Ovary_L','v1.3/models/VH_F_Ovary_R']:
    import subprocess
    if not os.path.exists(C+g+'.glb'): subprocess.run(['git','checkout','HEAD','--',g+'.glb'],cwd=C)
    vv,ff=cat(scene(g+'.glb').values());vv,ff=simp(vv,ff,8000);P.append((g.split('/')[-1],vv,ff))
for n in ['sternum-female/v1.0/raw/3d-vh-f-sternum.glb','manubrium-female/v1.0/raw/3d-vh-f-manubrium.glb']:
    vv,ff=cat(scene(K+n).values());P.append((n[:7],*simp(vv,ff,3000)))
write_glb('fin.glb',P)
for n,a,b in P: print(n,a.min(0).round(3),a.max(0).round(3))
