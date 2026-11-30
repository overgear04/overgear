export type ExerciseGroup =
  | 'Petto'
  | 'Schiena'
  | 'Spalle'
  | 'Bicipiti'
  | 'Tricipiti'
  | 'Avambracci'
  | 'Quadricipiti'
  | 'Femorali'
  | 'Glutei'
  | 'Polpacci'
  | 'Addominali';

export type ExerciseGuideKey =
  | 'push'
  | 'fly'
  | 'pull'
  | 'row'
  | 'raise'
  | 'curl'
  | 'extension'
  | 'squat'
  | 'hinge'
  | 'legCurl'
  | 'hip'
  | 'calf'
  | 'core'
  | 'stability'
  | 'forearm'
  | 'carry';

export type MuscleArea =
  | 'chest'
  | 'back'
  | 'shoulders'
  | 'biceps'
  | 'triceps'
  | 'forearms'
  | 'quads'
  | 'hamstrings'
  | 'glutes'
  | 'calves'
  | 'abs';

export type ExerciseCatalogEntry = {
  id: string;
  name: string;
  nameEs: string;
  nameFr: string;
  group: ExerciseGroup;
  primary: string[];
  secondary: string[];
  equipment: string;
  guide: ExerciseGuideKey;
  focus: MuscleArea;
  view: 'front' | 'back';
};

const exercise = (
  id: string,
  name: string,
  nameEs: string,
  nameFr: string,
  group: ExerciseGroup,
  primary: string[],
  secondary: string[],
  equipment: string,
  guide: ExerciseGuideKey,
  focus: MuscleArea,
  view: 'front' | 'back' = 'front',
): ExerciseCatalogEntry => ({
  id,
  name,
  nameEs,
  nameFr,
  group,
  primary,
  secondary,
  equipment,
  guide,
  focus,
  view,
});

export const EXERCISE_CATALOG: ExerciseCatalogEntry[] = [
  // PETTO
  exercise('bench-press', 'Panca piana con bilanciere', 'Press de banca con barra', 'Développé couché à la barre', 'Petto', ['Grande pettorale'], ['Tricipite brachiale', 'Deltoide anteriore'], 'Bilanciere · panca', 'push', 'chest'),
  exercise('incline-bench', 'Panca inclinata con bilanciere', 'Press inclinado con barra', 'Développé incliné à la barre', 'Petto', ['Fascio clavicolare del grande pettorale'], ['Deltoide anteriore', 'Tricipite brachiale'], 'Bilanciere · panca inclinata', 'push', 'chest'),
  exercise('decline-bench', 'Panca declinata con bilanciere', 'Press declinado con barra', 'Développé décliné à la barre', 'Petto', ['Fascio sternocostale del grande pettorale'], ['Tricipite brachiale', 'Deltoide anteriore'], 'Bilanciere · panca declinata', 'push', 'chest'),
  exercise('db-bench', 'Distensioni con manubri su panca piana', 'Press con mancuernas en banco plano', 'Développé avec haltères sur banc plat', 'Petto', ['Grande pettorale'], ['Tricipite brachiale', 'Deltoide anteriore'], 'Manubri · panca', 'push', 'chest'),
  exercise('db-incline', 'Distensioni con manubri su panca inclinata', 'Press inclinado con mancuernas', 'Développé incliné avec haltères', 'Petto', ['Fascio clavicolare del grande pettorale'], ['Deltoide anteriore', 'Tricipite brachiale'], 'Manubri · panca inclinata', 'push', 'chest'),
  exercise('db-decline', 'Distensioni con manubri su panca declinata', 'Press declinado con mancuernas', 'Développé décliné avec haltères', 'Petto', ['Grande pettorale'], ['Tricipite brachiale'], 'Manubri · panca declinata', 'push', 'chest'),
  exercise('db-fly', 'Croci con manubri', 'Aperturas con mancuernas', 'Écartés avec haltères', 'Petto', ['Grande pettorale'], ['Deltoide anteriore'], 'Manubri · panca', 'fly', 'chest'),
  exercise('cable-crossover', 'Croci ai cavi', 'Cruces en poleas', 'Écartés aux poulies', 'Petto', ['Grande pettorale'], ['Deltoide anteriore'], 'Cavi', 'fly', 'chest'),
  exercise('pec-deck', 'Chest fly machine (pec deck)', 'Aperturas en máquina (pec deck)', 'Écarté à la machine (pec deck)', 'Petto', ['Grande pettorale'], ['Deltoide anteriore'], 'Macchina', 'fly', 'chest'),
  exercise('push-up', 'Piegamenti sulle braccia', 'Flexiones', 'Pompes', 'Petto', ['Grande pettorale'], ['Tricipite brachiale', 'Deltoide anteriore', 'Retto dell’addome'], 'Corpo libero', 'push', 'chest'),
  exercise('chest-dip', 'Dip alle parallele (focus petto)', 'Fondos en paralelas (énfasis pecho)', 'Dips aux barres parallèles (accent pectoraux)', 'Petto', ['Grande pettorale'], ['Tricipite brachiale', 'Deltoide anteriore'], 'Parallele', 'push', 'chest'),
  exercise('smith-bench', 'Panca piana alla Smith machine', 'Press de banca en multipower', 'Développé couché à la Smith machine', 'Petto', ['Grande pettorale'], ['Tricipite brachiale', 'Deltoide anteriore'], 'Smith machine · panca', 'push', 'chest'),
  exercise('landmine-press', 'Landmine press', 'Press landmine', 'Développé landmine', 'Petto', ['Grande pettorale'], ['Deltoide anteriore', 'Tricipite brachiale', 'Dentato anteriore'], 'Bilanciere · landmine', 'push', 'chest'),

  // SCHIENA
  exercise('pull-up', 'Trazioni alla sbarra', 'Dominadas', 'Tractions à la barre', 'Schiena', ['Gran dorsale'], ['Bicipite brachiale', 'Brachiale', 'Romboidi', 'Trapezio inferiore'], 'Sbarra', 'pull', 'back', 'back'),
  exercise('chin-up', 'Chin-up (presa supina)', 'Dominada supina', 'Traction en supination', 'Schiena', ['Gran dorsale'], ['Bicipite brachiale', 'Brachiale', 'Romboidi'], 'Sbarra', 'pull', 'back', 'back'),
  exercise('lat-pulldown-wide', 'Lat machine presa larga', 'Jalón al pecho agarre ancho', 'Tirage vertical prise large', 'Schiena', ['Gran dorsale'], ['Bicipite brachiale', 'Brachiale', 'Romboidi'], 'Macchina · cavo', 'pull', 'back', 'back'),
  exercise('lat-pulldown-neutral', 'Lat machine presa neutra', 'Jalón al pecho agarre neutro', 'Tirage vertical prise neutre', 'Schiena', ['Gran dorsale'], ['Bicipite brachiale', 'Brachiale', 'Romboidi'], 'Macchina · cavo', 'pull', 'back', 'back'),
  exercise('lat-pulldown-close', 'Lat machine presa stretta', 'Jalón al pecho agarre cerrado', 'Tirage vertical prise serrée', 'Schiena', ['Gran dorsale'], ['Bicipite brachiale', 'Brachiale', 'Romboidi'], 'Macchina · cavo', 'pull', 'back', 'back'),
  exercise('barbell-row', 'Rematore con bilanciere', 'Remo con barra', 'Rowing à la barre', 'Schiena', ['Gran dorsale', 'Romboidi'], ['Trapezio medio', 'Deltoide posteriore', 'Bicipite brachiale', 'Erettori spinali'], 'Bilanciere', 'row', 'back', 'back'),
  exercise('one-arm-row', 'Rematore con manubrio a un braccio', 'Remo con mancuerna a un brazo', 'Rowing à un bras avec haltère', 'Schiena', ['Gran dorsale'], ['Romboidi', 'Trapezio medio', 'Bicipite brachiale'], 'Manubrio · panca', 'row', 'back', 'back'),
  exercise('seated-cable-row', 'Rematore da seduto ai cavi', 'Remo sentado en polea', 'Rowing assis à la poulie', 'Schiena', ['Gran dorsale', 'Romboidi'], ['Trapezio medio', 'Bicipite brachiale', 'Deltoide posteriore'], 'Cavi · triangolo/maniglia', 'row', 'back', 'back'),
  exercise('chest-supported-row', 'Rematore con petto supportato', 'Remo con pecho apoyado', 'Rowing avec poitrine appuyée', 'Schiena', ['Romboidi', 'Gran dorsale'], ['Trapezio medio', 'Deltoide posteriore', 'Bicipite brachiale'], 'Macchina · panca inclinata', 'row', 'back', 'back'),
  exercise('tbar-row', 'Rematore T-bar', 'Remo T-bar', 'Rowing T-bar', 'Schiena', ['Gran dorsale', 'Romboidi'], ['Trapezio medio', 'Bicipite brachiale', 'Erettori spinali'], 'T-bar · bilanciere', 'row', 'back', 'back'),
  exercise('straight-arm-pulldown', 'Pulldown a braccia tese', 'Jalón con brazos rectos', 'Tirage bras tendus', 'Schiena', ['Gran dorsale'], ['Grande rotondo', 'Capo lungo del tricipite'], 'Cavi · barra', 'pull', 'back', 'back'),
  exercise('machine-pullover', 'Pullover machine', 'Pullover en máquina', 'Pullover à la machine', 'Schiena', ['Gran dorsale'], ['Grande rotondo', 'Capo lungo del tricipite', 'Dentato anteriore'], 'Macchina', 'pull', 'back', 'back'),
  exercise('inverted-row', 'Australian pull-up (rematore inverso)', 'Remo invertido', 'Rowing inversé', 'Schiena', ['Gran dorsale', 'Romboidi'], ['Bicipite brachiale', 'Deltoide posteriore', 'Retto dell’addome'], 'Sbarra · corpo libero', 'row', 'back', 'back'),
  exercise('single-arm-pulldown', 'Lat machine unilaterale', 'Jalón unilateral', 'Tirage vertical unilatéral', 'Schiena', ['Gran dorsale'], ['Bicipite brachiale', 'Romboidi'], 'Cavo singolo', 'pull', 'back', 'back'),

  // SPALLE
  exercise('barbell-ohp', 'Military press con bilanciere', 'Press militar con barra', 'Développé militaire à la barre', 'Spalle', ['Deltoide anteriore', 'Deltoide laterale'], ['Tricipite brachiale', 'Trapezio superiore'], 'Bilanciere', 'push', 'shoulders'),
  exercise('db-shoulder-press', 'Shoulder press con manubri', 'Press de hombros con mancuernas', 'Développé épaules avec haltères', 'Spalle', ['Deltoide anteriore', 'Deltoide laterale'], ['Tricipite brachiale', 'Trapezio superiore'], 'Manubri', 'push', 'shoulders'),
  exercise('machine-shoulder-press', 'Shoulder press alla macchina', 'Press de hombros en máquina', 'Développé épaules à la machine', 'Spalle', ['Deltoide anteriore', 'Deltoide laterale'], ['Tricipite brachiale'], 'Macchina', 'push', 'shoulders'),
  exercise('arnold-press', 'Arnold press', 'Press Arnold', 'Développé Arnold', 'Spalle', ['Deltoide anteriore', 'Deltoide laterale'], ['Tricipite brachiale'], 'Manubri', 'push', 'shoulders'),
  exercise('db-lateral-raise', 'Alzate laterali con manubri', 'Elevaciones laterales con mancuernas', 'Élévations latérales avec haltères', 'Spalle', ['Deltoide laterale'], ['Sovraspinato', 'Trapezio superiore'], 'Manubri', 'raise', 'shoulders'),
  exercise('cable-lateral-raise', 'Alzate laterali al cavo', 'Elevación lateral en polea', 'Élévation latérale à la poulie', 'Spalle', ['Deltoide laterale'], ['Sovraspinato', 'Trapezio superiore'], 'Cavi', 'raise', 'shoulders'),
  exercise('machine-lateral-raise', 'Alzate laterali alla macchina', 'Elevación lateral en máquina', 'Élévation latérale à la machine', 'Spalle', ['Deltoide laterale'], ['Sovraspinato', 'Trapezio superiore'], 'Macchina', 'raise', 'shoulders'),
  exercise('front-raise', 'Alzate frontali con manubri', 'Elevaciones frontales con mancuernas', 'Élévations frontales avec haltères', 'Spalle', ['Deltoide anteriore'], ['Deltoide laterale', 'Parte clavicolare del grande pettorale'], 'Manubri', 'raise', 'shoulders'),
  exercise('cable-front-raise', 'Alzate frontali al cavo', 'Elevación frontal en polea', 'Élévation frontale à la poulie', 'Spalle', ['Deltoide anteriore'], ['Deltoide laterale'], 'Cavi', 'raise', 'shoulders'),
  exercise('rear-delt-fly', 'Croci inverse con manubri', 'Aperturas inversas con mancuernas', 'Écartés inversés avec haltères', 'Spalle', ['Deltoide posteriore'], ['Romboidi', 'Trapezio medio'], 'Manubri', 'raise', 'shoulders', 'back'),
  exercise('reverse-pec-deck', 'Reverse pec deck', 'Pec deck inverso', 'Pec deck inversé', 'Spalle', ['Deltoide posteriore'], ['Romboidi', 'Trapezio medio'], 'Macchina', 'raise', 'shoulders', 'back'),
  exercise('face-pull', 'Face pull', 'Face pull', 'Face pull', 'Spalle', ['Deltoide posteriore', 'Trapezio medio'], ['Romboidi', 'Extrarotatori della cuffia'], 'Cavi · corda', 'raise', 'shoulders', 'back'),

  // BICIPITI
  exercise('barbell-curl', 'Curl con bilanciere', 'Curl con barra', 'Curl à la barre', 'Bicipiti', ['Bicipite brachiale'], ['Brachiale', 'Brachioradiale'], 'Bilanciere', 'curl', 'biceps'),
  exercise('ez-curl', 'Curl con bilanciere EZ', 'Curl con barra EZ', 'Curl à la barre EZ', 'Bicipiti', ['Bicipite brachiale'], ['Brachiale', 'Brachioradiale'], 'Bilanciere EZ', 'curl', 'biceps'),
  exercise('db-curl', 'Curl alternato con manubri', 'Curl alterno con mancuernas', 'Curl alterné avec haltères', 'Bicipiti', ['Bicipite brachiale'], ['Brachiale'], 'Manubri', 'curl', 'biceps'),
  exercise('incline-db-curl', 'Curl su panca inclinata', 'Curl en banco inclinado', 'Curl sur banc incliné', 'Bicipiti', ['Bicipite brachiale'], ['Brachiale'], 'Manubri · panca inclinata', 'curl', 'biceps'),
  exercise('hammer-curl', 'Hammer curl', 'Curl martillo', 'Curl marteau', 'Bicipiti', ['Brachiale', 'Brachioradiale'], ['Bicipite brachiale'], 'Manubri', 'curl', 'biceps'),
  exercise('preacher-curl', 'Curl alla panca Scott', 'Curl en banco Scott', 'Curl au pupitre Larry Scott', 'Bicipiti', ['Bicipite brachiale'], ['Brachiale'], 'Panca Scott · bilanciere EZ/manubri', 'curl', 'biceps'),
  exercise('cable-curl', 'Curl ai cavi bassi', 'Curl en polea baja', 'Curl à la poulie basse', 'Bicipiti', ['Bicipite brachiale'], ['Brachiale'], 'Cavi · barra', 'curl', 'biceps'),
  exercise('bayesian-curl', 'Bayesian curl al cavo', 'Curl bayesiano en polea', 'Curl bayésien à la poulie', 'Bicipiti', ['Bicipite brachiale'], ['Brachiale'], 'Cavo singolo', 'curl', 'biceps'),
  exercise('concentration-curl', 'Curl concentrato', 'Curl concentrado', 'Curl concentration', 'Bicipiti', ['Bicipite brachiale'], ['Brachiale'], 'Manubrio', 'curl', 'biceps'),
  exercise('spider-curl', 'Spider curl', 'Curl spider', 'Curl spider', 'Bicipiti', ['Bicipite brachiale'], ['Brachiale'], 'Manubri · panca inclinata', 'curl', 'biceps'),

  // TRICIPITI
  exercise('rope-pushdown', 'Pushdown ai cavi con corda', 'Extensión de tríceps con cuerda', 'Extension triceps à la corde', 'Tricipiti', ['Tricipite brachiale'], ['Anconeo'], 'Cavi · corda', 'extension', 'triceps', 'back'),
  exercise('bar-pushdown', 'Pushdown ai cavi con barra', 'Extensión de tríceps con barra', 'Extension triceps à la barre', 'Tricipiti', ['Tricipite brachiale'], ['Anconeo'], 'Cavi · barra', 'extension', 'triceps', 'back'),
  exercise('overhead-rope-extension', 'Estensioni sopra la testa con corda', 'Extensión por encima de la cabeza con cuerda', 'Extension au-dessus de la tête à la corde', 'Tricipiti', ['Capo lungo del tricipite'], ['Vasto laterale e mediale del tricipite'], 'Cavi · corda', 'extension', 'triceps', 'back'),
  exercise('skullcrusher', 'French press con bilanciere EZ', 'Press francés con barra EZ', 'Barre au front avec barre EZ', 'Tricipiti', ['Tricipite brachiale'], ['Anconeo'], 'Bilanciere EZ · panca', 'extension', 'triceps', 'back'),
  exercise('db-overhead-extension', 'Estensione tricipiti sopra la testa con manubrio', 'Extensión de tríceps sobre la cabeza con mancuerna', 'Extension triceps au-dessus de la tête avec haltère', 'Tricipiti', ['Capo lungo del tricipite'], ['Vasto laterale e mediale del tricipite'], 'Manubrio', 'extension', 'triceps', 'back'),
  exercise('close-grip-bench', 'Panca presa stretta', 'Press de banca con agarre cerrado', 'Développé couché prise serrée', 'Tricipiti', ['Tricipite brachiale'], ['Grande pettorale', 'Deltoide anteriore'], 'Bilanciere · panca', 'push', 'triceps', 'back'),
  exercise('triceps-dip', 'Dip alle parallele (focus tricipiti)', 'Fondos en paralelas (énfasis tríceps)', 'Dips aux barres parallèles (accent triceps)', 'Tricipiti', ['Tricipite brachiale'], ['Deltoide anteriore', 'Grande pettorale'], 'Parallele', 'push', 'triceps', 'back'),
  exercise('triceps-kickback', 'Kickback con manubrio', 'Patada de tríceps con mancuerna', 'Extension arrière triceps avec haltère', 'Tricipiti', ['Tricipite brachiale'], ['Anconeo'], 'Manubrio', 'extension', 'triceps', 'back'),
  exercise('machine-triceps', 'Estensioni tricipiti alla macchina', 'Extensión de tríceps en máquina', 'Extension triceps à la machine', 'Tricipiti', ['Tricipite brachiale'], ['Anconeo'], 'Macchina', 'extension', 'triceps', 'back'),
  exercise('single-arm-pushdown', 'Pushdown unilaterale', 'Extensión unilateral en polea', 'Extension unilatérale à la poulie', 'Tricipiti', ['Tricipite brachiale'], ['Anconeo'], 'Cavo singolo', 'extension', 'triceps', 'back'),

  // AVAMBRACCI
  exercise('wrist-curl', 'Wrist curl (flessione del polso)', 'Flexión de muñeca', 'Flexion du poignet', 'Avambracci', ['Flessori del polso'], ['Flessore superficiale delle dita'], 'Manubrio/bilanciere', 'forearm', 'forearms'),
  exercise('reverse-wrist-curl', 'Reverse wrist curl (estensione del polso)', 'Extensión inversa de muñeca', 'Extension du poignet', 'Avambracci', ['Estensori del polso'], ['Estensore comune delle dita'], 'Manubrio/bilanciere', 'forearm', 'forearms', 'back'),
  exercise('behind-back-wrist-curl', 'Wrist curl dietro la schiena', 'Flexión de muñeca detrás de la espalda', 'Flexion des poignets derrière le dos', 'Avambracci', ['Flessori del polso'], ['Flessore superficiale delle dita'], 'Bilanciere', 'forearm', 'forearms'),
  exercise('farmer-walk', 'Farmer’s carry', 'Paseo del granjero', 'Marche du fermier', 'Avambracci', ['Flessori delle dita', 'Muscoli della presa'], ['Trapezio superiore', 'Erettori spinali', 'Core'], 'Manubri/kettlebell', 'carry', 'forearms', 'back'),
  exercise('reverse-curl', 'Curl inverso', 'Curl inverso', 'Curl inversé', 'Avambracci', ['Brachioradiale'], ['Brachiale', 'Estensori del polso'], 'Bilanciere EZ', 'curl', 'forearms'),
  exercise('wrist-roller', 'Wrist roller', 'Rodillo de muñeca', 'Enrouleur de poignet', 'Avambracci', ['Flessori ed estensori del polso'], ['Muscoli della presa'], 'Wrist roller', 'forearm', 'forearms'),
  exercise('db-pronation', 'Pronazione e supinazione con manubrio', 'Pronación y supinación con mancuerna', 'Pronation et supination avec haltère', 'Avambracci', ['Pronatore rotondo', 'Supinatore'], ['Bicipite brachiale', 'Brachioradiale'], 'Manubrio', 'forearm', 'forearms'),
  exercise('plate-pinch', 'Pinch grip con dischi', 'Agarre de pinza con discos', 'Prise en pince avec disques', 'Avambracci', ['Muscoli della presa'], ['Flessori delle dita'], 'Dischi', 'carry', 'forearms'),

  // QUADRICIPITI
  exercise('back-squat', 'Back squat', 'Sentadilla trasera', 'Squat arrière', 'Quadricipiti', ['Quadricipite femorale'], ['Grande gluteo', 'Adduttori', 'Erettori spinali'], 'Bilanciere · rack', 'squat', 'quads'),
  exercise('front-squat', 'Front squat', 'Sentadilla frontal', 'Squat avant', 'Quadricipiti', ['Quadricipite femorale'], ['Grande gluteo', 'Core', 'Erettori spinali'], 'Bilanciere · rack', 'squat', 'quads'),
  exercise('hack-squat', 'Hack squat', 'Sentadilla hack', 'Hack squat', 'Quadricipiti', ['Quadricipite femorale'], ['Grande gluteo', 'Adduttori'], 'Macchina', 'squat', 'quads'),
  exercise('leg-press', 'Leg press', 'Prensa de piernas', 'Presse à cuisses', 'Quadricipiti', ['Quadricipite femorale'], ['Grande gluteo', 'Adduttori'], 'Macchina', 'squat', 'quads'),
  exercise('goblet-squat', 'Goblet squat', 'Sentadilla goblet', 'Goblet squat', 'Quadricipiti', ['Quadricipite femorale'], ['Grande gluteo', 'Core'], 'Manubrio/kettlebell', 'squat', 'quads'),
  exercise('bulgarian-split-squat', 'Bulgarian split squat', 'Sentadilla búlgara', 'Squat bulgare', 'Quadricipiti', ['Quadricipite femorale'], ['Grande gluteo', 'Medio gluteo'], 'Manubri · panca', 'squat', 'quads'),
  exercise('walking-lunge', 'Affondi camminati', 'Zancadas caminando', 'Fentes marchées', 'Quadricipiti', ['Quadricipite femorale'], ['Grande gluteo', 'Medio gluteo'], 'Manubri/corpo libero', 'squat', 'quads'),
  exercise('leg-extension', 'Leg extension', 'Extensión de piernas', 'Extension des jambes', 'Quadricipiti', ['Quadricipite femorale'], ['Retto femorale'], 'Macchina', 'extension', 'quads'),
  exercise('step-up', 'Step-up su box', 'Subida al cajón', 'Montée sur box', 'Quadricipiti', ['Quadricipite femorale'], ['Grande gluteo', 'Medio gluteo'], 'Box · manubri', 'squat', 'quads'),
  exercise('sissy-squat', 'Sissy squat', 'Sissy squat', 'Sissy squat', 'Quadricipiti', ['Quadricipite femorale'], ['Retto femorale'], 'Corpo libero/supporto', 'squat', 'quads'),

  // FEMORALI
  exercise('romanian-deadlift', 'Stacco rumeno', 'Peso muerto rumano', 'Soulevé de terre roumain', 'Femorali', ['Bicipite femorale', 'Semitendinoso', 'Semimembranoso'], ['Grande gluteo', 'Erettori spinali', 'Adduttore grande'], 'Bilanciere/manubri', 'hinge', 'hamstrings', 'back'),
  exercise('stiff-leg-deadlift', 'Stacco a gambe tese', 'Peso muerto con piernas rígidas', 'Soulevé de terre jambes tendues', 'Femorali', ['Bicipite femorale', 'Semitendinoso', 'Semimembranoso'], ['Grande gluteo', 'Erettori spinali'], 'Bilanciere', 'hinge', 'hamstrings', 'back'),
  exercise('seated-leg-curl', 'Leg curl da seduto', 'Curl femoral sentado', 'Leg curl assis', 'Femorali', ['Femorali'], ['Gastrocnemio'], 'Macchina', 'legCurl', 'hamstrings', 'back'),
  exercise('lying-leg-curl', 'Leg curl sdraiato', 'Curl femoral tumbado', 'Leg curl allongé', 'Femorali', ['Femorali'], ['Gastrocnemio'], 'Macchina', 'legCurl', 'hamstrings', 'back'),
  exercise('standing-leg-curl', 'Leg curl in piedi', 'Curl femoral de pie', 'Leg curl debout', 'Femorali', ['Femorali'], ['Gastrocnemio'], 'Macchina', 'legCurl', 'hamstrings', 'back'),
  exercise('nordic-curl', 'Nordic hamstring curl', 'Curl nórdico de isquiosurales', 'Nordic curl des ischio-jambiers', 'Femorali', ['Femorali'], ['Gastrocnemio'], 'Corpo libero · supporto', 'legCurl', 'hamstrings', 'back'),
  exercise('good-morning', 'Good morning', 'Buenos días', 'Good morning', 'Femorali', ['Femorali', 'Erettori spinali'], ['Grande gluteo', 'Adduttore grande'], 'Bilanciere', 'hinge', 'hamstrings', 'back'),
  exercise('glute-ham-raise', 'Glute-ham raise', 'Elevación glúteo-isquios', 'Glute-ham raise', 'Femorali', ['Femorali'], ['Grande gluteo', 'Erettori spinali'], 'Glute-ham developer', 'legCurl', 'hamstrings', 'back'),
  exercise('single-leg-rdl', 'Stacco rumeno monopodalico', 'Peso muerto rumano a una pierna', 'Soulevé de terre roumain sur une jambe', 'Femorali', ['Femorali'], ['Grande gluteo', 'Medio gluteo', 'Erettori spinali'], 'Manubrio/kettlebell', 'hinge', 'hamstrings', 'back'),
  exercise('cable-pull-through', 'Cable pull-through', 'Pull-through en polea', 'Pull-through à la poulie', 'Femorali', ['Femorali'], ['Grande gluteo', 'Erettori spinali'], 'Cavi · corda', 'hinge', 'hamstrings', 'back'),

  // GLUTEI
  exercise('barbell-hip-thrust', 'Hip thrust con bilanciere', 'Hip thrust con barra', 'Hip thrust à la barre', 'Glutei', ['Grande gluteo'], ['Femorali', 'Adduttore grande'], 'Bilanciere · panca', 'hip', 'glutes', 'back'),
  exercise('glute-bridge', 'Glute bridge', 'Puente de glúteos', 'Pont fessier', 'Glutei', ['Grande gluteo'], ['Femorali'], 'Corpo libero/bilanciere', 'hip', 'glutes', 'back'),
  exercise('cable-kickback', 'Kickback al cavo', 'Patada de glúteo en polea', 'Extension de hanche à la poulie', 'Glutei', ['Grande gluteo'], ['Femorali'], 'Cavi · cavigliera', 'hip', 'glutes', 'back'),
  exercise('hip-abduction-machine', 'Abduzioni alla macchina', 'Abducción de cadera en máquina', 'Abduction de hanche à la machine', 'Glutei', ['Medio gluteo', 'Piccolo gluteo'], ['Tensore della fascia lata'], 'Macchina', 'hip', 'glutes', 'back'),
  exercise('cable-hip-abduction', 'Abduzione dell’anca al cavo', 'Abducción de cadera en polea', 'Abduction de hanche à la poulie', 'Glutei', ['Medio gluteo'], ['Piccolo gluteo', 'Tensore della fascia lata'], 'Cavo · cavigliera', 'hip', 'glutes', 'back'),
  exercise('sumo-squat', 'Sumo squat', 'Sentadilla sumo', 'Squat sumo', 'Glutei', ['Grande gluteo', 'Adduttori'], ['Quadricipite femorale'], 'Manubrio/kettlebell', 'squat', 'glutes', 'back'),
  exercise('single-leg-hip-thrust', 'Hip thrust monopodalico', 'Hip thrust a una pierna', 'Hip thrust unilatéral', 'Glutei', ['Grande gluteo'], ['Femorali', 'Medio gluteo'], 'Corpo libero/panca', 'hip', 'glutes', 'back'),
  exercise('45-degree-back-extension', 'Iperestensioni 45° focus glutei', 'Extensiones lumbares a 45° para glúteos', 'Extensions lombaires à 45° accent fessiers', 'Glutei', ['Grande gluteo'], ['Femorali', 'Erettori spinali'], 'Panca 45°', 'hinge', 'glutes', 'back'),
  exercise('frog-pump', 'Frog pump', 'Frog pump', 'Frog pump', 'Glutei', ['Grande gluteo'], ['Medio gluteo'], 'Corpo libero', 'hip', 'glutes', 'back'),
  exercise('step-up-glute', 'Step-up alto focus glutei', 'Subida alta al cajón para glúteos', 'Montée haute sur box accent fessiers', 'Glutei', ['Grande gluteo'], ['Medio gluteo', 'Quadricipite femorale'], 'Box · manubri', 'squat', 'glutes', 'back'),

  // POLPACCI
  exercise('standing-calf-raise', 'Calf raise in piedi', 'Elevación de gemelos de pie', 'Extension des mollets debout', 'Polpacci', ['Gastrocnemio'], ['Soleo'], 'Macchina', 'calf', 'calves', 'back'),
  exercise('seated-calf-raise', 'Calf raise da seduto', 'Elevación de gemelos sentado', 'Extension des mollets assis', 'Polpacci', ['Soleo'], ['Gastrocnemio'], 'Macchina', 'calf', 'calves', 'back'),
  exercise('leg-press-calf', 'Calf raise alla leg press', 'Elevación de gemelos en prensa', 'Extension des mollets à la presse', 'Polpacci', ['Gastrocnemio', 'Soleo'], ['Muscoli intrinseci del piede'], 'Leg press', 'calf', 'calves', 'back'),
  exercise('donkey-calf-raise', 'Donkey calf raise', 'Elevación de gemelos tipo burro', 'Extension des mollets donkey', 'Polpacci', ['Gastrocnemio'], ['Soleo'], 'Macchina/corpo libero', 'calf', 'calves', 'back'),
  exercise('single-leg-calf', 'Calf raise monopodalico', 'Elevación de gemelos a una pierna', 'Extension des mollets sur une jambe', 'Polpacci', ['Gastrocnemio', 'Soleo'], ['Muscoli intrinseci del piede'], 'Corpo libero/manubrio', 'calf', 'calves', 'back'),
  exercise('tibialis-raise', 'Tibialis raise', 'Elevación del tibial anterior', 'Relevé du tibial antérieur', 'Polpacci', ['Tibiale anteriore'], ['Estensori delle dita'], 'Macchina/muro', 'calf', 'calves'),

  // ADDOMINALI
  exercise('crunch', 'Crunch a terra', 'Crunch en el suelo', 'Crunch au sol', 'Addominali', ['Retto dell’addome'], ['Obliqui'], 'Corpo libero', 'core', 'abs'),
  exercise('cable-crunch', 'Crunch ai cavi', 'Crunch en polea', 'Crunch à la poulie', 'Addominali', ['Retto dell’addome'], ['Obliqui'], 'Cavi · corda', 'core', 'abs'),
  exercise('reverse-crunch', 'Crunch inverso', 'Crunch inverso', 'Crunch inversé', 'Addominali', ['Retto dell’addome'], ['Obliqui'], 'Corpo libero', 'core', 'abs'),
  exercise('hanging-knee-raise', 'Sollevamento ginocchia alla sbarra', 'Elevación de rodillas colgado', 'Relevé de genoux suspendu', 'Addominali', ['Retto dell’addome'], ['Flessori dell’anca', 'Obliqui'], 'Sbarra', 'core', 'abs'),
  exercise('hanging-leg-raise', 'Sollevamento gambe alla sbarra', 'Elevación de piernas colgado', 'Relevé de jambes suspendu', 'Addominali', ['Retto dell’addome'], ['Flessori dell’anca', 'Obliqui'], 'Sbarra', 'core', 'abs'),
  exercise('ab-wheel', 'Ab wheel rollout', 'Rueda abdominal', 'Déploiement à la roue abdominale', 'Addominali', ['Retto dell’addome', 'Trasverso dell’addome'], ['Gran dorsale', 'Dentato anteriore', 'Flessori dell’anca'], 'Ruota addominale', 'stability', 'abs'),
  exercise('plank', 'Plank', 'Plancha', 'Gainage ventral', 'Addominali', ['Trasverso dell’addome', 'Retto dell’addome'], ['Obliqui', 'Grande gluteo', 'Deltoide anteriore'], 'Corpo libero', 'stability', 'abs'),
  exercise('side-plank', 'Side plank', 'Plancha lateral', 'Gainage latéral', 'Addominali', ['Obliqui', 'Quadrato dei lombi'], ['Trasverso dell’addome', 'Medio gluteo'], 'Corpo libero', 'stability', 'abs'),
  exercise('pallof-press', 'Pallof press', 'Pallof press', 'Pallof press', 'Addominali', ['Obliqui', 'Trasverso dell’addome'], ['Retto dell’addome', 'Glutei'], 'Cavi/elastico', 'stability', 'abs'),
  exercise('dead-bug', 'Dead bug', 'Dead bug', 'Dead bug', 'Addominali', ['Trasverso dell’addome'], ['Retto dell’addome', 'Flessori dell’anca'], 'Corpo libero', 'stability', 'abs'),
  exercise('sit-up', 'Sit-up', 'Abdominales sit-up', 'Redressement assis', 'Addominali', ['Retto dell’addome'], ['Flessori dell’anca', 'Obliqui'], 'Corpo libero', 'core', 'abs'),
  exercise('decline-crunch', 'Crunch su panca declinata', 'Crunch en banco declinado', 'Crunch sur banc décliné', 'Addominali', ['Retto dell’addome'], ['Obliqui', 'Flessori dell’anca'], 'Panca declinata', 'core', 'abs'),

  // ESERCIZI AGGIUNTIVI OVERGEAR — ampliamento del catalogo
  exercise('machine-chest-press', 'Chest press alla macchina convergente', 'Press de pecho en máquina convergente', 'Développé poitrine à la machine convergente', 'Petto', ['Grande pettorale'], ['Tricipite brachiale', 'Deltoide anteriore'], 'Macchina', 'push', 'chest'),
  exercise('incline-machine-press', 'Chest press inclinata alla macchina', 'Press inclinado en máquina', 'Développé incliné à la machine', 'Petto', ['Fascio clavicolare del grande pettorale'], ['Deltoide anteriore', 'Tricipite brachiale'], 'Macchina · panca inclinata', 'push', 'chest'),
  exercise('low-to-high-cable-fly', 'Croci ai cavi dal basso verso l’alto', 'Aperturas en polea de abajo hacia arriba', 'Écartés à la poulie de bas en haut', 'Petto', ['Fascio clavicolare del grande pettorale'], ['Deltoide anteriore'], 'Cavi', 'fly', 'chest'),
  exercise('high-to-low-cable-fly', 'Croci ai cavi dall’alto verso il basso', 'Aperturas en polea de arriba hacia abajo', 'Écartés à la poulie de haut en bas', 'Petto', ['Fascio sternocostale del grande pettorale'], ['Deltoide anteriore'], 'Cavi', 'fly', 'chest'),
  exercise('machine-high-row', 'High row alla macchina', 'Remo alto en máquina', 'Rowing haut à la machine', 'Schiena', ['Gran dorsale', 'Romboidi'], ['Trapezio medio', 'Deltoide posteriore', 'Bicipite brachiale'], 'Macchina', 'row', 'back', 'back'),
  exercise('chest-supported-dumbbell-row', 'Rematore con manubri a petto supportato', 'Remo con mancuernas con pecho apoyado', 'Rowing avec haltères et poitrine appuyée', 'Schiena', ['Romboidi', 'Gran dorsale'], ['Trapezio medio', 'Deltoide posteriore', 'Bicipite brachiale'], 'Manubri · panca inclinata', 'row', 'back', 'back'),
  exercise('kneeling-single-arm-pulldown', 'Lat machine unilaterale in ginocchio', 'Jalón unilateral arrodillado', 'Tirage vertical unilatéral à genoux', 'Schiena', ['Gran dorsale'], ['Grande rotondo', 'Bicipite brachiale'], 'Cavo singolo', 'pull', 'back', 'back'),
  exercise('lean-away-cable-lateral-raise', 'Alzata laterale al cavo con busto inclinato', 'Elevación lateral en polea con inclinación del torso', 'Élévation latérale à la poulie avec inclinaison du buste', 'Spalle', ['Deltoide laterale'], ['Sovraspinato', 'Trapezio superiore'], 'Cavi', 'raise', 'shoulders'),
  exercise('cable-rear-delt-fly', 'Croci inverse ai cavi', 'Aperturas inversas en polea', 'Écartés inversés à la poulie', 'Spalle', ['Deltoide posteriore'], ['Romboidi', 'Trapezio medio'], 'Cavi', 'raise', 'shoulders', 'back'),
  exercise('single-arm-overhead-cable-extension', 'Estensione overhead unilaterale al cavo', 'Extensión unilateral por encima de la cabeza en polea', 'Extension unilatérale au-dessus de la tête à la poulie', 'Tricipiti', ['Capo lungo del tricipite'], ['Vasto laterale e mediale del tricipite'], 'Cavo singolo', 'extension', 'triceps', 'back'),
  exercise('cross-body-cable-triceps-extension', 'Estensione tricipiti al cavo in adduzione', 'Extensión de tríceps cruzada en polea', 'Extension triceps croisée à la poulie', 'Tricipiti', ['Tricipite brachiale'], ['Anconeo'], 'Cavo singolo', 'extension', 'triceps', 'back'),
  exercise('pendulum-squat', 'Pendulum squat', 'Sentadilla pendular', 'Squat pendulaire', 'Quadricipiti', ['Quadricipite femorale'], ['Grande gluteo', 'Adduttori'], 'Macchina', 'squat', 'quads'),
  exercise('smith-squat-heels-elevated', 'Squat alla Smith con talloni rialzati', 'Sentadilla en multipower con talones elevados', 'Squat à la Smith avec talons surélevés', 'Quadricipiti', ['Quadricipite femorale'], ['Grande gluteo', 'Adduttori'], 'Smith machine · rialzo', 'squat', 'quads'),
  exercise('single-leg-extension', 'Leg extension unilaterale', 'Extensión de rodilla unilateral', 'Extension de genou unilatérale', 'Quadricipiti', ['Quadricipite femorale'], ['Retto femorale'], 'Macchina', 'extension', 'quads'),
  exercise('single-leg-seated-leg-curl', 'Leg curl da seduto unilaterale', 'Curl femoral sentado unilateral', 'Leg curl assis unilatéral', 'Femorali', ['Femorali'], ['Gastrocnemio'], 'Macchina', 'legCurl', 'hamstrings', 'back'),
  exercise('smith-hip-thrust', 'Hip thrust alla Smith machine', 'Hip thrust en multipower', 'Hip thrust à la Smith machine', 'Glutei', ['Grande gluteo'], ['Femorali', 'Adduttore grande'], 'Smith machine · panca', 'hip', 'glutes', 'back'),
  exercise('glute-drive-machine', 'Glute drive alla macchina', 'Glute drive en máquina', 'Glute drive à la machine', 'Glutei', ['Grande gluteo'], ['Femorali', 'Adduttore grande'], 'Macchina', 'hip', 'glutes', 'back'),
  exercise('glute-kickback-machine', 'Kickback glutei alla macchina', 'Patada de glúteo en máquina', 'Extension de hanche à la machine', 'Glutei', ['Grande gluteo'], ['Femorali'], 'Macchina', 'hip', 'glutes', 'back'),
  exercise('standing-calf-raise-smith', 'Calf raise in piedi alla Smith machine', 'Elevación de gemelos en multipower', 'Extension des mollets debout à la Smith machine', 'Polpacci', ['Gastrocnemio'], ['Soleo'], 'Smith machine · rialzo', 'calf', 'calves', 'back'),
  exercise('single-leg-calf-raise-step', 'Calf raise monopodalico su rialzo', 'Elevación de gemelos unilateral sobre escalón', 'Extension des mollets sur une jambe surélevée', 'Polpacci', ['Gastrocnemio', 'Soleo'], ['Muscoli intrinseci del piede'], 'Box · corpo libero', 'calf', 'calves', 'back'),
  exercise('kneeling-rope-crunch', 'Crunch ai cavi in ginocchio con corda', 'Crunch arrodillado en polea con cuerda', 'Crunch à genoux à la poulie avec corde', 'Addominali', ['Retto dell’addome'], ['Obliqui'], 'Cavi · corda', 'core', 'abs'),
  exercise('weighted-decline-crunch', 'Crunch zavorrato su panca declinata', 'Crunch declinado con carga', 'Crunch décliné lesté', 'Addominali', ['Retto dell’addome'], ['Obliqui', 'Flessori dell’anca'], 'Panca declinata · disco', 'core', 'abs'),
  exercise('machine-ab-crunch', 'Crunch alla macchina', 'Crunch en máquina', 'Crunch à la machine', 'Addominali', ['Retto dell’addome'], ['Obliqui'], 'Macchina', 'core', 'abs'),
];

export const EXERCISE_GROUPS: ExerciseGroup[] = [
  'Petto',
  'Schiena',
  'Spalle',
  'Bicipiti',
  'Tricipiti',
  'Avambracci',
  'Quadricipiti',
  'Femorali',
  'Glutei',
  'Polpacci',
  'Addominali',
];

export const EXERCISE_GUIDES: Record<
  'it' | 'es' | 'fr',
  Record<ExerciseGuideKey, { summary: string; execution: string[]; errors: string[] }>
> = {
  it: {
    push: { summary: 'Movimento di spinta: il carico si allontana dal tronco mantenendo il controllo della traiettoria.', execution: ['Stabilizza tronco e scapole; imposta presa e appoggi prima di iniziare.', 'Spingi senza rimbalzi, mantieni polsi allineati e controlla la fase di discesa.'], errors: ['Inarcare eccessivamente la zona lombare o perdere gli appoggi.', 'Far rimbalzare il carico o forzare un range di movimento doloroso.'] },
    fly: { summary: 'Movimento di adduzione orizzontale: le braccia si avvicinano davanti al torace con gomiti leggermente flessi.', execution: ['Mantieni una flessione lieve e costante dei gomiti e il torace stabile.', 'Avvicina le braccia seguendo un arco controllato; torna lentamente senza perdere tensione.'], errors: ['Trasformare il movimento in una distensione piegando e stendendo i gomiti.', 'Usare troppo carico e portare la spalla in una posizione forzata.'] },
    pull: { summary: 'Trazione verticale: porta il braccio verso il tronco senza compensare con slanci.', execution: ['Parti con tronco stabile e spalle lontane dalle orecchie.', 'Guida il movimento con i gomiti; ritorna lentamente fino a un allungamento tollerato.'], errors: ['Oscillare con il busto per spostare il carico.', 'Tirare solo con le mani o forzare la posizione delle spalle.'] },
    row: { summary: 'Trazione orizzontale: avvicina il gomito al tronco controllando scapole e colonna.', execution: ['Mantieni la colonna neutra e il busto fermo o appoggiato.', 'Tira portando i gomiti indietro; ritorna lentamente senza lasciar cadere le spalle.'], errors: ['Arrotondare la schiena o usare slancio del busto.', 'Sollevare le spalle verso le orecchie o accorciare troppo il movimento.'] },
    raise: { summary: 'Movimento di isolamento della spalla o del cingolo scapolare, con carico moderato e traiettoria precisa.', execution: ['Mantieni il busto fermo e una leggera flessione del gomito.', 'Solleva fino al range che controlli senza slancio e abbassa lentamente.'], errors: ['Dondolare il busto o usare un carico che impone compensi.', 'Scrollare le spalle o perdere il controllo nella discesa.'] },
    curl: { summary: 'Flessione del gomito: il braccio resta stabile mentre l’avambraccio ruota o si flette.', execution: ['Mantieni gomiti vicini alla posizione scelta e polsi neutri.', 'Fletti il gomito senza slanciare il busto; abbassa lentamente fino all’estensione controllata.'], errors: ['Portare i gomiti avanti e indietro per aiutarsi.', 'Estendere bruscamente il gomito o piegare i polsi sotto carico.'] },
    extension: { summary: 'Estensione del gomito: il movimento avviene soprattutto nell’articolazione del gomito.', execution: ['Stabilizza la parte superiore del braccio e prepara il tronco.', 'Estendi senza bloccare violentemente il gomito; ritorna lentamente nella posizione iniziale.'], errors: ['Muovere tutta la spalla per completare la ripetizione.', 'Usare slancio o carichi che provocano dolore al gomito.'] },
    squat: { summary: 'Schema dominante di ginocchio e anca: scendi mantenendo appoggio stabile e controllo del bacino.', execution: ['Distribuisci il peso sul piede e mantieni il ginocchio orientato in linea con le dita.', 'Scendi nel range controllabile, poi risali mantenendo il tronco stabile.'], errors: ['Collassare le ginocchia verso l’interno o perdere l’appoggio del piede.', 'Arrotondare la zona lombare o rimbalzare in fondo al movimento.'] },
    hinge: { summary: 'Hip hinge: il movimento parte dall’anca, con colonna neutra e carico vicino al corpo.', execution: ['Sblocca leggermente le ginocchia e porta indietro il bacino.', 'Mantieni il carico vicino alle gambe; estendi l’anca per tornare in posizione eretta.'], errors: ['Trasformare il movimento in uno squat piegando troppo le ginocchia.', 'Flettere o iperestendere la colonna per aumentare il range.'] },
    legCurl: { summary: 'Flessione del ginocchio contro resistenza, con bacino e coscia stabilizzati.', execution: ['Regola la macchina in modo che l’asse coincida con il ginocchio.', 'Fletti il ginocchio senza sollevare il bacino e ritorna lentamente.'], errors: ['Usare slancio o sollevare il bacino dal supporto.', 'Lasciare ricadere il carico nella fase eccentrica.'] },
    hip: { summary: 'Estensione o abduzione dell’anca per allenare la muscolatura glutea.', execution: ['Stabilizza bacino e tronco prima di iniziare.', 'Muovi l’anca senza ruotare il bacino; contrai il gluteo e ritorna lentamente.'], errors: ['Inarcare la zona lombare per simulare maggiore estensione.', 'Ruotare il bacino o accelerare la fase di ritorno.'] },
    calf: { summary: 'Flessione plantare o dorsale della caviglia con escursione controllata.', execution: ['Mantieni ginocchio e appoggio coerenti con la variante scelta.', 'Sali o scendi attraverso l’articolazione della caviglia; pausa breve e ritorno controllato.'], errors: ['Rimbalzare sfruttando l’elasticità del tendine.', 'Usare un’escursione parziale o ruotare i piedi senza necessità.'] },
    core: { summary: 'Flessione controllata del tronco o del bacino per allenare la parete addominale.', execution: ['Mantieni il movimento concentrato sul tronco o sul bacino, senza tirare il collo.', 'Espira durante la fase di contrazione e ritorna lentamente.'], errors: ['Tirare la testa con le mani o usare slancio.', 'Confondere la flessione del tronco con una semplice oscillazione delle anche.'] },
    stability: { summary: 'Esercizio di stabilità: il tronco resiste a estensione, rotazione o inclinazione.', execution: ['Mantieni costole e bacino allineati e respira senza perdere tensione.', 'Esegui il movimento lentamente, evitando che il bacino ruoti o ceda.'], errors: ['Trattenere il respiro per tutta la serie.', 'Lasciare cedere la zona lombare o ruotare il bacino.'] },
    carry: { summary: 'Trasporto del carico: cammina mantenendo presa salda, tronco stabile e passi controllati.', execution: ['Afferra i carichi, stabilizza spalle e tronco e mantieni il busto eretto.', 'Cammina con passi regolari senza oscillare; posa i pesi con controllo.'], errors: ['Inclinare il busto o lasciare che le spalle cedano in avanti.', 'Usare carichi che compromettono la presa o la qualità del passo.'] },
    forearm: { summary: 'Lavoro specifico di polso, presa o rotazione dell’avambraccio.', execution: ['Stabilizza l’avambraccio e muovi solo l’articolazione prevista.', 'Usa un carico leggero/moderato e completa il range senza scatti.'], errors: ['Muovere il gomito o la spalla al posto del polso.', 'Usare carichi eccessivi o movimenti rapidi e incontrollati.'] },
  },
  es: {
    push: { summary: 'Movimiento de empuje: aleja la carga del torso manteniendo una trayectoria controlada.', execution: ['Estabiliza el tronco y las escápulas; ajusta agarre y apoyos antes de empezar.', 'Empuja sin rebotes, mantén las muñecas alineadas y controla la bajada.'], errors: ['Arquear en exceso la zona lumbar o perder los apoyos.', 'Rebotar la carga o forzar un rango de movimiento doloroso.'] },
    fly: { summary: 'Aducción horizontal: acerca los brazos delante del pecho con los codos ligeramente flexionados.', execution: ['Mantén una flexión leve y constante de los codos y el torso estable.', 'Acerca los brazos en un arco controlado; vuelve despacio sin perder tensión.'], errors: ['Convertir el movimiento en un press flexionando y extendiendo los codos.', 'Usar demasiado peso y forzar la posición del hombro.'] },
    pull: { summary: 'Tracción vertical: lleva el brazo hacia el torso sin compensar con balanceos.', execution: ['Empieza con el torso estable y los hombros alejados de las orejas.', 'Guía el movimiento con los codos; vuelve despacio hasta un estiramiento tolerable.'], errors: ['Balancear el tronco para mover la carga.', 'Tirar solo con las manos o forzar la posición de los hombros.'] },
    row: { summary: 'Tracción horizontal: acerca el codo al torso controlando las escápulas y la columna.', execution: ['Mantén la columna neutra y el torso quieto o apoyado.', 'Lleva los codos atrás; vuelve despacio sin dejar caer los hombros.'], errors: ['Redondear la espalda o impulsarse con el torso.', 'Encoger los hombros o acortar demasiado el recorrido.'] },
    raise: { summary: 'Aislamiento del hombro o de la cintura escapular, con carga moderada y trayectoria precisa.', execution: ['Mantén el torso quieto y una ligera flexión del codo.', 'Eleva hasta el rango que puedas controlar y baja lentamente.'], errors: ['Balancear el torso o usar un peso que obliga a compensar.', 'Encoger los hombros o perder el control al bajar.'] },
    curl: { summary: 'Flexión del codo: el brazo permanece estable mientras el antebrazo se flexiona o rota.', execution: ['Mantén los codos en la posición elegida y las muñecas neutras.', 'Flexiona sin balancear el torso; baja lentamente hasta una extensión controlada.'], errors: ['Mover los codos hacia delante y atrás para ayudarte.', 'Extender el codo de golpe o doblar las muñecas bajo carga.'] },
    extension: { summary: 'Extensión del codo: el movimiento ocurre principalmente en la articulación del codo.', execution: ['Estabiliza la parte superior del brazo y prepara el tronco.', 'Extiende sin bloquear bruscamente el codo; vuelve lentamente.'], errors: ['Mover todo el hombro para completar la repetición.', 'Usar impulso o cargas que provoquen dolor en el codo.'] },
    squat: { summary: 'Patrón dominante de rodilla y cadera: baja con apoyo estable y control de la pelvis.', execution: ['Reparte el peso en el pie y mantén la rodilla alineada con los dedos.', 'Baja dentro de un rango controlable y sube con el tronco estable.'], errors: ['Dejar que las rodillas colapsen hacia dentro o perder el apoyo del pie.', 'Redondear la zona lumbar o rebotar abajo.'] },
    hinge: { summary: 'Bisagra de cadera: el movimiento parte de la cadera, con columna neutra y carga cerca del cuerpo.', execution: ['Desbloquea ligeramente las rodillas y lleva la pelvis hacia atrás.', 'Mantén la carga cerca de las piernas y extiende la cadera para erguirte.'], errors: ['Convertirlo en una sentadilla flexionando demasiado las rodillas.', 'Flexionar o hiperextender la columna para ganar recorrido.'] },
    legCurl: { summary: 'Flexión de rodilla contra resistencia, con pelvis y muslo estabilizados.', execution: ['Ajusta la máquina para que el eje coincida con la rodilla.', 'Flexiona sin levantar la pelvis y vuelve lentamente.'], errors: ['Usar impulso o levantar la pelvis del apoyo.', 'Dejar caer la carga en la fase excéntrica.'] },
    hip: { summary: 'Extensión o abducción de cadera para trabajar la musculatura glútea.', execution: ['Estabiliza la pelvis y el tronco antes de empezar.', 'Mueve la cadera sin girar la pelvis; contrae el glúteo y vuelve despacio.'], errors: ['Arquear la zona lumbar para simular más extensión.', 'Girar la pelvis o acelerar el retorno.'] },
    calf: { summary: 'Flexión plantar o dorsal del tobillo con recorrido controlado.', execution: ['Mantén la rodilla y el apoyo adecuados para la variante elegida.', 'Sube o baja desde el tobillo; haz una breve pausa y vuelve con control.'], errors: ['Rebotar aprovechando la elasticidad del tendón.', 'Usar un recorrido parcial o girar los pies sin necesidad.'] },
    core: { summary: 'Flexión controlada del tronco o de la pelvis para trabajar la pared abdominal.', execution: ['Concentra el movimiento en el tronco o la pelvis, sin tirar del cuello.', 'Espira durante la contracción y vuelve lentamente.'], errors: ['Tirar de la cabeza con las manos o usar impulso.', 'Confundir la flexión del tronco con un balanceo de cadera.'] },
    stability: { summary: 'Ejercicio de estabilidad: el tronco resiste la extensión, la rotación o la inclinación.', execution: ['Mantén costillas y pelvis alineadas y respira sin perder tensión.', 'Muévete despacio evitando que la pelvis rote o ceda.'], errors: ['Contener la respiración durante toda la serie.', 'Dejar caer la zona lumbar o girar la pelvis.'] },
    carry: { summary: 'Transporte de cargas: camina con agarre firme, tronco estable y pasos controlados.', execution: ['Sujeta las cargas, estabiliza los hombros y mantén el torso erguido.', 'Camina con pasos regulares sin balancearte; deja las cargas con control.'], errors: ['Inclinar el torso o dejar que los hombros caigan hacia delante.', 'Usar un peso que comprometa el agarre o la calidad de la marcha.'] },
    forearm: { summary: 'Trabajo específico de muñeca, agarre o rotación del antebrazo.', execution: ['Estabiliza el antebrazo y mueve solo la articulación prevista.', 'Usa una carga ligera o moderada y completa el recorrido sin tirones.'], errors: ['Mover el codo o el hombro en lugar de la muñeca.', 'Usar demasiado peso o movimientos rápidos sin control.'] },
  },
  fr: {
    push: { summary: 'Mouvement de poussée : éloignez la charge du torse en contrôlant la trajectoire.', execution: ['Stabilisez le tronc et les omoplates ; réglez la prise et les appuis avant de commencer.', 'Poussez sans rebond, gardez les poignets alignés et contrôlez la descente.'], errors: ['Cambrer excessivement le bas du dos ou perdre les appuis.', 'Faire rebondir la charge ou forcer une amplitude douloureuse.'] },
    fly: { summary: 'Adduction horizontale : rapprochez les bras devant le thorax avec les coudes légèrement fléchis.', execution: ['Gardez une légère flexion constante des coudes et le torse stable.', 'Rapprochez les bras en arc contrôlé ; revenez lentement sans perdre la tension.'], errors: ['Transformer le mouvement en développé en fléchissant et tendant les coudes.', 'Utiliser trop de charge et forcer la position de l’épaule.'] },
    pull: { summary: 'Tirage vertical : rapprochez le bras du torse sans compenser par un balancement.', execution: ['Commencez avec le torse stable et les épaules éloignées des oreilles.', 'Guidez le mouvement avec les coudes ; revenez lentement jusqu’à un étirement toléré.'], errors: ['Balancer le buste pour déplacer la charge.', 'Tirer uniquement avec les mains ou forcer la position des épaules.'] },
    row: { summary: 'Tirage horizontal : rapprochez le coude du torse en contrôlant les omoplates et la colonne.', execution: ['Gardez la colonne neutre et le buste immobile ou appuyé.', 'Tirez les coudes vers l’arrière ; revenez lentement sans laisser tomber les épaules.'], errors: ['Arrondir le dos ou utiliser l’élan du buste.', 'Hausser les épaules ou réduire excessivement l’amplitude.'] },
    raise: { summary: 'Isolation de l’épaule ou de la ceinture scapulaire, avec charge modérée et trajectoire précise.', execution: ['Gardez le buste immobile et une légère flexion du coude.', 'Levez dans l’amplitude contrôlée puis redescendez lentement.'], errors: ['Balancer le buste ou utiliser une charge imposant des compensations.', 'Hausser les épaules ou perdre le contrôle à la descente.'] },
    curl: { summary: 'Flexion du coude : le bras reste stable tandis que l’avant-bras fléchit ou tourne.', execution: ['Gardez les coudes dans la position choisie et les poignets neutres.', 'Fléchissez sans élan du buste ; redescendez lentement et avec contrôle.'], errors: ['Déplacer les coudes d’avant en arrière pour aider le mouvement.', 'Tendre brusquement le coude ou casser les poignets sous charge.'] },
    extension: { summary: 'Extension du coude : le mouvement se déroule principalement au niveau de l’articulation du coude.', execution: ['Stabilisez le haut du bras et préparez le tronc.', 'Tendez sans verrouiller brutalement le coude ; revenez lentement.'], errors: ['Bouger toute l’épaule pour terminer la répétition.', 'Utiliser de l’élan ou une charge douloureuse pour le coude.'] },
    squat: { summary: 'Mouvement dominant genou-hanche : descendez avec des appuis stables et un bassin contrôlé.', execution: ['Répartissez le poids sur le pied et gardez le genou aligné avec les orteils.', 'Descendez dans une amplitude maîtrisée puis remontez avec le tronc stable.'], errors: ['Laisser les genoux rentrer vers l’intérieur ou perdre l’appui du pied.', 'Arrondir le bas du dos ou rebondir en bas du mouvement.'] },
    hinge: { summary: 'Charnière de hanche : le mouvement part des hanches, colonne neutre et charge près du corps.', execution: ['Déverrouillez légèrement les genoux et poussez le bassin vers l’arrière.', 'Gardez la charge près des jambes ; étendez les hanches pour vous redresser.'], errors: ['Transformer le mouvement en squat en pliant trop les genoux.', 'Fléchir ou hyperétendre la colonne pour gagner de l’amplitude.'] },
    legCurl: { summary: 'Flexion du genou contre résistance, avec bassin et cuisse stabilisés.', execution: ['Réglez la machine pour aligner son axe avec le genou.', 'Fléchissez sans soulever le bassin puis revenez lentement.'], errors: ['Utiliser de l’élan ou décoller le bassin du support.', 'Laisser retomber la charge pendant la phase excentrique.'] },
    hip: { summary: 'Extension ou abduction de hanche pour solliciter les muscles fessiers.', execution: ['Stabilisez le bassin et le tronc avant de commencer.', 'Bougez la hanche sans tourner le bassin ; contractez le fessier puis revenez lentement.'], errors: ['Cambrer le bas du dos pour simuler une plus grande extension.', 'Tourner le bassin ou accélérer le retour.'] },
    calf: { summary: 'Flexion plantaire ou dorsale de la cheville avec une amplitude contrôlée.', execution: ['Gardez le genou et les appuis adaptés à la variante choisie.', 'Montez ou descendez depuis la cheville ; marquez une courte pause et revenez avec contrôle.'], errors: ['Rebondir en utilisant l’élasticité du tendon.', 'Utiliser une amplitude partielle ou tourner les pieds inutilement.'] },
    core: { summary: 'Flexion contrôlée du tronc ou du bassin pour solliciter la sangle abdominale.', execution: ['Concentrez le mouvement sur le tronc ou le bassin, sans tirer sur le cou.', 'Expirez pendant la contraction et revenez lentement.'], errors: ['Tirer la tête avec les mains ou utiliser de l’élan.', 'Confondre la flexion du tronc avec un simple balancement des hanches.'] },
    stability: { summary: 'Exercice de stabilité : le tronc résiste à l’extension, à la rotation ou à l’inclinaison.', execution: ['Gardez les côtes et le bassin alignés et respirez sans perdre la tension.', 'Bougez lentement sans laisser le bassin tourner ou s’affaisser.'], errors: ['Retenir sa respiration pendant toute la série.', 'Laisser s’affaisser le bas du dos ou tourner le bassin.'] },
    carry: { summary: 'Transport de charges : marchez avec une prise ferme, le tronc stable et des pas contrôlés.', execution: ['Saisissez les charges, stabilisez les épaules et gardez le torse droit.', 'Marchez à pas réguliers sans balancer le corps ; reposez les charges avec contrôle.'], errors: ['Incliner le buste ou laisser les épaules partir vers l’avant.', 'Utiliser une charge qui compromet la prise ou la qualité de la marche.'] },
    forearm: { summary: 'Travail spécifique du poignet, de la préhension ou de la rotation de l’avant-bras.', execution: ['Stabilisez l’avant-bras et ne bougez que l’articulation ciblée.', 'Utilisez une charge légère à modérée et parcourez l’amplitude sans à-coups.'], errors: ['Bouger le coude ou l’épaule à la place du poignet.', 'Utiliser une charge excessive ou des mouvements rapides et incontrôlés.'] },
  },
};
