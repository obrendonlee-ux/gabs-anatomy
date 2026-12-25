from lib import *
V13='v1.3/models/';V14='v1.4/models/'
D={}
def part(o,id,name,info,srcs,t,col=None): D.setdefault(o,[]).append((id,name,info,srcs,t,col))
H=V13+'VH_F_Heart.glb';VS=V14+'3d-vh-f-blood-vasculature.glb'
for a in [('ve','Ventrículo esquerdo','Parede mais espessa: ejeta o sangue para a aorta e o corpo todo.','left_ventricle',9000),('vd','Ventrículo direito','Ejeta o sangue para os pulmões pela valva pulmonar.','right_ventricle',7000),('ae','Átrio esquerdo','Recebe sangue oxigenado das veias pulmonares.','left_cardiac_atrium',5000),('ad','Átrio direito','Recebe o sangue das veias cavas. Aloja o nó sinoatrial.','right_cardiac_atrium',5000),('septo','Septo interventricular','Parede muscular entre os ventrículos.','interventricular_septum',2500),('mitral','Valva mitral','Entre átrio e ventrículo esquerdos.','mitral_valve',2500),('tric','Valva tricúspide','Entre átrio e ventrículo direitos.','tricuspid_valve',2500),('vaortica','Valva aórtica','Saída do ventrículo esquerdo.','aortic_valve',2000),('vpulm','Valva pulmonar','Saída do ventrículo direito.','pulmonary_valve',2000),('papilares','Músculos papilares','Tensionam as cordas tendíneas e evitam o refluxo nas valvas.','papillary.*',3000)]:
    part('coracao',a[0],a[1],a[2],[(H,a[3])],a[4])
part('coracao','aorta','Aorta (arco e porção ascendente)','Recebe o sangue do ventrículo esquerdo.',[(VS,'aortic_arch|ascending_aorta')],2000)
part('coracao','art-pulm','Tronco e artérias pulmonares','Levam o sangue aos pulmões.',[(VS,'pulmonary_(trunk|artery_.)')],2500)
part('coracao','veias-pulm','Veias pulmonares','Trazem sangue oxigenado ao átrio esquerdo.',[(VS,'pulmonary_vein.*')],2000)
part('coracao','vcs','Veia cava superior','Drena cabeça, pescoço, braços e tórax.',[(VS,'superior_vena_cava')],800)
part('coracao','coron','Artérias coronárias','Nutrem o músculo cardíaco.',[(VS,'.*(coronary_artery|circumflex.*|marginal_(branch|artery)|anterior_descending.*|posterior_left_ventricular.*)')],5000)
part('coracao','vcard','Veias cardíacas','Drenam o miocárdio para o seio coronário.',[(VS,'.*cardiac_vein|coronary_sinus|left_marginal_vein|posterior_vein.*|oblique_vein.*')],4000)
L=V14+'3d-vh-f-lung.glb';sg='_bronchopulmonary_segm.*'
for a in [('lsd','Lobo superior direito','Segmentos apical, anterior e posterior.','right_(apical|anterior|posterior)'+sg),('lmd','Lobo médio direito','Existe só no pulmão direito.','right_(lateral|medial)'+sg),('lid','Lobo inferior direito','Maior área em contato com o diafragma.','right_(superior|.*basal)'+sg),('lse','Lobo superior esquerdo','Tem a incisura cardíaca.','left_(apical|anterior|posterior)'+sg),('ling','Língula','Porção do lobo superior esquerdo, equivalente ao lobo médio.','lingula.*'+sg),('lie','Lobo inferior esquerdo','Avaliado na ausculta das bases, nas costas.','left_(superior|.*basal)'+sg)]:
    part('pulmoes',a[0],a[1],a[2],[(L,a[3])],6000)
part('pulmoes','bronq','Brônquios lobares e segmentares','Ramos que levam o ar a cada parte do pulmão.',[(L,'.*bronch(us|i)')],12000)
part('pulmoes','bprinc','Brônquios principais','O direito é mais largo e vertical: aspirações vão mais para ele.',[(V14+'3d-vh-f-main-bronchus.glb','.*_main_bronchus')],2500)
part('pulmoes','traq','Traqueia','Divide-se em dois brônquios na carina.',[(V14+'3d-vh-f-trachea.glb','.*')],5000)
part('traqueia','traq','Traqueia','Tubo de cerca de 10 a 12 cm no adulto.',[(V14+'3d-vh-f-trachea.glb','trachea')],4000)
part('traqueia','aneis','Cartilagens traqueais','Anéis em C que mantêm a via aérea aberta.',[(V14+'3d-vh-f-trachea.glb','tracheal_cartilage')],7000)
part('traqueia','carina','Carina','Ponto de divisão, muito sensível: tocá-la desencadeia tosse.',[(V14+'3d-vh-f-trachea.glb','carina')],1500)
part('traqueia','bprinc','Brônquios principais','Seguem para cada pulmão.',[(V14+'3d-vh-f-main-bronchus.glb','.*_main_bronchus')],3000)
part('traqueia','cbronq','Cartilagens brônquicas','Sustentam os brônquios principais.',[(V14+'3d-vh-f-main-bronchus.glb','cartilage.*')],5000)
X=V14+'3d-vh-f-larynx.glb'
for a in [('tireoidea','Cartilagem tireóidea','Forma a proeminência laríngea ("pomo de adão").','thyroid_cartilage'),('cricoidea','Cartilagem cricóidea','Único anel completo da via aérea.','cricoid_cartilage'),('epiglote','Epiglote','Cobre a entrada da laringe ao engolir.','epiglotic_cartilage'),('aritenoideas','Cartilagens aritenóideas','Movem as pregas vocais.','arytenoid.*'),('corniculadas','Cartilagens corniculadas','Pequenas cartilagens no ápice das aritenóideas.','corniculate.*')]:
    part('laringe',a[0],a[1],a[2],[(X,a[3])],5000)
B='v2.0/models/3d-vh-f-allen-brain.glb'
for a in [('frontal','Lobo frontal','Planejamento, personalidade, fala e movimento voluntário.','.*(frontal_(gyrus|pole|operculum)|frontomarginal|precentral|orbital|gyrus_rectus|rostral_gyrus|paracentral_lobule_ros|inferior_frontal).*',16000),('parietal','Lobo parietal','Sensações do corpo e noção de espaço.','(postcentral|angular|supramarginal|supraparietal|precuneus|parietal_operc|paracentral_lobule_caud).*',12000),('temporal','Lobo temporal','Audição, compreensão da linguagem e memória.','(.*temporal_(gyrus|pole)|occipitotemporal.*temporal_part|planum.*|.*parahippocampal_gyrus|.*Heschls.*|perirhinal.*)_.',12000),('occipital','Lobo occipital','Visão.','(.*occipital_(gyrus|pole)|cuneus|lingual.*|lateral_occipitotemporal.*)_.',8000),('insula','Ínsula','Emoção, dor e sensações internas.','.*insular.*_.',2500),('cingulo','Giro do cíngulo','Emoções e motivação.','(para)?cingulate.*',3000),('cerebelo','Cerebelo','Coordenação e equilíbrio.','.*of_cerebellum.*|cerebellar_vermis.*',14000),('tronco','Tronco encefálico','Mesencéfalo, ponte e bulbo: funções vitais.','(.*pons|.*medulla_oblongata|midbrain.*|cerebral_peduncle.*|inferior_olive|pontine_teg.*|middle_cerebellar.*)_.',7000),('caloso','Corpo caloso','Liga os dois hemisférios.','corpus_callosum.*',4000),('talamo','Tálamo','Retransmite sensações ao córtex.','(thalamus|.*of_thalamus|pulvinar.*)_.',2500),('hipot','Hipotálamo','Controla temperatura, fome, sede e hormônios.','(hypothalamus|.*of_HTH)_.',1500),('hipoc','Hipocampo','Forma novas memórias.','.*of_hippocampus.*',3000),('base','Núcleos da base','Regulam o movimento.','(.*caudate|putamen|.*globus_pallidus|posteroventral_putamen)_.',4000),('ventr','Ventrículos encefálicos','Cavidades com líquido cerebrospinal.','.*ventricle.*',4000)]:
    part('encefalo',a[0],a[1],a[2],[(B,a[3])],a[4])
S=V13+'VH_F_Spinal_Cord.glb'
for a in [('cerv','Segmentos cervicais (C1–C8)','Pescoço, diafragma (C3–C5) e braços.','C._seg.*'),('tor','Segmentos torácicos (T1–T12)','Tronco e parte do sistema simpático.','.*thoracic.*'),('lomb','Segmentos lombares (L1–L5)','Quadril e parte das pernas.','.*lumbar.*'),('sac','Segmentos sacrais','Pernas, bexiga e intestino.','.*sacral.*')]:
    part('medula-espinal',a[0],a[1],a[2],[(S,a[3])],6000)
K_=V13+'VH_F_Kidney_L.glb';U=V13+'VH_F_Ureter_L.glb'
for a in [('capsula','Cápsula renal','Membrana fibrosa que envolve o rim.',(K_,'kidney_capsule.*'),7000),('cortex','Córtex renal','Camada externa, onde ficam os glomérulos.',(K_,'outer_cortex.*'),8000),('colunas','Colunas renais','Extensões do córtex entre as pirâmides.',(K_,'renal_column.*'),6000),('piramides','Pirâmides renais (medula)','Contêm alças de Henle e ductos coletores.',(K_,'renal_pyramid.*'),9000),('papilas','Papilas renais','Pontas das pirâmides, por onde a urina sai.',(U,'renal_papilla.*'),4000),('calices','Cálices','Recolhem a urina das papilas.',(U,'.*calyx.*'),8000),('pelve','Pelve renal','Funil que conduz a urina ao ureter.',(U,'renal_pelvis.*'),2500),('ureter','Ureter','Leva a urina à bexiga por peristalse.',(U,'left_ureter'),1200)]:
    part('rins',a[0],a[1],a[2],[a[3]],a[4])
Lv=V13+'VH_F_Liver.glb'
for a in [('dir','Lobo direito','Maior porção do fígado.','right_.*segment'),('esq','Lobo esquerdo','Estende-se para a esquerda, sobre o estômago.','left_.*segment1?'),('caudado','Lobo caudado','Parte posterior, junto à veia cava inferior.','caudate_lobe'),('quadrado','Lobo quadrado','Vizinho à vesícula biliar.','quadrate_lobe'),('porta','Porta do fígado','Entrada da veia porta e da artéria hepática.','porta_hepatis'),('lig','Ligamentos hepáticos','Fixam o fígado ao diafragma e à parede abdominal.','.*ligament.*|ligamentum.*')]:
    part('figado',a[0],a[1],a[2],[(Lv,a[3])],9000)
P='v2.0/models/3d-vh-f-pancreas.glb'
print([n for n in scene(P)])
for a in [('cabeca','Cabeça do pâncreas','Encaixada na curva do duodeno.','head.*'),('unc','Processo uncinado','Projeção da cabeça atrás dos vasos mesentéricos.','ucinate.*|uncinate.*'),('colo','Colo do pâncreas','Fica à frente da veia porta.','neck.*'),('corpo','Corpo do pâncreas','Passa atrás do estômago.','body.*'),('cauda','Cauda do pâncreas','Aponta para o baço; rica em ilhotas.','tail.*')]:
    part('pancreas',a[0],a[1],a[2],[(P,a[3])],3500)
I=V13+'VH_F_Small_Intestine.glb'
for a in [('duod','Duodeno','Primeiros 25 cm; recebe bile e suco pancreático.','duoden.*',5000),('jej','Jejuno','Principal local de absorção de nutrientes.','jejenum',12000),('ile','Íleo','Absorve B12 e sais biliares; termina na valva ileocecal.','ileum.*',12000),('oddi','Ampola e esfíncter hepatopancreáticos','Controlam a saída de bile e suco pancreático.','sphincter.*',1500)]:
    part('intestino-delgado',a[0],a[1],a[2],[(I,a[3])],a[4])
C_=V13+'SBU_F_Intestine_Large.glb'
for a in [('ceco','Ceco','Primeira parte do intestino grosso.','caecum'),('valva','Valva ileocecal','Evita que o conteúdo volte ao íleo.','ileocecal.*'),('apend','Apêndice vermiforme','Tecido linfoide; sua inflamação é a apendicite.','vermiform.*'),('asc','Cólon ascendente','Sobe pelo lado direito; fezes ainda líquidas.','ascending_colon'),('fdir','Flexura direita (hepática)','Curva sob o fígado.','hepatic_flex.*'),('trans','Cólon transverso','Cruza o abdome.','transverse_colon'),('fesq','Flexura esquerda (esplênica)','Curva junto ao baço.','splenic_flex.*'),('desc','Cólon descendente','Desce pelo lado esquerdo.','descending_colon'),('sig','Cólon sigmoide','Trecho em S antes do reto.','sigmoid_colon'),('reto','Reto','Armazena as fezes antes da evacuação.','rectum')]:
    part('intestino-grosso',a[0],a[1],a[2],[(C_,a[3])],3500)
Bl=V13+'VH_F_Urinary_Bladder.glb'
for a in [('corpo','Corpo da bexiga','Músculo detrusor: relaxa ao encher, contrai ao esvaziar.','fundus.*dome'),('fundo','Fundo (base) da bexiga','Parte posterior e inferior.','fundus.*base'),('trig','Trígono','Área entre os óstios dos ureteres e a uretra.','trigone.*'),('ost','Óstios ureterais','Onde os ureteres desembocam.','ureteral.*'),('colo','Colo da bexiga','Saída para a uretra.','.*neck.*')]:
    part('bexiga',a[0],a[1],a[2],[(Bl,a[3])],5000)
Ut=V13+'VH_F_Uterus.glb'
for a in [('fundo','Fundo do útero','Parte superior; sua altura é medida no pré-natal e no pós-parto.','fundus.*'),('corpo','Corpo do útero','Aloja a gestação.','body_of.*|(anterior|posterior)_wall.*|cornua'),('istmo','Segmento inferior (istmo)','Entre o corpo e o colo.','lower.*'),('colo','Colo do útero','Dilata no parto; local do exame preventivo.','cervix'),('ost','Óstios do colo','Aberturas interna e externa do canal cervical.','.*cervical_os')]:
    part('utero',a[0],a[1],a[2],[(Ut,a[3])],5000)
part('utero','tubas','Tubas uterinas','Captam o óvulo e são o local habitual da fecundação.',[(V13+'VH_F_Fallopian_Tube_L.glb','.*'),(V13+'VH_F_Fallopian_Tube_R.glb','.*')],9000)
part('utero','ovarios','Ovários','Produzem óvulos e hormônios.',[(V13+'VH_F_Ovary_L.glb','.*'),(V13+'VH_F_Ovary_R.glb','.*')],900)
for i,n,rx,inf in [('amp','Ampola','ampulla.*','Trecho mais largo; local habitual da fecundação.'),('ist','Istmo','isthmus.*','Trecho estreito, junto ao útero.'),('inf','Infundíbulo','.*infundibulum.*','Funil próximo ao ovário.'),('fim','Fímbrias','fi[mb]?bria.*','Franjas que captam o óvulo.')]:
    part('ovarios',i,n+' da tuba uterina',inf,[(V13+f'VH_F_Fallopian_Tube_{h}.glb',rx) if 0 else (V13+f'VH_F_Fallopian_Tube_{h}.glb','uterine_tube_infundibulum.*' if i=='inf' else rx) for h in 'LR'],4500)
part('ovarios','ov','Ovários','Armazenam os folículos e produzem hormônios.',[(V13+f'VH_F_Ovary_{h}.glb','.*') for h in 'LR'],900)
Pr=V13+'VH_M_Prostate.glb'
for a in [('perif','Zona periférica','Maior parte da próstata, palpável no toque retal; origem mais comum do câncer.','peripheral.*'),('central','Zona central','Envolve os ductos ejaculatórios.','central.*'),('trans','Zona de transição','Cresce na hiperplasia benigna e pode comprimir a uretra.','transition.*'),('estroma','Estroma fibromuscular anterior','Tecido de sustentação, à frente.','anterior_fibro.*'),('ves','Vesículas seminais','Produzem a maior parte do líquido do sêmen.','seminal_vesicle'),('deferente','Ductos deferentes','Trazem os espermatozoides.','vas_def.*'),('ejac','Ductos ejaculatórios e colículo','Levam o sêmen à uretra.','ejac.*|seminal_coll.*|prostatic_utr.*')]:
    part('prostata',a[0],a[1],a[2],[(Pr,a[3])],7000)
E_=V14+'3d-vh-f-eye-l.glb'
for a in [('esclera','Esclera','O "branco do olho": camada externa resistente.','sclera.*|corneo_scl.*',6000),('cornea','Córnea','Janela transparente que mais desvia a luz.','cornea_.',3000),('iris','Íris','Parte colorida; controla o tamanho da pupila.','iris.*',5000),('pupila','Pupila','Abertura por onde a luz entra.','pupil.*',800),('cristalino','Cristalino (lente)','Ajusta o foco. Sua opacidade é a catarata.','lens_.',2500),('zonula','Corpo ciliar e zônula','Mudam a forma do cristalino; produzem o humor aquoso.','ciliary.*|suspensory.*',9000),('coroide','Coroide','Camada rica em vasos.','optic_choroid.*',4000),('retina','Retina','Converte a luz em sinais nervosos.','retina.*|ora_serr.*',5000),('macula','Mácula e fóvea','Visão central e de detalhes.','macula.*|fovea.*',1200),('disco','Disco óptico','Saída do nervo óptico: o ponto cego.','optic_disc.*',1000),('vitreo','Humor vítreo','Gel que preenche o olho.','vitreous.*',3000),('aquoso','Humor aquoso','Líquido que nutre córnea e cristalino.','aqueous.*',2000),('dren','Canal de Schlemm e malha trabecular','Drenam o humor aquoso; falha na drenagem eleva a pressão ocular.','schlemm.*|trabec.*',3000)]:
    part('olho',a[0],a[1],a[2],[(E_,a[3])],a[4])
M=V13+'3d-vh-f-mammary-gland-l.glb'
for a in [('lobos','Lobos mamários','Contêm os lóbulos que produzem leite.','mammary_lobes.*',22000),('ductos','Ductos lactíferos','Conduzem o leite até a papila.','main_lactiferous_(ducts|sinuses).*',9000),('lig','Ligamentos suspensores','Sustentam a mama.','suspensory.*',9000),('papila','Papila e aréola','Por onde o leite sai.','nipple.*|areola.*',5000)]:
    part('mama',a[0],a[1],a[2],[(M,a[3])],a[4])
KN=V13+'VH_F_Knee_L.glb';PV=V13+'VH_F_Pelvis.glb'
for a in [('femur','Fêmur','Osso da coxa.',(KN,'femur_L'),5000),('patela','Patela','Protege e dá alavanca ao joelho.',(KN,'patella_L'),1500),('tibia','Tíbia','Suporta o peso.',(KN,'tibia_L'),4000),('fibula','Fíbula','Osso lateral fino da perna.',(KN,'fibula_L'),2000),('cart','Cartilagem articular','Superfície lisa que reduz o atrito.',(KN,'articular.*'),3500),('menisco','Meniscos','Amortecem e estabilizam o joelho.',(KN,'meniscus.*'),2500),('quadril','Osso do quadril','Recebe a cabeça do fêmur no acetábulo.',(PV,'.*_compact_bone_L'),6000)]:
    part('ossos',a[0],a[1],a[2],[a[3]],a[4])
import catalog
def bpart(o,id,n,inf,rx,t): part(o,id,n,inf,[('BP',rx)],t)
bpart('estomago','est','Estômago','Peça única: fundo, corpo, antro e piloro não estão separados neste modelo.','stomach',9000)
bpart('estomago','eso','Esôfago','Entra no estômago pela cárdia.','esophagus',1500)
bpart('estomago','duo','Duodeno','Recebe o quimo pelo piloro.','duodenum',5000)
bpart('diafragma','dia','Diafragma','Cúpula muscular. Desce ao contrair.','diaphragm',12000)
bpart('diafragma','cost','Costelas inferiores','Ponto de origem da parte costal do diafragma.','(left|right) (seventh|eighth|ninth|tenth|eleventh|twelfth) rib',9000)
bpart('diafragma','col','Coluna lombar','Origem dos pilares do diafragma.','(first|second|third) lumbar vertebra',4000)
out='/home/claude/app/public/models/orgaos/';os.makedirs(out,exist_ok=True);meta={}
for o,ps in D.items():
    G=[];MM=[]
    for id,n,inf,srcs,t,col in ps:
        ms=[]
        for f,rx in srcs:
            if f=='BP': g=[bp(i) for i in find(rx)]
            else: g=[x for k,x in scene(f).items() if re.fullmatch(rx,k)]
            if not g: print('!!',o,id,rx,list(scene(f))[:20] if f!='BP' else '')
            ms+=g
        A=np.array([trimesh.Trimesh(v,f,process=False).area for v,f in ms]);w=A**.75;w/=w.sum()
        v,f=cat([simp(v,f,max(60,t*x)) for (v,f),x in zip(ms,w)]);G.append((id,v,f));MM.append(dict(id=id,name=n,info=inf))
    if o=='rins':
        ymin=G[0][1][:,1].min()-.018; G=[(n,v,f[(v[f][:,:,1].mean(1)>ymin)]) for n,v,f in G]
        def lim(v,f):
            u,i=np.unique(f,return_inverse=True);return v[u],i.reshape(f.shape)
        G=[(n,*lim(v,f)) for n,v,f in G]
    av=np.vstack([v for _,v,_ in G]);c=(av.min(0)+av.max(0))/2;s=np.linalg.norm(av-c,axis=1).max()
    write_glb(out+o+'.glb',[(n,(v-c)/s,f) for n,v,f in G]);meta[o]=dict(parts=MM,source='BodyParts3D' if o in('estomago','diafragma') else 'HRA')
    print(o,sum(len(f) for _,_,f in G),os.path.getsize(out+o+'.glb')//1024)
json.dump(meta,open('details.json','w'),ensure_ascii=False)
