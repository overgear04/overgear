import type { ExerciseGroup } from './exercises';

/** Relationship between a study and the exact exercise shown in the planner. */
export type EvidenceKind = 'direct-comparison' | 'exercise-study' | 'related-variant' | 'group-guidance';

export type HypertrophySource = {
  id: string;
  pmid: string;
  authors: string;
  year: number;
  title: string;
  journal: string;
  kind: string;
  url: string;
  finding: string;
  limitation: string;
};

const pubmed = (pmid: string) => `https://pubmed.ncbi.nlm.nih.gov/${pmid}/`;

export const HYPERTROPHY_SOURCES: HypertrophySource[] = [
  {
    id: 'acsm-2026', pmid: '41843416', authors: 'Currier et al.', year: 2026,
    title: 'Resistance Training Prescription for Muscle Function, Hypertrophy, and Physical Performance in Healthy Adults: An Overview of Reviews',
    journal: 'Medicine & Science in Sports & Exercise', kind: 'ACSM Position Stand · overview of 137 systematic reviews',
    url: pubmed('41843416'),
    finding: 'Sintesi di 137 revisioni sistematiche e oltre 30.000 partecipanti. Per l’ipertrofia, volumi settimanali più elevati (in particolare ≥10 serie per gruppo) sono associati a maggiori adattamenti. Tipo di attrezzatura, complessità dell’esercizio e cedimento momentaneo non mostrano una superiorità universale e costante.',
    limitation: 'La ricerca bibliografica inclusa arriva a ottobre 2024; le indicazioni riguardano adulti sani e non classificano i migliori esercizi per ogni muscolo. Le 10 serie sono un riferimento, non una soglia obbligatoria per tutti.'
  },
  {
    id: 'network-2023', pmid: '37414459', authors: 'Currier et al.', year: 2023,
    title: 'Resistance training prescription for muscle strength and hypertrophy in healthy adults: a systematic review and Bayesian network meta-analysis',
    journal: 'British Journal of Sports Medicine', kind: 'Revisione sistematica e network meta-analysis',
    url: pubmed('37414459'),
    finding: 'La rete sull’ipertrofia comprendeva 119 studi e 3.364 partecipanti. Tutte le prescrizioni considerate hanno migliorato la crescita rispetto al controllo; i programmi multi-serie si sono collocati tra le opzioni meglio classificate.',
    limitation: 'Confronta combinazioni di carico, serie e frequenza, non esercizi specifici come panca contro chest press. Le graduatorie di rete non definiscono la dose migliore per ogni individuo.'
  },
  {
    id: 'dose-2026', pmid: '41343037', authors: 'Pelland et al.', year: 2026,
    title: 'The Resistance Training Dose Response: Meta-Regressions Exploring the Effects of Weekly Volume and Frequency on Muscle Hypertrophy and Strength Gains',
    journal: 'Sports Medicine', kind: 'Meta-regressione dose-risposta',
    url: pubmed('41343037'),
    finding: 'La meta-regressione include 67 studi e 2.058 partecipanti. In media, l’aumento del volume settimanale è associato a più ipertrofia, ma con rendimenti progressivamente decrescenti; la frequenza va soprattutto interpretata come modo di distribuire il volume.',
    limitation: 'Le meta-regressioni descrivono associazioni tra protocolli e risultati: non forniscono una dose ideale individuale e non sostituiscono il monitoraggio di recupero e progressione.'
  },
  {
    id: 'variation-2022', pmid: '35438660', authors: 'Kassiano et al.', year: 2022,
    title: 'Does Varying Resistance Exercises Promote Superior Muscle Hypertrophy and Strength Gains? A Systematic Review',
    journal: 'Journal of Strength and Conditioning Research', kind: 'Revisione sistematica',
    url: pubmed('35438660'),
    finding: 'La variazione pianificata degli esercizi può favorire adattamenti regionali; cambiare esercizi troppo spesso e senza criterio può rendere più difficile consolidare la progressione.',
    limitation: 'La revisione includeva solo otto studi e 241 partecipanti, tutti uomini giovani. Non permette di stabilire una rotazione ottimale per ogni muscolo.'
  },
  {
    id: 'pec-2024', pmid: '39593465', authors: 'Lanza et al.', year: 2024,
    title: 'Muscle hypertrophy response across four muscles involved in the bench press exercise: Randomized 10 weeks training intervention',
    journal: 'Journal of Bodywork and Movement Therapies', kind: 'Trial randomizzato · panca contro controllo',
    url: pubmed('39593465'),
    finding: 'In 24 uomini sani, un protocollo di panca di dieci settimane (13 partecipanti nel gruppo allenamento, 11 nel controllo) ha aumentato la sezione trasversa di grande pettorale, piccolo pettorale, deltoide anteriore e tricipite rispetto al controllo. Il pettorale maggiore ha mostrato una crescita superiore a piccolo pettorale e tricipite, non al deltoide anteriore.',
    limitation: 'Campione maschile e protocollo specifico, con partecipanti non impegnati in allenamento di forza nei sei mesi precedenti. Non confronta la panca con chest press, croci o altre varianti.'
  },
  {
    id: 'chest-2026', pmid: '43044059', authors: 'Dell’Avanzi et al.', year: 2026,
    title: 'Dumbbell Bench Press and Dumbbell Fly Elicit Similar Pectoralis Major Muscle Hypertrophy in Recreationally Trained Men',
    journal: 'Journal of Strength and Conditioning Research', kind: 'Confronto diretto · studio di allenamento',
    url: pubmed('43044059'),
    finding: 'In 26 uomini allenati, dieci settimane di panca con manubri e croci con manubri hanno prodotto aumenti simili dello spessore del grande pettorale nelle sedi misurate. La preferenza e la tolleranza possono quindi guidare la scelta tra queste due varianti.',
    limitation: 'Campione piccolo, solo uomini allenati e confronto limitato alle due varianti con manubri testate; non dimostra equivalenza tra ogni macchina, bilanciere e cavo.'
  },
  {
    id: 'biceps-2025', pmid: '39809454', authors: 'Kassiano et al.', year: 2025,
    title: 'Distinct muscle growth and strength adaptations after preacher and incline biceps curls',
    journal: 'International Journal of Sports Medicine', kind: 'Confronto diretto · trial randomizzato',
    url: pubmed('39809454'),
    finding: 'Il confronto tra curl inclinato e preacher ha rilevato differenze regionali di crescita: la variante inclinata ha favorito maggiormente alcune misure prossimali, mentre il preacher alcune misure distali. Non emerge un vincitore universale per tutto il bicipite.',
    limitation: 'Protocollo di otto settimane in donne giovani; i risultati regionali non dimostrano che la stessa entità di differenza si verifichi in ogni popolazione.'
  },
  {
    id: 'triceps-2023', pmid: '35819335', authors: 'Maeo et al.', year: 2023,
    title: 'Triceps brachii hypertrophy is substantially greater after elbow extension training performed in the overhead versus neutral arm position',
    journal: 'European Journal of Sport Science', kind: 'Confronto diretto · trial intra-soggetto',
    url: pubmed('35819335'),
    finding: 'In 21 adulti, dodici settimane di estensioni del gomito in posizione overhead hanno prodotto maggiori aumenti del volume del tricipite rispetto alla posizione neutra, soprattutto per il capo lungo.',
    limitation: 'Campione piccolo e protocollo specifico al cavo; non garantisce lo stesso effetto con ogni variante, attrezzo o soggetto.'
  },
  {
    id: 'quads-2026', pmid: '41379528', authors: 'Kassiano et al.', year: 2026,
    title: 'Comparison of Muscle Hypertrophy and Strength Adaptations Induced by Back Squat and Leg Extension Resistance Exercises',
    journal: 'Journal of Strength and Conditioning Research', kind: 'Confronto diretto · trial randomizzato',
    url: pubmed('41379528'),
    finding: 'In donne giovani non allenate, squat Smith e leg extension hanno prodotto adattamenti regionali differenti: la leg extension ha favorito il retto femorale, mentre lo squat ha favorito una regione del vasto laterale.',
    limitation: '63 donne non allenate e otto settimane; il risultato non stabilisce una superiorità generale per uomini allenati o per tutte le varianti di squat.'
  },
  {
    id: 'leg-press-2026', pmid: '41630124', authors: 'Kinoshita et al.', year: 2026,
    title: 'Hypertrophic Effects of Single- versus Multi-Joint Exercise: A Direct Comparison between Knee Extension and Leg Press',
    journal: 'Medicine & Science in Sports & Exercise', kind: 'Confronto diretto · trial intra-soggetto con MRI',
    url: pubmed('41630124'),
    finding: 'In 17 adulti non allenati, leg extension e leg press hanno prodotto aumenti simili dei vasti e del quadricipite nel complesso. La leg extension ha favorito il retto femorale; la leg press ha aumentato anche grande gluteo e grande adduttore.',
    limitation: 'Campione piccolo, non allenato e protocollo di dodici settimane. Il risultato non identifica un esercizio migliore per ogni esperienza, tecnica o obiettivo.'
  },
  {
    id: 'lateral-raise-2025', pmid: '40692697', authors: 'Larsen et al.', year: 2025,
    title: 'Dumbbell versus cable lateral raises for lateral deltoid hypertrophy: an experimental study',
    journal: 'Frontiers in Physiology', kind: 'Confronto diretto · trial intra-soggetto',
    url: pubmed('40692697'),
    finding: 'In 24 persone allenate, otto settimane di alzate laterali con manubri e al cavo hanno prodotto aumenti simili dello spessore del deltoide laterale.',
    limitation: 'Studio piccolo e confronto limitato a manubrio e cavo. Non dimostra che tutte le macchine o tutte le tecniche di alzata laterale siano equivalenti.'
  },
  {
    id: 'hamstrings-2021', pmid: '33009197', authors: 'Maeo et al.', year: 2021,
    title: 'Greater Hamstrings Muscle Hypertrophy but Similar Damage Protection after Training at Long versus Short Muscle Lengths',
    journal: 'Medicine & Science in Sports & Exercise', kind: 'Confronto diretto · trial intra-soggetto',
    url: pubmed('33009197'),
    finding: 'Nel confronto tra leg curl seduto e prono, il curl seduto ha prodotto maggiore crescita del volume complessivo dei femorali (circa 14% contro 9% nel campione), soprattutto nei muscoli biarticolari.',
    limitation: '20 adulti e dodici settimane; il risultato riguarda le varianti testate e non dimostra che ogni esercizio a muscolo allungato sia automaticamente superiore.'
  },
  {
    id: 'glutes-2023', pmid: '37877099', authors: 'Plotkin et al.', year: 2023,
    title: 'Hip thrust and back squat training elicit similar gluteus muscle hypertrophy and transfer similarly to the deadlift',
    journal: 'Frontiers in Physiology', kind: 'Confronto diretto · trial randomizzato',
    url: pubmed('37877099'),
    finding: 'Dopo nove settimane, hip thrust e back squat hanno prodotto crescita glutea simile nel campione studiato; lo squat ha favorito maggiormente alcuni adattamenti della coscia. L’hip thrust non è quindi sempre superiore allo squat.',
    limitation: '34 partecipanti non allenati e periodo breve. Nel 2026 è stata pubblicata una correzione su finanziamento, conflitti di interesse e registrazione retrospettiva del trial; gli autori/editori hanno dichiarato che non incide sui risultati, ma va letta insieme all’articolo originale.'
  },
  {
    id: 'glutes-correction-2026', pmid: '43017308', authors: 'Plotkin et al.', year: 2026,
    title: 'Correction: Hip thrust and back squat training elicit similar gluteus muscle hypertrophy and transfer similarly to the deadlift',
    journal: 'Frontiers in Physiology', kind: 'Erratum / correzione editoriale',
    url: pubmed('43017308'),
    finding: 'La correzione aggiorna dichiarazioni su finanziamento e conflitti di interesse e rende esplicita la registrazione retrospettiva del trial. La rivista afferma che la mancata registrazione prospettica non costituisce, nel caso specifico, motivo per considerare inaffidabili i risultati.',
    limitation: 'Non è un nuovo studio e non fornisce nuove misure di ipertrofia; va letta per interpretare correttamente trasparenza e limiti del trial originale.'
  },
  {
    id: 'glutes-review-2025', pmid: '40276368', authors: 'Krause Neto et al.', year: 2025,
    title: 'The impact of resistance training on gluteus maximus hypertrophy: a systematic review and meta-analysis',
    journal: 'Frontiers in Physiology', kind: 'Revisione sistematica e meta-analisi',
    url: pubmed('40276368'),
    finding: 'La revisione di dodici articoli supporta l’efficacia di diverse famiglie di esercizi: hip thrust, squat a profondità adeguata, leg press ed estensioni d’anca. Non propone una graduatoria definitiva tra tutte le varianti.',
    limitation: 'Numero limitato di studi e protocolli eterogenei; alcune indicazioni derivano da sottogruppi e non da confronti testa-a-testa tra ogni esercizio.'
  },
  {
    id: 'calves-2023', pmid: '38156065', authors: 'Kinoshita et al.', year: 2023,
    title: 'Triceps surae muscle hypertrophy is greater after standing versus seated calf-raise training',
    journal: 'Frontiers in Physiology', kind: 'Confronto diretto · trial intra-soggetto con MRI',
    url: pubmed('38156065'),
    finding: 'In 14 adulti non allenati, la variante in piedi ha prodotto maggiore crescita del gastrocnemio e del volume complessivo del tricipite surale rispetto alla variante seduta; il soleo è aumentato in entrambe le condizioni.',
    limitation: 'Campione piccolo, non allenato e protocollo di dodici settimane. La conclusione riguarda il confronto specifico tra ginocchio esteso e flesso.'
  },
  {
    id: 'muscle-length-2025', pmid: '40570881', authors: 'Varovic et al.', year: 2025,
    title: 'Does Muscle Length Influence Regional Hypertrophy? A Systematic Review and Meta-Analysis',
    journal: 'International Journal of Sports Medicine', kind: 'Revisione sistematica e meta-analisi',
    url: pubmed('40570881'),
    finding: 'La meta-analisi di dodici studi ha stimato differenze regionali generalmente piccole tra allenamento a lunghezze muscolari medie più lunghe o più corte. Non supporta la regola semplicistica secondo cui ogni esercizio in allungamento è sempre superiore.',
    limitation: 'Gli studi inclusi hanno manipolato in modi diversi lunghezza e ROM; la media aggregata può nascondere risposte specifiche di singoli muscoli ed esercizi.'
  },
  {
    id: 'emg-2022', pmid: '35006527', authors: 'Vigotsky et al.', year: 2022,
    title: 'Longing for a Longitudinal Proxy: Acutely Measured Surface EMG Amplitude is not a Validated Predictor of Muscle Hypertrophy',
    journal: 'Sports Medicine', kind: 'Revisione critica metodologica',
    url: pubmed('35006527'),
    finding: 'L’ampiezza EMG superficiale rilevata in una singola seduta non è un predittore convalidato della crescita muscolare nel lungo periodo. Non va usata da sola per proclamare il miglior esercizio.',
    limitation: 'Revisione critica metodologica, non un trial che confronta programmi di allenamento.'
  },
];

export type ExerciseEvidence = {
  kind: EvidenceKind;
  label: string;
  rationale: string;
  sourceIds: string[];
};

type GroupGuide = {
  preferredExerciseIds: string[];
  dayPrinciple: string;
  rationale: string;
  sourceIds: string[];
};

export const GROUP_HYPERTROPHY_GUIDE: Record<ExerciseGroup, GroupGuide> = {
  Petto: {
    preferredExerciseIds: ['machine-chest-press', 'db-bench', 'db-fly', 'bench-press', 'incline-machine-press', 'incline-bench', 'db-incline', 'pec-deck', 'low-to-high-cable-fly', 'high-to-low-cable-fly', 'cable-crossover', 'push-up'],
    dayPrinciple: 'una spinta caricabile e, quando il volume lo consente, un’adduzione del braccio con profilo diverso',
    rationale: 'Panca con manubri e croci con manubri hanno prodotto crescita pettorale simile nel confronto diretto disponibile. La panca con bilanciere ha mostrato di poter stimolare il pettorale, ma non è dimostrata superiore a chest press o cavi. La scelta pratica dipende da comfort, stabilità e progressione.',
    sourceIds: ['chest-2026', 'pec-2024', 'variation-2022']
  },
  Schiena: {
    preferredExerciseIds: ['lat-pulldown-neutral', 'machine-high-row', 'chest-supported-row', 'chest-supported-dumbbell-row', 'seated-cable-row', 'lat-pulldown-close', 'lat-pulldown-wide', 'machine-pullover', 'single-arm-pulldown', 'kneeling-single-arm-pulldown', 'barbell-row', 'one-arm-row', 'tbar-row', 'pull-up', 'chin-up'],
    dayPrinciple: 'abbinare una trazione verticale e una orizzontale nella settimana, gestendo il carico sulla zona lombare e la stabilità del tronco',
    rationale: 'La combinazione di tirate verticali e orizzontali è un criterio anatomico e programmatorio per distribuire il lavoro tra gran dorsale, romboidi e trapezio. Non ci sono prove comparative longitudinali robuste che rendano una lat machine o un rematore universalmente superiore.',
    sourceIds: ['acsm-2026', 'network-2023', 'variation-2022']
  },
  Spalle: {
    preferredExerciseIds: ['cable-lateral-raise', 'db-lateral-raise', 'lean-away-cable-lateral-raise', 'machine-lateral-raise', 'rear-delt-fly', 'cable-rear-delt-fly', 'reverse-pec-deck', 'face-pull', 'machine-shoulder-press', 'db-shoulder-press', 'barbell-ohp'],
    dayPrinciple: 'non affidarsi solo alle spinte: integrare abduzione per il deltoide laterale e un lavoro specifico per il posteriore quando necessario',
    rationale: 'Un trial ha trovato aumenti simili del deltoide laterale con alzate al cavo e con manubri: non esiste un vincitore tra queste due opzioni. Il lavoro per il deltoide posteriore e le spinte viene inserito per coprire funzioni diverse, non perché una macchina specifica abbia dimostrato superiorità.',
    sourceIds: ['lateral-raise-2025', 'acsm-2026', 'variation-2022']
  },
  Bicipiti: {
    preferredExerciseIds: ['incline-db-curl', 'preacher-curl', 'bayesian-curl', 'cable-curl', 'db-curl', 'hammer-curl', 'ez-curl', 'spider-curl'],
    dayPrinciple: 'scegliere una flessione del gomito progressiva e, quando il volume lo permette, alternare posizioni del braccio che producono stimoli regionali diversi',
    rationale: 'Il confronto tra curl inclinato e preacher ha rilevato differenze regionali, non un esercizio vincitore per tutto il bicipite. L’ordine privilegia varianti studiate direttamente, ma presa, tolleranza del gomito e possibilità di progressione restano determinanti.',
    sourceIds: ['biceps-2025', 'variation-2022']
  },
  Tricipiti: {
    preferredExerciseIds: ['overhead-rope-extension', 'single-arm-overhead-cable-extension', 'db-overhead-extension', 'cross-body-cable-triceps-extension', 'rope-pushdown', 'machine-triceps', 'bar-pushdown', 'skullcrusher'],
    dayPrinciple: 'includere un’estensione overhead quando tollerata, quindi completare con una variante stabile se serve altro volume',
    rationale: 'Un trial ha osservato maggiore ipertrofia del tricipite con estensioni overhead rispetto alla posizione neutra, soprattutto per il capo lungo. Il risultato è specifico al protocollo studiato; scegliere cavo, manubrio o macchina in base alla tolleranza articolare.',
    sourceIds: ['triceps-2023', 'acsm-2026']
  },
  Avambracci: {
    preferredExerciseIds: ['reverse-curl', 'hammer-curl', 'farmer-walk', 'wrist-curl', 'reverse-wrist-curl', 'plate-pinch'],
    dayPrinciple: 'considerare presa e flessione/estensione del polso, evitando volume ridondante quando già elevato con tirate e curl',
    rationale: 'Le prove comparative longitudinali sull’ipertrofia degli avambracci sono limitate. La selezione segue le funzioni di presa e movimento del polso e tiene conto del lavoro indiretto svolto in rematori, trazioni e curl.',
    sourceIds: ['acsm-2026', 'network-2023']
  },
  Quadricipiti: {
    preferredExerciseIds: ['leg-press', 'leg-extension', 'back-squat', 'hack-squat', 'pendulum-squat', 'smith-squat-heels-elevated', 'single-leg-extension', 'bulgarian-split-squat', 'front-squat', 'goblet-squat'],
    dayPrinciple: 'combinare, in base al volume e alla tolleranza, un esercizio multiarticolare con una variante di estensione del ginocchio',
    rationale: 'Confronti diretti mostrano che leg press e leg extension possono produrre crescita simile dei vasti, mentre l’estensione del ginocchio può stimolare maggiormente il retto femorale. Squat e leg extension possono produrre adattamenti regionali differenti: la combinazione è ragionevole, ma non obbligatoria.',
    sourceIds: ['quads-2026', 'leg-press-2026', 'acsm-2026']
  },
  Femorali: {
    preferredExerciseIds: ['seated-leg-curl', 'romanian-deadlift', 'single-leg-seated-leg-curl', 'lying-leg-curl', 'standing-leg-curl', 'single-leg-rdl', 'cable-pull-through', 'nordic-curl'],
    dayPrinciple: 'coprire sia la flessione del ginocchio sia, se utile e ben tollerata, l’estensione d’anca',
    rationale: 'Il leg curl seduto ha prodotto maggiore crescita dei femorali rispetto alla variante prona nello studio di Maeo et al. Un hip hinge come lo stacco rumeno copre un’altra funzione dei femorali, ma non va aggiunto se il carico lombare o il recupero ne risentono.',
    sourceIds: ['hamstrings-2021', 'muscle-length-2025', 'acsm-2026']
  },
  Glutei: {
    preferredExerciseIds: ['barbell-hip-thrust', 'smith-hip-thrust', 'glute-drive-machine', 'glute-bridge', '45-degree-back-extension', 'cable-kickback', 'glute-kickback-machine', 'hip-abduction-machine', 'step-up-glute'],
    dayPrinciple: 'alternare un’estensione d’anca caricabile con un movimento multiarticolare o un’abduzione quando serve coprire anche il gluteo medio',
    rationale: 'Hip thrust e squat hanno prodotto crescita del gluteo simile nello studio comparativo; una revisione sistematica supporta più famiglie di esercizi, tra cui hip thrust, squat, leg press ed estensioni d’anca. Non esiste un unico esercizio migliore per tutti.',
    sourceIds: ['glutes-2023', 'glutes-correction-2026', 'glutes-review-2025', 'leg-press-2026']
  },
  Polpacci: {
    preferredExerciseIds: ['standing-calf-raise', 'standing-calf-raise-smith', 'seated-calf-raise', 'leg-press-calf', 'single-leg-calf', 'single-leg-calf-raise-step', 'donkey-calf-raise'],
    dayPrinciple: 'usare la variante in piedi per enfatizzare il gastrocnemio e considerare anche il lavoro seduto per il soleo',
    rationale: 'Il confronto diretto ha favorito il calf raise in piedi per il gastrocnemio e il volume complessivo del tricipite surale; il soleo è cresciuto in entrambe le condizioni. Le varianti non sono perfettamente intercambiabili.',
    sourceIds: ['calves-2023', 'acsm-2026']
  },
  Addominali: {
    preferredExerciseIds: ['cable-crunch', 'kneeling-rope-crunch', 'machine-ab-crunch', 'weighted-decline-crunch', 'crunch', 'ab-wheel', 'reverse-crunch', 'hanging-knee-raise', 'pallof-press', 'plank'],
    dayPrinciple: 'scegliere almeno una variante progressivamente caricabile di flessione del tronco e usare la stabilizzazione come complemento, non come sostituto automatico del lavoro ipertrofico',
    rationale: 'Il catalogo privilegia esercizi che consentono di regolare carico e ripetizioni, affiancati da esercizi di stabilità quando utili. Mancano confronti longitudinali sufficienti per proclamare un esercizio addominale migliore in assoluto.',
    sourceIds: ['acsm-2026', 'network-2023', 'emg-2022']
  },
};

const DIRECT_EXERCISE_EVIDENCE: Record<string, ExerciseEvidence> = {
  'bench-press': { kind: 'exercise-study', label: 'Studio longitudinale con misure dirette sul muscolo', rationale: 'La panca con bilanciere è stata usata in un intervento di dieci settimane che ha misurato l’aumento del grande pettorale. Questo documenta che può stimolarlo; non dimostra che sia superiore a chest press, manubri o cavi.', sourceIds: ['pec-2024'] },
  'db-bench': { kind: 'direct-comparison', label: 'Confronto diretto con misure di ipertrofia', rationale: 'Nel confronto diretto di dieci settimane, la panca con manubri ha prodotto aumenti del pettorale simili alle croci con manubri. È una scelta supportata da un confronto longitudinale, non un vincitore universale.', sourceIds: ['chest-2026'] },
  'db-fly': { kind: 'direct-comparison', label: 'Confronto diretto con misure di ipertrofia', rationale: 'Nel confronto diretto con la panca con manubri, le croci con manubri hanno prodotto aumenti simili dello spessore del pettorale nelle sedi misurate. Sono una valida alternativa in base a comfort e preferenza.', sourceIds: ['chest-2026'] },
  'incline-db-curl': { kind: 'direct-comparison', label: 'Confronto diretto con misure di ipertrofia', rationale: 'Il trial sul curl inclinato rispetto al preacher ha osservato differenze regionali, con maggiore crescita prossimale nel gruppo incline. Il risultato non dimostra una superiorità globale del curl inclinato su tutto il bicipite.', sourceIds: ['biceps-2025'] },
  'preacher-curl': { kind: 'direct-comparison', label: 'Confronto diretto con misure di ipertrofia', rationale: 'Il preacher curl ha prodotto un adattamento regionale diverso dal curl inclinato, con maggiore crescita distale in alcune misure. La scelta può essere complementare, non è un vincitore assoluto.', sourceIds: ['biceps-2025'] },
  'overhead-rope-extension': { kind: 'direct-comparison', label: 'Confronto diretto con misure di ipertrofia', rationale: 'Le estensioni al cavo sopra la testa hanno prodotto maggiore crescita del tricipite rispetto alla posizione neutra nel trial di dodici settimane, in particolare per il capo lungo. Lo studio è specifico a questo protocollo.', sourceIds: ['triceps-2023'] },
  'db-overhead-extension': { kind: 'related-variant', label: 'Variante affine a un esercizio studiato in posizione overhead', rationale: 'La posizione sopra la testa è coerente con il trial che ha confrontato estensioni overhead e neutre al cavo; il manubrio non è stato testato direttamente, quindi non va attribuito lo stesso effetto quantitativo.', sourceIds: ['triceps-2023'] },
  'single-arm-overhead-cable-extension': { kind: 'related-variant', label: 'Variante affine a un esercizio studiato in posizione overhead', rationale: 'Mantiene il principio della posizione sopra la testa valutata nel trial sul tricipite, ma la variante unilaterale non è stata testata separatamente. Selezionata per la possibilità di adattare traiettoria e comfort.', sourceIds: ['triceps-2023'] },
  'leg-extension': { kind: 'direct-comparison', label: 'Confronto diretto con misure di ipertrofia', rationale: 'Nel confronto con lo squat Smith, la leg extension ha favorito la crescita del retto femorale; nello studio del 2026, rispetto alla pressa, ha prodotto un aumento maggiore del retto femorale mentre i vasti sono cresciuti in modo simile.', sourceIds: ['quads-2026', 'leg-press-2026'] },
  'back-squat': { kind: 'direct-comparison', label: 'Confronto diretto con misure di ipertrofia', rationale: 'Lo squat è stato confrontato direttamente con hip thrust e leg extension. Ha prodotto crescita glutea simile all’hip thrust e adattamenti regionali del quadricipite differenti dalla leg extension; non è il migliore per ogni distretto.', sourceIds: ['glutes-2023', 'glutes-correction-2026', 'quads-2026'] },
  'leg-press': { kind: 'direct-comparison', label: 'Confronto diretto con misure di ipertrofia', rationale: 'Nel confronto con la leg extension, la pressa ha prodotto crescita dei vasti simile e ha coinvolto anche gluteo massimo e grande adduttore; la leg extension ha stimolato maggiormente il retto femorale.', sourceIds: ['leg-press-2026'] },
  'barbell-hip-thrust': { kind: 'direct-comparison', label: 'Confronto diretto e revisione sistematica', rationale: 'L’hip thrust è una scelta efficace per il grande gluteo. In un confronto con lo squat la crescita glutea è risultata simile; una revisione sistematica include l’hip thrust tra gli esercizi efficaci, senza decretare una superiorità universale.', sourceIds: ['glutes-2023', 'glutes-correction-2026', 'glutes-review-2025'] },
  'smith-hip-thrust': { kind: 'related-variant', label: 'Variante affine a un esercizio studiato', rationale: 'La Smith mantiene il pattern di hip thrust valutato negli studi sul grande gluteo, ma questa specifica variante non è stata confrontata direttamente. È una scelta pratica se permette assetto stabile, ROM tollerato e progressione del carico.', sourceIds: ['glutes-2023', 'glutes-review-2025'] },
  'glute-drive-machine': { kind: 'related-variant', label: 'Variante affine a un esercizio studiato', rationale: 'La macchina glute drive riproduce il pattern di estensione d’anca dell’hip thrust, ma questa specifica attrezzatura non è stata confrontata direttamente negli studi citati. La scelta dipende da comfort, stabilità e possibilità di progredire.', sourceIds: ['glutes-2023', 'glutes-review-2025'] },
  'seated-leg-curl': { kind: 'direct-comparison', label: 'Confronto diretto con misure di ipertrofia', rationale: 'Il leg curl seduto ha prodotto maggiore crescita del volume complessivo dei femorali rispetto al leg curl prono nel trial di dodici settimane, soprattutto per i muscoli biarticolari.', sourceIds: ['hamstrings-2021'] },
  'lying-leg-curl': { kind: 'direct-comparison', label: 'Confronto diretto con misure di ipertrofia', rationale: 'Il leg curl prono è stato confrontato direttamente con quello seduto: entrambe le condizioni hanno aumentato i femorali, ma nel protocollo studiato la variante seduta ha prodotto una crescita maggiore del volume complessivo (+14% contro +9%). Il prono resta una variante efficace quando è più comodo o disponibile.', sourceIds: ['hamstrings-2021'] },
  'standing-calf-raise': { kind: 'direct-comparison', label: 'Confronto diretto con misure di ipertrofia', rationale: 'Nel confronto con il calf raise seduto, la variante in piedi ha favorito maggiormente gastrocnemio e volume complessivo del tricipite surale. Il soleo è cresciuto in entrambe le condizioni.', sourceIds: ['calves-2023'] },
  'seated-calf-raise': { kind: 'direct-comparison', label: 'Confronto diretto con misure di ipertrofia', rationale: 'La variante seduta ha comunque prodotto crescita del tricipite surale e del soleo. Nel confronto diretto, il gastrocnemio è cresciuto meno rispetto alla variante in piedi; non è quindi inutile, ma stimola in modo diverso.', sourceIds: ['calves-2023'] },
  'cable-lateral-raise': { kind: 'direct-comparison', label: 'Confronto diretto con misure di ipertrofia', rationale: 'Nel trial su persone allenate, alzate laterali al cavo e con manubri hanno prodotto aumenti simili dello spessore del deltoide laterale. Il cavo non si è dimostrato superiore: può essere scelto per preferenza e profilo di resistenza.', sourceIds: ['lateral-raise-2025'] },
  'db-lateral-raise': { kind: 'direct-comparison', label: 'Confronto diretto con misure di ipertrofia', rationale: 'Nel trial su persone allenate, alzate laterali con manubri e al cavo hanno prodotto aumenti simili del deltoide laterale. La variante con manubri resta una scelta valida; non è inferiore per definizione al cavo.', sourceIds: ['lateral-raise-2025'] },
};

export function getExerciseEvidence(exerciseId: string, group: ExerciseGroup): ExerciseEvidence {
  const direct = DIRECT_EXERCISE_EVIDENCE[exerciseId];
  if (direct) return direct;
  const guide = GROUP_HYPERTROPHY_GUIDE[group];
  return {
    kind: 'group-guidance',
    label: 'Criterio anatomico e programmatorio; confronto diretto non disponibile',
    rationale: `${guide.rationale} Per questo esercizio specifico non è disponibile un confronto longitudinale robusto che ne dimostri la superiorità.`,
    sourceIds: guide.sourceIds,
  };
}

export function getEvidenceSources(ids: string[]): HypertrophySource[] {
  return ids
    .map((id) => HYPERTROPHY_SOURCES.find((source) => source.id === id))
    .filter((source): source is HypertrophySource => Boolean(source));
}
