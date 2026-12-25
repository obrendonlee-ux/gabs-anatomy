# id | camada | prof | gênero | nome | função | fonte M (regex BodyParts3D) | fonte F ('=' adaptado do M; H:arquivo:regex) | tris
# {S}=left/right {H}=L/R ; linhas com {S} geram par D/E
Kn='v1.3/models/VH_F_Knee_{H}';Pv='v1.3/models/VH_F_Pelvis';Ht='v1.3/models/VH_F_Heart';Vs='v1.4/models/3d-vh-f-blood-vasculature';Lg='v1.4/models/3d-vh-f-lung';Br='v2.0/models/3d-vh-f-allen-brain';SI='v1.3/models/VH_F_Small_Intestine';LI='v1.3/models/SBU_F_Intestine_Large'
CAT=f"""
osso-frontal|osso|3|m|Osso frontal|Forma a testa e o teto das órbitas.|frontal bone|=|2500
osso-parietal|osso|3|m|Osso parietal|Forma o teto e as laterais do crânio.|{{S}} parietal bone|=|1600
osso-temporal|osso|3|m|Osso temporal|Abriga as estruturas da audição e do equilíbrio.|{{S}} temporal bone|=|1800
osso-occipital|osso|3|m|Osso occipital|Protege a parte posterior do encéfalo; tem o forame magno.|occipital bone|=|2200
esfenoide|osso|3|m|Osso esfenoide|Osso central da base do crânio; aloja a hipófise na sela turca.|sphenoid bone|=|2200
etmoide|osso|3|m|Osso etmoide|Fica entre os olhos e forma parte da cavidade nasal.|ethmoid|=|1000
ossos-face-internos|osso|3|mp|Ossos internos da face|Vômer, palatinos, lacrimais e conchas nasais inferiores.|vomer;(left|right) (palatine bone|lacrimal bone|inferior nasal concha)|=|1800
maxila|osso|3|f|Maxila|Sustenta os dentes superiores e forma parte da face.|{{S}} maxilla|=|1400
zigomatico|osso|3|m|Osso zigomático|Forma a "maçã do rosto".|{{S}} zygomatic bone|=|600
osso-nasal|osso|3|m|Osso nasal|Forma o dorso ósseo do nariz.|{{S}} nasal bone|=|300
mandibula|osso|3|f|Mandíbula|Único osso móvel do crânio adulto, fora os ossículos da audição; permite mastigar e falar.|mandible|=|2600
dentes-superiores|digestorio|3|mp|Dentes superiores|Cortam e trituram os alimentos.|(left|right) upper .*tooth|=|5000
dentes-inferiores|digestorio|3|mp|Dentes inferiores|Cortam e trituram os alimentos.|(left|right) lower .*tooth|=|5000
hioide|osso|3|m|Osso hioide|Ancora a língua; não se articula com outro osso.|hyoid bone|=|500
atlas|osso|3|m|Atlas (C1)|Sustenta o crânio e permite o "sim" com a cabeça.|atlas|=|900
axis|osso|3|m|Áxis (C2)|Seu dente é o pivô para o "não" com a cabeça.|axis|=|900
vertebras-cervicais|osso|3|fp|Vértebras cervicais (C3–C7)|Dão mobilidade ao pescoço e protegem a medula.|(third|fourth|fifth|sixth|seventh) cervical vertebra|=|3200
vertebras-toracicas|osso|3|fp|Vértebras torácicas (T1–T12)|Articulam-se com as costelas.|.* thoracic vertebra|=|9500
vertebras-lombares|osso|3|fp|Vértebras lombares (L1–L5)|Suportam a maior parte do peso do tronco.|(first|second|third|fourth|fifth) lumbar vertebra|=|4800
discos|osso|3|mp|Discos intervertebrais|Amortecem o impacto entre as vértebras.|intervertebral disk of .*|=|5500
sacro|osso|3|m|Sacro|Une a coluna à pelve. No modelo feminino, inclui o cóccix.|sacrum|H:{Pv}:sacrum|2200
coccix|osso|3|m|Cóccix|Resquício da cauda; ancora músculos do assoalho pélvico.||H:{Pv}:coccyx|500
clavicula|osso|3|f|Clavícula|Liga o esterno à escápula e mantém o ombro afastado do tórax.|{{S}} clavicle|=|700
escapula|osso|3|f|Escápula|Base móvel do ombro.|{{S}} scapula|=|1800
umero|osso|3|m|Úmero|Osso do braço. O deltoide se insere nele, referência para injeção IM.|{{S}} humerus|=|1500
radio|osso|3|m|Rádio|Osso lateral do antebraço; a artéria radial é palpada junto a ele.|{{S}} radius|=|800
ulna|osso|3|f|Ulna|Osso medial do antebraço; forma a ponta do cotovelo.|{{S}} ulna|=|800
carpo|osso|3|mp|Ossos do carpo|Oito ossos que formam o punho.|{{S}} (scaphoid|lunate|triquetral|pisiform|trapezium|trapezoid|capitate|hamate)|=|1600
metacarpo|osso|3|mp|Metacarpais|Cinco ossos da palma da mão.|{{S}} .* metacarpal bone|=|1300
falanges-mao|osso|3|fp|Falanges da mão|Quatorze ossos dos dedos.|(proximal|middle|distal) phalanx of {{S}} (thumb|.*finger)|=|1900
costelas-verdadeiras|osso|3|fp|Costelas verdadeiras (1–7)|Ligam-se ao esterno por cartilagens próprias.|{{S}} (first|second|third|fourth|fifth|sixth|seventh) rib|=|3600
costelas-falsas|osso|3|fp|Costelas falsas (8–10)|Ligam-se ao esterno de forma indireta.|{{S}} (eighth|ninth|tenth) rib|=|1600
costelas-flutuantes|osso|3|fp|Costelas flutuantes (11–12)|Não se ligam ao esterno; ajudam a proteger os rins.|{{S}} (eleventh|twelfth) rib|=|800
cartilagens-costais|osso|3|fp|Cartilagens costais|Dão elasticidade à caixa torácica.|{{S}} .*costal cartilage|=|2000
manubrio|osso|3|m|Manúbrio do esterno|Parte superior do esterno; o ângulo esternal marca a 2ª costela.|manubrium|H:/K/manubrium-female/v1.0/raw/3d-vh-f-manubrium:.*|600
esterno|osso|3|m|Corpo do esterno|Ponto de apoio das compressões torácicas (metade inferior do esterno).|body of sternum;xiphoid process|H:/K/sternum-female/v1.0/raw/3d-vh-f-sternum:.*|900
quadril|osso|3|m|Osso do quadril|União de ílio, ísquio e púbis; sustenta o tronco.|{{S}} hip bone|H:{Pv}:.*_compact_bone_{{H}}|2600
femur|osso|3|m|Fêmur|Osso mais longo do corpo.|{{S}} femur|H:{Kn}:femur_{{H}}|2000
patela|osso|3|f|Patela|Protege o joelho e melhora a alavanca do quadríceps.|{{S}} patella|H:{Kn}:patella_{{H}}|400
tibia|osso|3|f|Tíbia|Osso medial da perna; suporta o peso do corpo.|{{S}} tibia|H:{Kn}:tibia_{{H}}|1500
fibula|osso|3|f|Fíbula|Osso lateral da perna; forma o maléolo lateral.|{{S}} fibula|H:{Kn}:fibula_{{H}}|800
talus|osso|3|m|Tálus|Transmite o peso da perna ao pé.|{{S}} talus|=|600
calcaneo|osso|3|m|Calcâneo|Osso do calcanhar, local comum de lesão por pressão.|{{S}} calcaneus|=|700
tarso|osso|3|mp|Outros ossos do tarso|Navicular, cuboide e cuneiformes.|navicular bone of {{S}} foot;{{S}} (cuboid bone|.* cuneiform bone)|=|1200
metatarso|osso|3|mp|Metatarsais|Cinco ossos do meio do pé.|{{S}} .* metatarsal bone|=|1500
falanges-pe|osso|3|fp|Falanges do pé|Ossos dos dedos do pé.|(proximal|middle|distal) phalanx of {{S}} .*toe|=|1500
epicranio|musculo|1|m|Músculo occipitofrontal|Eleva as sobrancelhas e enruga a testa.|(left|right) (frontalis|occipitalis|temporoparietalis);aponeurosis of epicranius|=|5000
orbicular-olho|musculo|1|m|Orbicular do olho|Fecha as pálpebras.|(orbital|palpebral) part of {{S}} orbicularis oculi|=|1000
orbicular-boca|musculo|1|m|Orbicular da boca|Fecha e projeta os lábios.|orbicularis oris;labial part of mouth|=|1600
zigomaticos|musculo|1|mp|Músculos zigomáticos|Elevam os cantos da boca: o sorriso.|{{S}} zygomaticus (major|minor)|=|600
mimica|musculo|1|mp|Outros músculos da mímica|Movem nariz, lábios e queixo.|{{S}} (buccinator|corrugator supercilii|depressor .*|levator anguli oris|levator labii.*|mentalis|nasalis|procerus|risorius)|=|2600
masseter|musculo|1|m|Masseter|Fecha a boca com força na mastigação.|(deep|superficial) part of {{S}} masseter|=|900
temporal|musculo|1|m|Temporal|Eleva e retrai a mandíbula.|{{S}} temporalis|=|1000
pterigoideos|musculo|2|mp|Pterigóideos|Movem a mandíbula para os lados e para a frente.|{{S}} medial pterygoid;(upper|lower) head of {{S}} lateral pterygoid|=|700
platisma|musculo|1|m|Platisma|Músculo fino do pescoço que tensiona a pele.|{{S}} platysma|=|1100
esternocleidomastoideo|musculo|1|m|Esternocleidomastóideo|Gira e flexiona a cabeça. Fica saliente no esforço respiratório.|{{S}} sternocleidomastoid|=|1000
supra-hioideos|musculo|2|mp|Músculos supra-hióideos|Elevam o hioide e ajudam na deglutição.|{{S}} (mylohyoid|geniohyoid|stylohyoid|intermediate tendon);(anterior|posterior) belly of {{S}} digastric|=|1500
infra-hioideos|musculo|2|mp|Músculos infra-hióideos|Abaixam o hioide e a laringe.|{{S}} (sternohyoid|omohyoid|sternothyroid|thyrohyoid)|=|1500
escalenos|musculo|2|mp|Escalenos|Elevam as primeiras costelas na inspiração.|{{S}} scalenus .*|=|1200
pescoco-profundo|musculo|2|mp|Músculos profundos do pescoço|Estabilizam a coluna cervical.|{{S}} (longus capitis|obliquus capitis .*|rectus capitis .*);.*{{S}} longus colli|=|2600
trapezio|musculo|1|m|Trapézio|Move a escápula e estende o pescoço.|(ascending|descending|transverse) part of {{S}} trapezius|=|2000
levantador-escapula|musculo|2|m|Levantador da escápula|Eleva a escápula.|{{S}} levator scapulae|=|600
romboides|musculo|2|mp|Romboides|Aproximam as escápulas.|{{S}} rhomboid (major|minor)|=|900
deltoide|musculo|1|m|Deltoide|Abduz o braço. Local usado para injeções intramusculares de pequeno volume.|(acromial|clavicular|spinal) part of {{S}} deltoid|=|1600
peitoral-maior|musculo|1|m|Peitoral maior|Aduz e gira o braço para dentro.|(abdominal|clavicular|sternocostal) part of {{S}} pectoralis major|=|1500
peitoral-menor|musculo|2|m|Peitoral menor|Puxa a escápula para a frente e para baixo.|{{S}} pectoralis minor;{{S}} subclavius|=|800
serratil-anterior|musculo|1|m|Serrátil anterior|Mantém a escápula junto ao tórax.|{{S}} serratus anterior|=|2200
grande-dorsal|musculo|1|m|Latíssimo do dorso|Puxa o braço para baixo e para trás.|{{S}} latissimus dorsi|=|2200
manguito|musculo|2|m|Manguito rotador|Supraespinal, infraespinal, redondo menor e subescapular: estabilizam o ombro.|{{S}} (supraspinatus|infraspinatus muscle|teres minor|subscapularis)|=|2200
redondo-maior|musculo|1|m|Redondo maior|Aduz e gira o braço para dentro.|{{S}} teres major|=|600
biceps|musculo|1|m|Bíceps braquial|Flexiona o cotovelo e vira a palma para cima.|(long|short) head of {{S}} biceps brachii|=|1300
braquial|musculo|2|m|Braquial|Principal flexor do cotovelo.|{{S}} (brachialis|coracobrachialis)|=|1000
triceps|musculo|1|m|Tríceps braquial|Estende o cotovelo.|(long|lateral|medial) head of {{S}} triceps brachii;{{S}} anconeus|=|1700
antebraco-flexores|musculo|1|mp|Flexores do antebraço|Flexionam punho e dedos.|{{S}} (flexor carpi radialis|palmaris longus|flexor digitorum profundus|flexor pollicis longus|pronator quadratus);.* head of {{S}} (flexor carpi ulnaris|pronator teres|flexor digitorum superficialis);flexor retinaculum of {{S}} wrist|=|4200
antebraco-extensores|musculo|1|mp|Extensores do antebraço|Estendem punho e dedos.|{{S}} (brachioradialis|extensor (carpi|digit|indicis|pollicis).*(?<!brevis)|extensor carpi radialis brevis|extensor pollicis brevis|abductor pollicis longus|supinator);.* head of {{S}} extensor carpi ulnaris|=|4200
mao-musculos|musculo|1|mp|Músculos da mão|Fazem os movimentos finos dos dedos.|{{S}} (abductor|opponens) pollicis( brevis)?;.*of {{S}} (adductor|flexor) pollicis( brevis)?;.* head of {{S}} adductor pollicis;.* of {{S}} hand|=|2800
intercostais|musculo|2|mp|Músculos intercostais|Expandem e retraem a caixa torácica na respiração.|(external|internal|innermost) intercostal muscle;(left|right) transversus thoracis|=|12000
diafragma|respiratorio|4|m|Diafragma|Principal músculo da inspiração.|diaphragm|=|5000
reto-abdominal|musculo|1|m|Reto do abdome|Flexiona o tronco; o "tanquinho".|{{S}} rectus abdominis;{{S}} pyramidalis|=|1600
obliquo-externo|musculo|1|m|Oblíquo externo do abdome|Gira e flexiona o tronco.|{{S}} external oblique|=|2400
obliquo-interno|musculo|2|m|Oblíquo interno do abdome|Gira o tronco e aumenta a pressão abdominal.|{{S}} internal oblique|=|1800
transverso-abdome|musculo|2|m|Transverso do abdome|Comprime o conteúdo abdominal, como uma cinta.|{{S}} transversus abdominis|=|1800
linha-alba|musculo|1|f|Linha alba|Faixa fibrosa na linha média do abdome.|linea alba|=|600
eretor-espinha|musculo|2|m|Eretor da espinha|Mantém o tronco ereto.|{{S}} (iliocostalis|longissimus|spinalis) .*|=|3400
dorso-profundo|musculo|2|mp|Músculos profundos do dorso|Estabilizam as vértebras.|{{S}} (multifidus|semispinalis .*|splenius .*|serratus posterior .*|lumbar rotator|cervical rotator);set of {{S}} levatores.*|=|5000
quadrado-lombar|musculo|2|m|Quadrado do lombo|Inclina o tronco para o lado.|{{S}} quadratus lumborum|=|700
iliopsoas|musculo|2|m|Iliopsoas|Principal flexor do quadril.|{{S}} (psoas major|iliacus)|=|1500
assoalho-pelvico|musculo|2|m|Assoalho pélvico|Sustenta os órgãos pélvicos e ajuda na continência.|(left|right) (coccygeus|iliococcygeus|pubococcygeus|puborectalis);external anal sphincter;tendinous arch of levator ani|=|3000
gluteo-maximo|musculo|1|m|Glúteo máximo|Estende o quadril ao levantar e subir escadas.|{{S}} gluteus maximus|=|1300
gluteo-medio|musculo|1|m|Glúteo médio|Estabiliza a pelve ao andar. A região ventroglútea é um local de injeção IM.|{{S}} gluteus medius|=|900
gluteo-profundos|musculo|2|mp|Glúteo mínimo e rotadores|Giram e estabilizam o quadril.|{{S}} (gluteus minimus|piriformis|gemellus .*|obturator .*|quadratus femoris)|=|2000
tensor-fascia|musculo|1|m|Tensor da fáscia lata e trato iliotibial|Estabilizam quadril e joelho.|{{S}} (tensor fasciae latae|iliotibial tract)|=|1500
sartorio|musculo|1|m|Sartório|Cruza a coxa; ajuda a cruzar as pernas.|{{S}} sartorius|=|900
quadriceps|musculo|1|m|Quadríceps femoral|Estende o joelho. O vasto lateral é local de injeção IM em lactentes.|{{S}} (rectus femoris|vastus .*)|=|2800
adutores|musculo|1|mp|Adutores da coxa|Aproximam as pernas.|{{S}} (adductor (longus|brevis|magnus|minimus)|gracilis|pectineus)|=|2600
isquiotibiais|musculo|1|mp|Isquiotibiais|Flexionam o joelho e estendem o quadril.|{{S}} (semimembranosus|semitendinosus);(long|short) head of {{S}} biceps femoris|=|2200
gastrocnemio|musculo|1|m|Gastrocnêmio|Fica na ponta dos pés; bombeia o sangue venoso de volta.|(lateral|medial) head of {{S}} gastrocnemius|=|1200
soleo|musculo|1|m|Sóleo|Mantém a postura em pé e ajuda no retorno venoso.|{{S}} (soleus|plantaris)|=|1000
tendao-calcaneo|musculo|1|m|Tendão calcâneo|Liga a panturrilha ao calcanhar (tendão de Aquiles).|{{S}} calcaneal tendon|=|500
tibial-anterior|musculo|1|m|Tibial anterior|Levanta o pé; sua fraqueza causa "pé caído".|{{S}} tibialis anterior|=|700
perna-lateral|musculo|1|mp|Fibulares|Viram a planta do pé para fora.|{{S}} fibularis .*|=|1200
perna-profunda|musculo|2|mp|Músculos profundos da perna|Flexionam o pé e os dedos.|{{S}} (tibialis posterior|popliteus|flexor (digitorum|hallucis) longus)|=|1600
perna-extensores|musculo|1|mp|Extensores dos dedos do pé|Levantam os dedos.|{{S}} extensor (digitorum|hallucis) longus|=|1100
pe-musculos|musculo|1|mp|Músculos do pé|Sustentam os arcos e movem os dedos.|{{S}} (extensor .* brevis|flexor accessorius|flexor digitorum brevis|abductor hallucis|long plantar ligament);.* of {{S}} foot;.* of {{S}} (adductor|flexor) hallucis( brevis)?|=|3000
coracao|cardio|4|m|Coração|Bombeia o sangue para os pulmões e para o corpo.|wall of heart|H:{Ht}:(left|right)_(ventricle|cardiac_atrium)|9000
coronarias|cardio|4|fp|Vasos coronários|Nutrem e drenam o próprio músculo do coração.|.*coronary artery;.*cardiac vein.*;coronary sinus;set of posterior veins of left ventricle|H:{Vs}:.*(coronary|cardiac|circumflex|marginal_(branch|artery$|vein)|anterior_descending|posterior_descending|ventric|oblique_vein).*|7000
aorta|cardio|4|f|Aorta|Maior artéria do corpo; leva sangue oxigenado do ventrículo esquerdo.|(ascending|descending|arch of) ?aorta|H:{Vs}:(aortic_arch|ascending_aorta|descending_aorta.*)|2500
carotidas|cardio|4|fp|Artérias carótidas e braquiocefálica|Levam sangue à cabeça. O pulso carotídeo é palpado no pescoço.|(left|right) common carotid artery;brachiocephalic artery|H:{Vs}:(left_common_carotid.*|brachiocephalic_artery.*)|1500
subclavias|cardio|4|fp|Artérias subclávias|Levam sangue aos braços.|(left|right) subclavian artery|H:{Vs}:left_subclavian_artery.*|1000
veia-cava-superior|cardio|4|f|Veia cava superior|Traz ao átrio direito o sangue da cabeça e dos braços.|superior vena cava|H:{Vs}:superior_vena_cava|700
veia-cava-inferior|cardio|4|f|Veia cava inferior|Traz ao átrio direito o sangue da metade inferior do corpo.|inferior vena cava|H:{Vs}:inferior_vena_cava.*|1200
veias-braquiocefalicas|cardio|4|fp|Veias braquiocefálicas, jugulares e subclávias|Drenam cabeça, pescoço e braços.|(left|right) (brachiocephalic|internal jugular|subclavian) vein||1500
vasos-pulmonares-art|cardio|4|f|Artéria pulmonar|Leva sangue pobre em oxigênio aos pulmões.|pulmonary artery|H:{Vs}:pulmonary_(artery|trunk).*|6000
vasos-pulmonares-veia|cardio|4|fp|Veias pulmonares|Trazem sangue rico em oxigênio ao coração.|pulmonary vein|H:{Vs}:pulmonary_vein.*|5000
vasos-renais|cardio|4|mp|Artérias e veias renais|Levam sangue para ser filtrado e o devolvem limpo.|(left|right) renal (artery|vein)|H:{Vs}:(left|right)_renal_(artery|vein)|1200
vasos-abdominais|cardio|4|mp|Vasos digestivos e esplênicos|Irrigam o tubo digestório e levam nutrientes ao fígado.|celiac artery;common hepatic artery;(superior|inferior) mesenteric (artery|vein);splenic (artery|vein)|H:{Vs}:(celiac.*|.*hepatic.*|.*mesenteric.*|splenic.*|.*colic.*|.*sigmoid.*|.*portal.*|cystic.*|marginal_artery_of.*|inferior_pancr.*|superior_rectal.*)|6000
vasos-iliacos|cardio|4|mp|Vasos ilíacos|Irrigam e drenam pelve e pernas.|(left|right) (common|external|internal) iliac (artery|vein)|H:{Vs}:(.*iliac.*|.*uterine.*|.*pudendal.*|(middle|inferior)_rectal.*|median_sacral.*)|2500
lobo-frontal|nervoso|4|m|Lobo frontal|Planejamento, decisões, fala e movimento voluntário.|{{S}} (superior|middle|inferior) frontal gyrus;{{S}} precentral gyrus;{{S}} accessory short gyrus|H:{Br}:.*(frontal_(gyrus|pole|operculum)|frontomarginal|precentral|orbital|gyrus_rectus|rostral_gyrus|paracentral_lobule_ros|subcallosal|inferior_frontal).*_{{H}}|4500
giros-orbitais|nervoso|4|mp|Giros orbitais e reto|Parte inferior do lobo frontal, ligada a emoções e decisões.|orbital gyri straight gyrus||1800
lobo-parietal|nervoso|4|m|Lobo parietal|Tato, dor, temperatura e noção de espaço.|{{S}} (postcentral gyrus|angular gyrus|supramarginal gyrus|superior parietal lobule precuneus)|H:{Br}:(postcentral|angular|supramarginal|supraparietal|precuneus|parietal_operc|paracentral_lobule_caud).*_{{H}}|3500
lobo-temporal|nervoso|4|m|Lobo temporal|Audição, linguagem e memória.|{{S}} (middle temporal|inferior temporal|fusiform|parahippocampal) gyrus;.* part of {{S}} superior temporal gyrus;{{S}} superior temporal gyrus|H:{Br}:(.*temporal_(gyrus|pole)|occipitotemporal.*temporal_part|planum.*|.*parahippocampal_gyrus|transverse_temp|perirhinal|.*Heschls).*_{{H}}|3500
lobo-occipital|nervoso|4|m|Lobo occipital|Processa a visão.|{{S}} occipital lobe|H:{Br}:(.*occipital_(gyrus|pole)|cuneus|lingual|lateral_occipitotemporal).*_{{H}}|2000
insula-cingulo|nervoso|5|mp|Ínsula e giro do cíngulo|Emoções, dor e consciência do próprio corpo.|{{S}} (insula|cingulate gyrus)|H:{Br}:(cingulate.*|paracingulate.*|.*insular.*|limen.*)_{{H}}|1800
hipocampo|nervoso|5|m|Hipocampo e amígdala|Formação de memórias e emoções.|{{S}} (hippocampus|amygdala)|H:{Br}:(.*hippocampus|amygdal.*)_{{H}}|1200
nucleos-base|nervoso|5|mp|Núcleos da base|Ajustam e suavizam os movimentos.|{{S}} (caudate nucleus|putamen|globus pallidus)|H:{Br}:(.*caudate|putamen|posteroventral_putamen|.*globus_pallidus)_{{H}}|1800
talamo|nervoso|5|m|Tálamo|Central de retransmissão das sensações.|{{S}} thalamus|H:{Br}:(thalamus|.*of_thalamus|pulvinar.*)_{{H}}|900
corpo-caloso|nervoso|5|m|Corpo caloso|Ponte que liga os dois hemisférios.|corpus callosum|H:{Br}:corpus_callosum_.|2200
cerebelo|nervoso|4|m|Cerebelo|Equilíbrio e coordenação.|cerebellum|H:{Br}:(.*of_cerebellum|cerebellar_vermis)_.|5000
tronco-encefalico|nervoso|4|m|Tronco encefálico|Mesencéfalo, ponte e bulbo: controlam respiração, pulso e consciência.|midbrain;pons;medulla oblongata|H:{Br}:(.*pons|.*medulla_oblongata|midbrain.*|cerebral_peduncle.*|inferior_olive|pontine_teg.*|middle_cerebellar.*)_.|4500
hipotalamo|endocrino|5|m|Hipotálamo|Regula fome, sede, temperatura e comanda a hipófise.|hypothalamus;tuber cinereum;mammillary body|H:{Br}:(hypothalamus|.*of_HTH)_.|1200
hipofise|endocrino|5|f|Hipófise|Glândula que comanda várias outras glândulas.|pituitary gland|=|600
pineal|endocrino|5|f|Glândula pineal|Libera melatonina, que ajuda a regular o sono.|pineal body|H:{Br}:pineal_body_.|400
medula-espinal|nervoso|4|f|Medula espinal|Conduz sinais entre o encéfalo e o corpo.|@cord|H:v1.3/models/VH_F_Spinal_Cord:.*|5000
nervo-optico|sentidos|4|m|Nervo óptico e quiasma|Leva a imagem do olho ao encéfalo.|(left|right) optic (nerve|tract);optic chiasm|H:{Br}:(optic_chiasm|optic_tract_.)|1800
olho|sentidos|4|m|Olho|Capta a luz e forma a imagem.|@eye{{H}}|H:v1.4/models/3d-vh-f-eye-{{h}}:(sclera|cornea|iris|pupil).*|2200
orelha|sentidos|1|f|Orelhas (pavilhão auricular)|Captam o som e o direcionam ao canal auditivo.|ear|=|1800
cartilagem-nasal|respiratorio|3|fp|Cartilagens nasais|Dão forma à ponta do nariz.|set of nasal cartilages|=|700
laringe|respiratorio|4|f|Laringe|Protege a via aérea e produz a voz.|thyroid cartilage|H:v1.4/models/3d-vh-f-larynx:.*|2500
traqueia|respiratorio|4|f|Traqueia|Conduz o ar até os brônquios.|trachea|H:v1.4/models/3d-vh-f-trachea:.*|3000
bronquios|respiratorio|5|mp|Brônquios|Distribuem o ar dentro dos pulmões.|bronchus|H:{Lg}:.*bronch(us|i)$;H:v1.4/models/3d-vh-f-main-bronchus:(left|right)_main_bronchus|7000
pulmao-direito|respiratorio|4|m|Pulmão direito|Faz as trocas gasosas. Tem três lobos.|(upper|lower) lobe of right lung;middle lobe of lung|H:{Lg}:right_.*segm.*|7000
pulmao-esquerdo|respiratorio|4|m|Pulmão esquerdo|Faz as trocas gasosas. Tem dois lobos e a incisura cardíaca.|(upper|lower) lobe of left lung|H:{Lg}:(left|lingula)_.*segm.*|6000
esofago|digestorio|4|m|Esôfago|Leva o alimento da faringe ao estômago.|esophagus|=|900
estomago|digestorio|4|m|Estômago|Armazena, mistura e inicia a digestão das proteínas.|stomach|=|3000
duodeno|digestorio|4|m|Duodeno|Recebe bile e suco pancreático.|duodenum|H:{SI}:duoden.*|2200
jejuno|digestorio|4|m|Jejuno|Absorve a maior parte dos nutrientes.|jejunum|H:{SI}:jejenum|6000
ileo|digestorio|4|m|Íleo|Absorve vitamina B12 e sais biliares.|ileum|H:{SI}:ileum.*|6000
colon|digestorio|4|m|Cólon|Absorve água e forma as fezes. Inclui o ceco.|colon|H:{LI}:(ascending|descending|transverse|sigmoid)_colon|.*flexure.*|caecum|ileocecal.*|7000
apendice|digestorio|4|m|Apêndice vermiforme|Contém tecido linfoide; sua inflamação é a apendicite.|appendix|H:{LI}:vermiform_appendix|400
reto|digestorio|4|m|Reto|Armazena as fezes antes da evacuação.|rectum|H:{LI}:rectum|1200
figado|digestorio|4|m|Fígado|Metaboliza nutrientes e fármacos e produz a bile.|liver|H:v1.3/models/VH_F_Liver:capsule.*|6000
vesicula|digestorio|4|f|Vesícula biliar|Armazena e concentra a bile.|gallbladder|=|900
pancreas|endocrino|5|m|Pâncreas|Produz enzimas digestivas, insulina e glucagon.|pancreas|H:v2.0/models/3d-vh-f-pancreas:.*|2500
adrenal|endocrino|4|f|Glândula suprarrenal|Produz cortisol, aldosterona e adrenalina.|{{S}} adrenal gland|=|700
rim|urinario|4|m|Rim|Filtra o sangue e forma a urina.|{{S}} kidney|H:v1.3/models/VH_F_Kidney_{{H}}:(kidney_capsule|hilum).*|2200
ureter|urinario|4|m|Ureter|Leva a urina do rim à bexiga.|{{S}} ureter|H:v1.3/models/VH_F_Ureter_{{H}}:(left_ureter|right_ureter|renal_pelvis.*)|900
bexiga|urinario|4|f|Bexiga urinária|Armazena a urina.|urinary bladder|H:v1.3/models/VH_F_Urinary_Bladder:.*|2500
uretra|urinario|4|f|Uretra|Conduz a urina para fora do corpo.|urethra||600
testiculo|reprodutor|3|m|Testículo|Produz espermatozoides e testosterona.|{{S}} (testis|epididymis)||900
ducto-deferente|reprodutor|4|m|Ducto deferente|Transporta os espermatozoides.|{{S}} deferent duct||500
prostata|reprodutor|4|f|Próstata|Produz parte do líquido do sêmen.|prostate||900
vesicula-seminal|reprodutor|4|f|Vesícula seminal|Produz a maior parte do líquido do sêmen.|{{S}} seminal vesicle||500
penis|reprodutor|3|m|Pênis|Órgão da cópula e via de saída da urina.|corpus (cavernosum|spongiosum) of penis;glans penis||2500
utero|reprodutor|4|m|Útero|Abriga e nutre a gestação. Inclui o colo.||H:v1.3/models/VH_F_Uterus:.*|4000
ovario|reprodutor|4|m|Ovário|Produz óvulos, estrogênio e progesterona.||H:v1.3/models/VH_F_Ovary_{{H}}:.*|424
tuba-uterina|reprodutor|4|f|Tuba uterina|Local habitual da fecundação.||H:v1.3/models/VH_F_Fallopian_Tube_{{H}}:.*|2500
mama|reprodutor|1|f|Mama|Contém os lobos e ductos que produzem e conduzem o leite.||H:v1.3/models/3d-vh-f-mammary-gland-{{h}}:(mammary_lobes|main_lact.*|nipple|areola).*|6000
timo|linfatico|4|m|Timo|Local de maturação dos linfócitos T.|(left|right) lobe of thymus|H:v1.3/models/VH_F_Thymus:.*|1800
baco|linfatico|4|m|Baço|Filtra o sangue e participa da defesa.|spleen|H:v1.3/models/VH_F_Spleen:.*|2000
tonsilas|linfatico|4|fp|Tonsilas palatinas|Primeira linha de defesa na garganta ("amígdalas").||H:v1.4/models/3d-vh-f-palatine-tonsil-l:.*;H:v1.4/models/3d-vh-f-palatine-tonsil-r:.*|1600
"""
