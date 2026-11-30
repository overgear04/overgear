import { useMemo, useState } from 'react';
import {
  EXERCISE_CATALOG,
  EXERCISE_GROUPS,
  type ExerciseCatalogEntry,
  type ExerciseGroup,
} from '../data/exercises';
import {
  HYPERTROPHY_SOURCES,
  getEvidenceSources,
  GROUP_HYPERTROPHY_GUIDE,
  getExerciseEvidence,
  type EvidenceKind,
} from '../data/hypertrophyEvidence';

type WorkoutGoal = 'ipertrofia' | 'dimagrimento' | 'mantenimento' | 'ricomposizione';
type ExperienceLevel = 'principiante' | 'intermedio' | 'avanzato';
type PlanFocus = ExerciseGroup | 'Equilibrato';
type RepUnit = 'rip' | 'sec';

export type WorkoutPlanExercise = {
  id: string;
  catalogId: string;
  name: string;
  muscle: ExerciseGroup;
  equipment: string;
  sets: number;
  repsMin: number;
  repsMax: number;
  repUnit: RepUnit;
  restSeconds: number;
  why?: string;
  evidenceKind?: EvidenceKind;
};

export type WorkoutPlanSession = {
  id: string;
  name: string;
  explanation?: string;
  exercises: WorkoutPlanExercise[];
};

export type WorkoutPlan = {
  version: 1;
  frequency: 2 | 3 | 4;
  goal: WorkoutGoal;
  focus: PlanFocus;
  experience: ExperienceLevel;
  excludedExerciseIds: string[];
  unavailableEquipment: string[];
  exclusionNotes: string;
  createdAt: string;
  sessions: WorkoutPlanSession[];
  warnings: string[];
};

export type PersonalExercise = { name: string; muscle: ExerciseGroup; catalogId?: string };

type HistorySet = { weight: number | null; reps: number | null };
type ExerciseHistoryWorkout = { id: string; date: string; exercises: Array<{ name: string; muscle: string; catalogId?: string; sets: HistorySet[] }> };

type Props = {
  goal: WorkoutGoal | '';
  initialPlan: WorkoutPlan | null;
  personalExercises: PersonalExercise[];
  workouts: ExerciseHistoryWorkout[];
  onRememberExercise: (exercise: PersonalExercise) => Promise<void>;
  onSave: (plan: WorkoutPlan) => Promise<void>;
  onCancel: () => void;
  onGoToPersona: () => void;
  saving?: boolean;
  saveError?: string;
};

const GOAL_LABELS: Record<WorkoutGoal, string> = {
  ipertrofia: 'Ipertrofia',
  dimagrimento: 'Dimagrimento',
  mantenimento: 'Mantenimento',
  ricomposizione: 'Ricomposizione corporea',
};

const EQUIPMENT_OPTIONS = [
  { id: 'Bilanciere', label: 'Bilanciere', matches: ['bilanciere'] },
  { id: 'Manubri', label: 'Manubri', matches: ['manubri', 'manubrio'] },
  { id: 'Macchina', label: 'Macchine', matches: ['macchina', 'hack squat', 'pec deck', 'leg press', 'glute-ham'] },
  { id: 'Cavi', label: 'Cavi e carrucole', matches: ['cavi', 'cavo', 'polea'] },
  { id: 'Panca', label: 'Panche', matches: ['panca', 'banco'] },
  { id: 'Sbarra', label: 'Sbarra', matches: ['sbarra'] },
  { id: 'Parallele', label: 'Parallele', matches: ['parallele'] },
  { id: 'Kettlebell', label: 'Kettlebell', matches: ['kettlebell'] },
  { id: 'Elastici', label: 'Elastici', matches: ['elastico', 'elastici'] },
  { id: 'Box', label: 'Box e rialzi', matches: ['box'] },
  { id: 'Smith', label: 'Smith machine', matches: ['smith'] },
  { id: 'Ruota addominale', label: 'Ruota addominale', matches: ['ruota addominale'] },
];

const SMALL_GROUPS: ExerciseGroup[] = [
  'Bicipiti', 'Tricipiti', 'Avambracci', 'Polpacci', 'Addominali',
];

function makeId(prefix = 'plan') {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

function isWorkoutGoal(value: unknown): value is WorkoutGoal {
  return value === 'ipertrofia' || value === 'dimagrimento' || value === 'mantenimento' || value === 'ricomposizione';
}

function isExerciseGroup(value: unknown): value is ExerciseGroup {
  return typeof value === 'string' && EXERCISE_GROUPS.includes(value as ExerciseGroup);
}

function buildSessionExplanation(
  sessionName: string,
  exercises: WorkoutPlanExercise[],
  focus: PlanFocus,
  isPrioritySession: boolean,
): string {
  const groups = [...new Set(exercises.map((exercise) => exercise.muscle))];
  const structure = groups
    .slice(0, 4)
    .map((group) => GROUP_HYPERTROPHY_GUIDE[group].dayPrinciple)
    .join('; ');
  const focusText = isPrioritySession && focus !== 'Equilibrato'
    ? `La seduta assegna un accento aggiuntivo a ${focus}, mantenendo il lavoro degli altri gruppi.`
    : 'La seduta distribuisce il lavoro tra i gruppi muscolari previsti.';
  const exerciseReasons = exercises.map((exercise, index) =>
    `${index + 1}. ${exercise.name}: ${exercise.why ?? getExerciseEvidence(exercise.catalogId, exercise.muscle).rationale}`,
  );
  return `${sessionName}. ${focusText} La logica della giornata combina ${structure || 'il lavoro dei gruppi selezionati'}.

Perché sono stati scelti questi esercizi:
${exerciseReasons.join('\n')}`;
}

export function normalizeWorkoutPlan(value: unknown): WorkoutPlan | null {
  if (!value || typeof value !== 'object') return null;
  const data = value as Partial<WorkoutPlan>;
  if (![2, 3, 4].includes(Number(data.frequency)) || !isWorkoutGoal(data.goal)) return null;
  if (!Array.isArray(data.sessions) || data.sessions.length !== Number(data.frequency)) return null;

  const focus = data.focus === 'Equilibrato' || isExerciseGroup(data.focus) ? data.focus : 'Equilibrato';
  const experience = data.experience === 'principiante' || data.experience === 'avanzato' ? data.experience : 'intermedio';

  const sessions: WorkoutPlanSession[] = data.sessions.map((session, sessionIndex) => {
    const source = session as Partial<WorkoutPlanSession>;
    const exercises = Array.isArray(source.exercises) ? source.exercises : [];
    const normalizedExercises: WorkoutPlanExercise[] = exercises.flatMap((item, exerciseIndex) => {
      const exercise = item as Partial<WorkoutPlanExercise>;
      if (typeof exercise.name !== 'string' || !isExerciseGroup(exercise.muscle)) return [];
      const catalogId = typeof exercise.catalogId === 'string' ? exercise.catalogId : '';
      const evidence = getExerciseEvidence(catalogId, exercise.muscle);
      return [{
        id: typeof exercise.id === 'string' ? exercise.id : makeId(`exercise-${exerciseIndex}`),
        catalogId,
        name: exercise.name,
        muscle: exercise.muscle,
        equipment: typeof exercise.equipment === 'string' ? exercise.equipment : '',
        sets: Math.min(6, Math.max(1, Number(exercise.sets) || 3)),
        repsMin: Math.min(30, Math.max(1, Number(exercise.repsMin) || 8)),
        repsMax: Math.min(40, Math.max(1, Number(exercise.repsMax) || 12)),
        repUnit: exercise.repUnit === 'sec' ? 'sec' as const : 'rip' as const,
        restSeconds: Math.min(300, Math.max(30, Number(exercise.restSeconds) || 90)),
        why: typeof exercise.why === 'string' ? exercise.why.slice(0, 1400) : evidence.rationale,
        ...(catalogId ? { evidenceKind: evidence.kind } : {}),
      }];
    });
    const name = typeof source.name === 'string' ? source.name : `Giorno ${sessionIndex + 1}`;
    return {
      id: typeof source.id === 'string' ? source.id : makeId(`session-${sessionIndex}`),
      name,
      explanation: buildSessionExplanation(
        name,
        normalizedExercises,
        focus,
        focus !== 'Equilibrato' && normalizedExercises.some((exercise) => exercise.muscle === focus),
      ),
      exercises: normalizedExercises,
    };
  });

  return {
    version: 1,
    frequency: Number(data.frequency) as 2 | 3 | 4,
    goal: data.goal,
    focus,
    experience,
    excludedExerciseIds: Array.isArray(data.excludedExerciseIds) ? data.excludedExerciseIds.filter((item): item is string => typeof item === 'string') : [],
    unavailableEquipment: Array.isArray(data.unavailableEquipment) ? data.unavailableEquipment.filter((item): item is string => typeof item === 'string') : [],
    exclusionNotes: typeof data.exclusionNotes === 'string' ? data.exclusionNotes.slice(0, 500) : '',
    createdAt: typeof data.createdAt === 'string' ? data.createdAt : new Date().toISOString(),
    sessions,
    warnings: Array.isArray(data.warnings) ? data.warnings.filter((item): item is string => typeof item === 'string') : [],
  };
}

function sessionTemplates(frequency: 2 | 3 | 4): Array<{ name: string; groups: ExerciseGroup[] }> {
  if (frequency === 2) {
    return [
      { name: 'Giorno A · Full body', groups: ['Petto', 'Schiena', 'Quadricipiti', 'Femorali', 'Spalle', 'Bicipiti', 'Addominali'] },
      { name: 'Giorno B · Full body', groups: ['Glutei', 'Petto', 'Schiena', 'Quadricipiti', 'Femorali', 'Tricipiti', 'Polpacci'] },
    ];
  }
  if (frequency === 3) {
    return [
      { name: 'Giorno A · Full body', groups: ['Petto', 'Schiena', 'Quadricipiti', 'Femorali', 'Spalle', 'Bicipiti', 'Tricipiti'] },
      { name: 'Giorno B · Full body', groups: ['Glutei', 'Petto', 'Schiena', 'Femorali', 'Polpacci', 'Addominali'] },
      { name: 'Giorno C · Full body', groups: ['Quadricipiti', 'Schiena', 'Petto', 'Spalle', 'Bicipiti', 'Tricipiti', 'Addominali'] },
    ];
  }
  return [
    { name: 'Giorno A · Upper', groups: ['Petto', 'Schiena', 'Spalle', 'Bicipiti', 'Tricipiti', 'Addominali'] },
    { name: 'Giorno B · Lower', groups: ['Quadricipiti', 'Femorali', 'Glutei', 'Polpacci', 'Addominali'] },
    { name: 'Giorno C · Upper', groups: ['Petto', 'Schiena', 'Spalle', 'Bicipiti', 'Tricipiti'] },
    { name: 'Giorno D · Lower', groups: ['Quadricipiti', 'Femorali', 'Glutei', 'Polpacci'] },
  ];
}

function getRepPrescription(entry: ExerciseCatalogEntry) {
  if (entry.guide === 'stability' || entry.guide === 'carry') {
    return { repsMin: 30, repsMax: 45, repUnit: 'sec' as const, restSeconds: 60 };
  }
  if (['push', 'pull', 'row', 'squat', 'hinge'].includes(entry.guide)) {
    return { repsMin: 6, repsMax: 10, repUnit: 'rip' as const, restSeconds: 120 };
  }
  if (entry.guide === 'core') {
    return { repsMin: 10, repsMax: 20, repUnit: 'rip' as const, restSeconds: 60 };
  }
  return { repsMin: 10, repsMax: 15, repUnit: 'rip' as const, restSeconds: 75 };
}

function matchesUnavailableEquipment(entry: ExerciseCatalogEntry, unavailable: string[]) {
  const equipment = entry.equipment.toLocaleLowerCase('it');
  return EQUIPMENT_OPTIONS.some((option) =>
    unavailable.includes(option.id) && option.matches.some((term) => equipment.includes(term)),
  );
}

function generatePlan(
  frequency: 2 | 3 | 4,
  goal: WorkoutGoal,
  focus: PlanFocus,
  experience: ExperienceLevel,
  excludedExerciseIds: string[],
  unavailableEquipment: string[],
  exclusionNotes: string,
): WorkoutPlan {
  const templates = sessionTemplates(frequency);
  const excluded = new Set(excludedExerciseIds);
  const used = new Set<string>();
  const warnings = new Set<string>();
  const lowerFocusGroups: ExerciseGroup[] = ['Quadricipiti', 'Femorali', 'Glutei', 'Polpacci'];
  const priorityIndexes = frequency === 2
    ? [0, 1]
    : frequency === 3
      ? (focus !== 'Equilibrato' && lowerFocusGroups.includes(focus) ? [1, 2] : [0, 2])
      : (focus !== 'Equilibrato' && lowerFocusGroups.includes(focus) ? [1, 3] : [0, 2]);

  const sessions: WorkoutPlanSession[] = templates.map((template, sessionIndex) => {
    const groups = [...template.groups];
    const isPrioritySession = focus !== 'Equilibrato' && priorityIndexes.includes(sessionIndex);
    if (isPrioritySession && !groups.includes(focus as ExerciseGroup)) groups.splice(Math.min(2, groups.length), 0, focus as ExerciseGroup);

    const exercises: WorkoutPlanExercise[] = [];
    groups.forEach((group) => {
      const available = EXERCISE_CATALOG.filter((entry) =>
        entry.group === group &&
        !excluded.has(entry.id) &&
        !matchesUnavailableEquipment(entry, unavailableEquipment),
      );
      if (available.length === 0) {
        warnings.add(group);
        return;
      }
      // La priorità deriva dalla selezione editoriale specifica del gruppo muscolare.
      // Il tipo di evidenza viene mostrato per trasparenza, non trasformato in un voto.
      const preferredOrder = GROUP_HYPERTROPHY_GUIDE[group].preferredExerciseIds;
      const preferenceScore = (entry: ExerciseCatalogEntry) => {
        const position = preferredOrder.indexOf(entry.id);
        return position < 0 ? 999 : position;
      };
      const ordered = [...available].sort((a, b) =>
        preferenceScore(a) - preferenceScore(b) ||
        a.name.localeCompare(b.name, 'it'),
      );
      const unused = ordered.filter((entry) => !used.has(entry.id));
      const pool = unused.length > 0 ? unused : ordered;
      const chosen = pool[0];
      used.add(chosen.id);

      const smallGroup = SMALL_GROUPS.includes(group);
      const baseSets = goal === 'mantenimento'
        ? 2
        : experience === 'principiante' ? 2 : smallGroup ? 2 : 3;
      const priorityBonus = isPrioritySession && focus === group ? 1 : 0;
      const prescription = getRepPrescription(chosen);
      const evidence = getExerciseEvidence(chosen.id, group);
      exercises.push({
        id: makeId('exercise'),
        catalogId: chosen.id,
        name: chosen.name,
        muscle: group,
        equipment: chosen.equipment,
        sets: Math.min(4, baseSets + priorityBonus),
        ...prescription,
        why: evidence.rationale,
        evidenceKind: evidence.kind,
      });
    });

    return {
      id: makeId('session'),
      name: template.name,
      explanation: buildSessionExplanation(template.name, exercises, focus, isPrioritySession),
      exercises,
    };
  });

  return {
    version: 1,
    frequency,
    goal,
    focus,
    experience,
    excludedExerciseIds,
    unavailableEquipment,
    exclusionNotes,
    createdAt: new Date().toISOString(),
    sessions,
    warnings: [...warnings],
  };
}

export default function WorkoutPlanBuilder({
  goal,
  initialPlan,
  onSave,
  onCancel,
  onGoToPersona,
  personalExercises,
  workouts,
  onRememberExercise,
  saving = false,
  saveError = '',
}: Props) {
  const [frequency, setFrequency] = useState<2 | 3 | 4>(initialPlan?.frequency ?? 3);
  const [focus, setFocus] = useState<PlanFocus>(initialPlan?.focus ?? 'Equilibrato');
  const [experience, setExperience] = useState<ExperienceLevel>(initialPlan?.experience ?? 'intermedio');
  const [excludedExerciseIds, setExcludedExerciseIds] = useState<string[]>(initialPlan?.excludedExerciseIds ?? []);
  const [unavailableEquipment, setUnavailableEquipment] = useState<string[]>(initialPlan?.unavailableEquipment ?? []);
  const [exclusionNotes, setExclusionNotes] = useState(initialPlan?.exclusionNotes ?? '');
  const [exerciseSearch, setExerciseSearch] = useState('');
  const [customExerciseNames, setCustomExerciseNames] = useState<Record<string, string>>({});
  const [customExerciseGroups, setCustomExerciseGroups] = useState<Record<string, ExerciseGroup>>({});
  const [previewPlan, setPreviewPlan] = useState<WorkoutPlan | null>(initialPlan);
  const [localError, setLocalError] = useState('');

  const matchingExercises = useMemo(() => {
    const query = exerciseSearch.trim().toLocaleLowerCase('it');
    if (!query) return [];
    return EXERCISE_CATALOG
      .filter((entry) => entry.name.toLocaleLowerCase('it').includes(query))
      .slice(0, 12);
  }, [exerciseSearch]);

  const weeklySetsSummary = useMemo(() => {
    if (!previewPlan) return [];
    return EXERCISE_GROUPS
      .map((group) => ({
        group,
        sets: previewPlan.sessions.reduce(
          (total, session) => total + session.exercises
            .filter((exercise) => exercise.muscle === group)
            .reduce((exerciseTotal, exercise) => exerciseTotal + exercise.sets, 0),
          0,
        ),
      }))
      .filter((item) => item.sets > 0);
  }, [previewPlan]);

  function normalizeName(value: string) {
  return value.trim().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ').toLocaleLowerCase('it');
}

function personalIdentity(exercise: { name: string; catalogId?: string }) {
  if (exercise.catalogId) return `catalog:${exercise.catalogId}`;
  const normalized = normalizeName(exercise.name);
  const match = EXERCISE_CATALOG.find((entry) => [entry.name, entry.nameEs, entry.nameFr].some((name) => normalizeName(name) === normalized));
  return match ? `catalog:${match.id}` : `custom:${normalized}`;
}

function estimate1RM(sets: HistorySet[]) {
  const valid = sets.filter((set) => set.weight !== null && set.reps !== null && set.weight > 0 && set.reps > 0 && set.reps <= 15);
  return valid.length ? Math.max(...valid.map((set) => set.weight! * (1 + set.reps! / 30))) : null;
}

function PlanExerciseProgress({ exercise, workouts }: { exercise: WorkoutPlanExercise; workouts: ExerciseHistoryWorkout[] }) {
  const identity = personalIdentity(exercise);
  const points = workouts.map((workout) => {
    const matching = workout.exercises.filter((item) => personalIdentity(item) === identity);
    if (!matching.length) return null;
    const estimate = estimate1RM(matching.flatMap((item) => item.sets));
    return estimate === null ? null : { date: workout.date, value: estimate };
  }).filter((point): point is { date: string; value: number } => point !== null).sort((a, b) => a.date.localeCompare(b.date));
  const enough = points.length >= 2;
  const previous = enough ? points[points.length - 2].value : null;
  const latest = enough ? points[points.length - 1].value : null;
  const variation = previous && latest !== null ? ((latest - previous) / previous) * 100 : null;
  const up = variation !== null && variation > 2;
  const down = variation !== null && variation < -2;
  const accent = up ? '#A4FF4A' : down ? '#ff7777' : '#a9b5b5';
  const advice = points.length === 0
    ? 'Non hai ancora registrazioni per questo esercizio. Registra almeno due sessioni con peso e ripetizioni per iniziare a valutare la progressione.'
    : points.length === 1
      ? 'Hai un solo punto nello storico: mantieni tecnica e range di ripetizioni costanti. Il confronto sarà disponibile dopo la prossima sessione.'
      : up
        ? 'La stima è in aumento. Mantieni la stessa tecnica e aumenta il carico solo dopo aver completato il limite alto delle ripetizioni.'
        : down
          ? 'La stima è diminuita rispetto alla sessione precedente. Prima di aumentare il carico, verifica recupero, tecnica e fatica accumulata.'
          : 'La prestazione è stabile. Cerca una ripetizione in più a parità di carico; aumenta il peso quando raggiungi il limite alto del range.';
  const min = points.length ? Math.min(...points.map((point) => point.value)) : 0;
  const max = points.length ? Math.max(...points.map((point) => point.value)) : 0;
  const range = max - min || 1;
  const coords = points.map((point, index) => ({ ...point, x: 15 + index / Math.max(1, points.length - 1) * 290, y: 77 - (point.value - min) / range * 52 }));
  const polyline = coords.map((point) => `${point.x},${point.y}`).join(' ');
  return <section className="plan-exercise-progress">
    <div className="plan-progress-heading"><span>ANDAMENTO STORICO</span><strong style={{ color: accent }}>{variation === null ? '—' : `${variation > 0 ? '+' : ''}${variation.toFixed(1).replace('.', ',')}%`}</strong></div>
    {enough ? <>
      <svg viewBox="0 0 320 96" role="img" aria-label="Grafico della progressione stimata">
        <line x1="12" y1="86" x2="308" y2="86" stroke="currentColor" opacity=".15" />
        <polyline points={polyline} fill="none" stroke={accent} strokeWidth="2.7" strokeLinecap="round" strokeLinejoin="round" />
        {coords.map((point, index) => <circle key={`${point.date}-${index}`} cx={point.x} cy={point.y} r="3.5" fill={accent} />)}
      </svg>
      <div className="plan-progress-values"><span>Precedente: <strong>{previous!.toFixed(1).replace('.', ',')} kg</strong></span><span>Ultima: <strong>{latest!.toFixed(1).replace('.', ',')} kg</strong></span></div>
    </> : <p className="plan-progress-empty">{points.length === 0 ? 'Nessuna sessione registrata.' : 'Serve un’altra sessione per confrontare i risultati.'}</p>}
    <p className="plan-progress-advice"><strong>Consiglio:</strong> {advice}</p>
    <small>Stima 1RM (Epley) dai set registrati, non un massimale misurato.</small>
  </section>;
}

function toggleValue(values: string[], value: string, update: (next: string[]) => void) {
    update(values.includes(value) ? values.filter((item) => item !== value) : [...values, value]);
  }

  function handleGenerate() {
    if (!goal) {
      setLocalError('Prima di generare la scheda, completa l’obiettivo nella sezione Persona.');
      return;
    }
    const next = generatePlan(frequency, goal, focus, experience, excludedExerciseIds, unavailableEquipment, exclusionNotes.trim());
    if (next.sessions.every((session) => session.exercises.length === 0)) {
      setLocalError('Con le esclusioni selezionate non rimangono esercizi compatibili. Rimuovi qualche esclusione o attrezzatura non disponibile.');
      return;
    }
    setLocalError('');
    setPreviewPlan(next);
  }

  function updatePlanExercise(sessionId: string, exerciseId: string, catalogId: string) {
    if (!previewPlan) return;
    if (catalogId.startsWith('personal:')) {
      const name = decodeURIComponent(catalogId.slice('personal:'.length));
      const saved = personalExercises.find((item) => normalizeName(item.name) === normalizeName(name));
      if (!saved) return;
      setPreviewPlan({
        ...previewPlan,
        sessions: previewPlan.sessions.map((session) => {
          if (session.id !== sessionId) return session;
          const exercises = session.exercises.map((exercise) => {
            if (exercise.id !== exerciseId) return exercise;
            const updated: WorkoutPlanExercise = {
              ...exercise,
              catalogId: saved.catalogId ?? '',
              name: saved.name,
              muscle: saved.muscle,
              equipment: saved.catalogId ? (EXERCISE_CATALOG.find((entry) => entry.id === saved.catalogId)?.equipment ?? 'Personalizzato') : 'Personalizzato',
              why: 'Esercizio della libreria personale. La progressione viene valutata usando il tuo storico registrato.',
            };
            if (saved.catalogId) updated.evidenceKind = getExerciseEvidence(saved.catalogId, saved.muscle).kind;
            else delete updated.evidenceKind;
            return updated;
          });
          return { ...session, exercises, explanation: buildSessionExplanation(session.name, exercises, previewPlan.focus, previewPlan.focus !== 'Equilibrato' && exercises.some((item) => item.muscle === previewPlan.focus)) };
        }),
      });
      return;
    }
    const replacement = EXERCISE_CATALOG.find((entry) => entry.id === catalogId);
    if (!replacement) return;
    const prescription = getRepPrescription(replacement);
    const evidence = getExerciseEvidence(replacement.id, replacement.group);
    setPreviewPlan({
      ...previewPlan,
      sessions: previewPlan.sessions.map((session) => {
        if (session.id !== sessionId) return session;
        const exercises = session.exercises.map((exercise) => exercise.id !== exerciseId ? exercise : {
          ...exercise,
          catalogId: replacement.id,
          name: replacement.name,
          muscle: replacement.group,
          equipment: replacement.equipment,
          repsMin: prescription.repsMin,
          repsMax: prescription.repsMax,
          repUnit: prescription.repUnit,
          restSeconds: prescription.restSeconds,
          why: evidence.rationale,
          evidenceKind: evidence.kind,
        });
        return {
          ...session,
          exercises,
          explanation: buildSessionExplanation(session.name, exercises, previewPlan.focus, previewPlan.focus !== 'Equilibrato' && exercises.some((exercise) => exercise.muscle === previewPlan.focus)),
        };
      }),
    });
  }

  async function addPersonalExerciseToSession(sessionId: string, nameValue: string, muscle: ExerciseGroup) {
    if (!previewPlan) return;
    const name = nameValue.trim();
    if (!name) return;
    const catalogMatch = EXERCISE_CATALOG.find((entry) => [entry.name, entry.nameEs, entry.nameFr].some((candidate) => normalizeName(candidate) === normalizeName(name)));
    const savedMatch = personalExercises.find((item) => normalizeName(item.name) === normalizeName(name));
    const finalName = savedMatch?.name ?? catalogMatch?.name ?? name;
    const finalMuscle = savedMatch?.muscle ?? catalogMatch?.group ?? muscle;
    const catalogId = savedMatch?.catalogId ?? catalogMatch?.id ?? '';
    const identity = personalIdentity({ name: finalName, catalogId });
    const session = previewPlan.sessions.find((item) => item.id === sessionId);
    if (!session || session.exercises.some((item) => personalIdentity(item) === identity)) {
      setLocalError('Questo esercizio è già presente nella sessione.');
      return;
    }
    const exercise: WorkoutPlanExercise = {
      id: makeId('custom-exercise'), catalogId, name: finalName, muscle: finalMuscle,
      equipment: catalogMatch?.equipment ?? 'Personalizzato', sets: 3,
      repsMin: 8, repsMax: 12, repUnit: 'rip', restSeconds: 120,
      why: catalogMatch ? getExerciseEvidence(catalogMatch.id, catalogMatch.group).rationale : 'Esercizio personalizzato aggiunto dalla tua libreria. La progressione sarà valutata con lo storico delle sessioni registrate.',
      ...(catalogMatch ? { evidenceKind: getExerciseEvidence(catalogMatch.id, catalogMatch.group).kind } : {}),
    };
    setPreviewPlan({
      ...previewPlan,
      sessions: previewPlan.sessions.map((item) => {
        if (item.id !== sessionId) return item;
        const exercises = [...item.exercises, exercise];
        return { ...item, exercises, explanation: buildSessionExplanation(item.name, exercises, previewPlan.focus, previewPlan.focus !== 'Equilibrato' && exercises.some((entry) => entry.muscle === previewPlan.focus)) };
      }),
    });
    setCustomExerciseNames((current) => ({ ...current, [sessionId]: '' }));
    if (!savedMatch) {
      try {
        await onRememberExercise({ name: finalName, muscle: finalMuscle, ...(catalogId ? { catalogId } : {}) });
      } catch (error) {
        setLocalError(error instanceof Error ? `Esercizio aggiunto ma non salvato nell'archivio: ${error.message}` : 'Esercizio aggiunto ma non salvato nell’archivio personale.');
      }
    }
  }

  function updateExerciseSets(sessionId: string, exerciseId: string, value: string) {
    if (!previewPlan) return;
    const parsed = Number(value);
    if (!Number.isFinite(parsed)) return;
    setPreviewPlan({
      ...previewPlan,
      sessions: previewPlan.sessions.map((session) => session.id !== sessionId ? session : {
        ...session,
        exercises: session.exercises.map((exercise) => exercise.id !== exerciseId ? exercise : {
          ...exercise,
          sets: Math.min(6, Math.max(1, parsed)),
        }),
      }),
    });
  }

  function removePlanExercise(sessionId: string, exerciseId: string) {
    if (!previewPlan) return;
    setPreviewPlan({
      ...previewPlan,
      sessions: previewPlan.sessions.map((session) => {
        if (session.id !== sessionId) return session;
        const exercises = session.exercises.filter((exercise) => exercise.id !== exerciseId);
        return {
          ...session,
          exercises,
          explanation: buildSessionExplanation(session.name, exercises, previewPlan.focus, previewPlan.focus !== 'Equilibrato' && exercises.some((exercise) => exercise.muscle === previewPlan.focus)),
        };
      }),
    });
  }

  async function handleSave() {
    if (!previewPlan) {
      setLocalError('Genera prima un’anteprima della scheda.');
      return;
    }
    setLocalError('');
    try {
      await onSave(previewPlan);
    } catch (error) {
      setLocalError(error instanceof Error ? error.message : 'Impossibile salvare la scheda.');
    }
  }

  return (
    <section className="workout-form plan-builder">
      <div className="form-section-heading">
        <div>
          <span className="form-index">OVERGEAR / PROGRAM BUILDER</span>
          <h2>Generatore di scheda settimanale</h2>
          <p className="plan-intro">Configura la frequenza e le priorità. L’obiettivo viene recuperato dalla tua Persona.</p>
        </div>
        <button type="button" className="cancel-button" onClick={onCancel} disabled={saving}>CHIUDI</button>
      </div>

      <div className="plan-section">
        <div className="plan-section-title"><span>01</span><div><h3>Frequenza settimanale</h3><p>Quanti giorni puoi dedicare all’allenamento?</p></div></div>
        <div className="plan-frequency-grid">
          {([2, 3, 4] as const).map((days) => (
            <button type="button" key={days} className={`plan-frequency-option${frequency === days ? ' selected' : ''}`} onClick={() => { setFrequency(days); setPreviewPlan(null); }}>
              <strong>{days}G</strong><span>{days} giorni / settimana</span>
            </button>
          ))}
        </div>
      </div>

      <div className="plan-section">
        <div className="plan-section-title"><span>02</span><div><h3>Obiettivo personale</h3><p>Sincronizzato dalla sezione Persona.</p></div></div>
        {goal ? <div className="plan-readonly-value">{GOAL_LABELS[goal]}</div> : (
          <div className="plan-missing-goal"><span>Obiettivo non impostato.</span><button type="button" className="text-button" onClick={onGoToPersona}>Completa la Persona ↗</button></div>
        )}
      </div>

      <div className="plan-section">
        <div className="plan-section-title"><span>03</span><div><h3>Gruppo muscolare prioritario</h3><p>Il programma distribuirà più lavoro su questo gruppo, senza trascurare gli altri.</p></div></div>
        <label className="field plan-select-field"><span>FOCUS PRINCIPALE</span><select value={focus} onChange={(event) => { setFocus(event.target.value as PlanFocus); setPreviewPlan(null); }}>
          <option value="Equilibrato">Nessuna priorità · Distribuzione equilibrata</option>
          {EXERCISE_GROUPS.map((group) => <option key={group} value={group}>{group}</option>)}
        </select></label>
      </div>

      <div className="plan-section">
        <div className="plan-section-title"><span>04</span><div><h3>Esperienza di allenamento</h3><p>Serve a calibrare il volume iniziale, non a giudicare il livello.</p></div></div>
        <div className="plan-experience-options">
          {([
            ['principiante', 'Principiante', 'Sto iniziando o riprendo dopo una lunga pausa.'],
            ['intermedio', 'Intermedio', 'Mi alleno con regolarità e conosco gli esercizi.'],
            ['avanzato', 'Avanzato', 'Ho esperienza e gestisco bene volume e tecnica.'],
          ] as const).map(([value, label, description]) => (
            <button type="button" key={value} className={`plan-experience-option${experience === value ? ' selected' : ''}`} onClick={() => { setExperience(value); setPreviewPlan(null); }}>
              <strong>{label}</strong><span>{description}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="plan-section">
        <div className="plan-section-title"><span>05</span><div><h3>Attrezzatura non disponibile</h3><p>Seleziona ciò che non hai in palestra: il generatore cercherà esercizi compatibili.</p></div></div>
        <div className="plan-check-grid">
          {EQUIPMENT_OPTIONS.map((item) => (
            <label key={item.id} className="plan-check-option"><input type="checkbox" checked={unavailableEquipment.includes(item.id)} onChange={() => { toggleValue(unavailableEquipment, item.id, setUnavailableEquipment); setPreviewPlan(null); }} /><span>{item.label}</span></label>
          ))}
        </div>
      </div>

      <div className="plan-section">
        <div className="plan-section-title"><span>06</span><div><h3>Esercizi da evitare</h3><p>Per scomodità o preferenza personale, escludi gli esercizi specifici.</p></div></div>
        <label className="field"><span>CERCA NEL CATALOGO</span><input value={exerciseSearch} onChange={(event) => setExerciseSearch(event.target.value)} placeholder="Es. squat, panca, stacco rumeno..." /></label>
        {matchingExercises.length > 0 && <div className="plan-exclusion-results">{matchingExercises.map((entry) => (
          <label key={entry.id} className="plan-check-option"><input type="checkbox" checked={excludedExerciseIds.includes(entry.id)} onChange={() => { toggleValue(excludedExerciseIds, entry.id, setExcludedExerciseIds); setPreviewPlan(null); }} /><span>{entry.name} <small>{entry.group}</small></span></label>
        ))}</div>}
        <label className="field plan-notes-field"><span>ALTRE NOTE (FACOLTATIVE)</span><textarea rows={2} maxLength={500} value={exclusionNotes} onChange={(event) => { setExclusionNotes(event.target.value); setPreviewPlan(null); }} placeholder="Es. preferisco evitare movimenti sopra la testa o esercizi che richiedono la panca Scott..." /></label>
        <p className="plan-help-text">Le note vengono conservate nella scheda. Per escludere automaticamente un esercizio, selezionalo nel catalogo qui sopra.</p>
      </div>

      <div className="plan-science-note">
        <div className="plan-science-note-heading">
          <span className="form-index">CRITERI SCIENTIFICI</span>
          <strong>Non esiste una classifica universale degli esercizi.</strong>
        </div>
        <p>Il generatore usa una selezione curata per gruppo muscolare e tiene conto degli studi longitudinali con misure di crescita muscolare, quando esistono confronti pertinenti. Per le varianti non testate esattamente, lo dichiara e usa un razionale anatomico e programmatorio: non attribuisce loro automaticamente i risultati di un altro esercizio.</p>
        <p>Le etichette descrivono il tipo di collegamento tra studio ed esercizio: confronto diretto, studio sull’esercizio o variante affine, oppure criterio anatomico senza confronto specifico. Non sono voti assoluti e non costituiscono una classifica universale. Le prove dipendono da popolazione e protocollo; l’EMG acuto da solo non viene usato per classificare gli esercizi.</p>
        <a href="https://pubmed.ncbi.nlm.nih.gov/41843416/" target="_blank" rel="noreferrer">ACSM 2026 · overview di 137 revisioni sistematiche ↗</a>
        <a href="https://pubmed.ncbi.nlm.nih.gov/37414459/" target="_blank" rel="noreferrer">Network meta-analysis su volume, carico e frequenza ↗</a>
      </div>

      <div className="plan-generate-row">
        <span>{excludedExerciseIds.length} esercizi esclusi · {unavailableEquipment.length} attrezzature non disponibili</span>
        <button type="button" className="primary-button" onClick={handleGenerate} disabled={!goal}>GENERA ANTEPRIMA <span>↗</span></button>
      </div>

      {(localError || saveError) && <div className="notice plan-error">{localError || saveError}</div>}

      {previewPlan && (
        <div className="plan-preview">
          <div className="plan-preview-heading">
            <div><span className="form-index">GENERATED PROGRAM</span><h2>La tua settimana</h2><p>{previewPlan.frequency} allenamenti · {GOAL_LABELS[previewPlan.goal]} · Focus: {previewPlan.focus === 'Equilibrato' ? 'equilibrato' : previewPlan.focus}</p></div>
            <button type="button" className="secondary-button" onClick={handleGenerate} disabled={!goal}>RIGENERA</button>
          </div>
          {previewPlan.warnings.length > 0 && <div className="plan-warning">Nessun esercizio compatibile trovato per: {previewPlan.warnings.join(', ')}. Modifica le esclusioni per includere questi gruppi.</div>}
          {previewPlan.sessions.map((session) => (
            <section className="plan-session-card" key={session.id}>
              <div className="plan-session-heading"><h3>{session.name}</h3><span>{session.exercises.length} esercizi</span></div>
              <details className="plan-day-explanation">
                <summary>Espandi per saperne di più · Perché questa giornata è costruita così?</summary>
                <p>{session.explanation ?? buildSessionExplanation(session.name, session.exercises, previewPlan.focus, previewPlan.focus !== 'Equilibrato' && session.exercises.some((exercise) => exercise.muscle === previewPlan.focus))}</p>
              </details>
              <div className="plan-personal-exercise-add">
                <div><span className="form-index">LIBRERIA PERSONALE</span><p>Aggiungi un esercizio salvato o inseriscine uno nuovo per questa seduta.</p></div>
                {personalExercises.length > 0 && <div className="plan-personal-suggestions">{personalExercises.filter((item) => item.muscle && (item.name.toLocaleLowerCase('it').includes((customExerciseNames[session.id] ?? '').trim().toLocaleLowerCase('it')))).slice(0, 6).map((item) => (
                  <button type="button" key={personalIdentity(item)} onClick={() => void addPersonalExerciseToSession(session.id, item.name, item.muscle)}>{item.name} <small>{item.muscle}</small></button>
                ))}</div>}
                <div className="plan-personal-input-row">
                  <input value={customExerciseNames[session.id] ?? ''} onChange={(event) => setCustomExerciseNames((current) => ({ ...current, [session.id]: event.target.value }))} placeholder="Es. Panca piana manubri" maxLength={70} list={`plan-personal-${session.id}`} />
                  <datalist id={`plan-personal-${session.id}`}>{personalExercises.map((item) => <option key={personalIdentity(item)} value={item.name} />)}</datalist>
                  <select value={customExerciseGroups[session.id] ?? 'Petto'} onChange={(event) => setCustomExerciseGroups((current) => ({ ...current, [session.id]: event.target.value as ExerciseGroup }))}>{EXERCISE_GROUPS.map((group) => <option key={group} value={group}>{group}</option>)}</select>
                  <button type="button" className="secondary-button" disabled={!(customExerciseNames[session.id] ?? '').trim()} onClick={() => void addPersonalExerciseToSession(session.id, customExerciseNames[session.id] ?? '', customExerciseGroups[session.id] ?? 'Petto')}>+ AGGIUNGI</button>
                </div>
              </div>
              {session.exercises.length === 0 ? <p className="plan-empty-session">Nessun esercizio disponibile per questa sessione.</p> : session.exercises.map((exercise) => {
                const alternatives = EXERCISE_CATALOG.filter((entry) => entry.group === exercise.muscle && !excludedExerciseIds.includes(entry.id) && !matchesUnavailableEquipment(entry, unavailableEquipment));
                const isPersonal = !exercise.catalogId;
                const evidence = getExerciseEvidence(exercise.catalogId, exercise.muscle);
                const evidenceSources = getEvidenceSources(evidence.sourceIds);
                return (
                  <div className="plan-exercise-row" key={exercise.id}>
                    <div className="plan-exercise-main">
                      <strong>{exercise.name}</strong>
                      <small>{exercise.muscle} · {exercise.equipment}{isPersonal ? ' · ESERCIZIO PERSONALE' : ''}</small>
                      <details className="plan-exercise-evidence">
                        <summary>{isPersonal ? 'Dettagli esercizio personale' : `Espandi per saperne di più · Perché è stato selezionato? · ${evidence.label}`}</summary>
                        <article className="plan-study-card">
                          <span>{isPersonal ? 'ESERCIZIO INSERITO DALL’UTENTE' : 'CRITERIO DI SELEZIONE'}</span>
                          <p>{exercise.why ?? evidence.rationale}</p>
                        </article>
                        {!isPersonal && evidenceSources.map((source) => (
                          <article className="plan-study-card" key={source.id}>
                            <span>{source.kind} · {source.year}</span>
                            <strong>{source.title}</strong>
                            <small>{source.authors} · {source.journal}</small>
                            <p>{source.finding}</p>
                            {evidence.kind === 'group-guidance' && <small>Fonte di contesto per il gruppo muscolare: non è un confronto diretto su questo esercizio specifico.</small>}
                            <small>Limiti: {source.limitation}</small>
                            <a href={source.url} target="_blank" rel="noreferrer">Apri su PubMed · PMID {source.pmid} ↗</a>
                          </article>
                        ))}
                      </details>
                    </div>
                    <label className="plan-alternative-field"><span>ALTERNATIVA</span><select value={exercise.catalogId} onChange={(event) => updatePlanExercise(session.id, exercise.id, event.target.value)}>
                      {!exercise.catalogId && <option value="">{exercise.name} · personale</option>}
                      {personalExercises.filter((item) => item.muscle === exercise.muscle && personalIdentity(item) !== personalIdentity(exercise)).map((item) => <option key={personalIdentity(item)} value={`personal:${encodeURIComponent(item.name)}`}>{item.name} · personale</option>)}
                      {alternatives.map((entry) => <option key={entry.id} value={entry.id}>{entry.name}</option>)}
                    </select></label>
                    <label className="plan-sets-field"><span>SERIE</span><input type="number" min="1" max="6" value={exercise.sets} onChange={(event) => updateExerciseSets(session.id, exercise.id, event.target.value)} /></label>
                    <span className="plan-rep-range">{exercise.repsMin}–{exercise.repsMax} {exercise.repUnit === 'sec' ? 'sec' : 'rip'}<small>Rec. {exercise.restSeconds}s</small></span>
                    <button type="button" className="plan-remove-exercise" onClick={() => removePlanExercise(session.id, exercise.id)} aria-label={`Rimuovi ${exercise.name}`}>×</button>
                    <PlanExerciseProgress exercise={exercise} workouts={workouts} />
                  </div>
                );
              })}
            </section>
          ))}
          <section className="plan-volume-summary">
            <div className="plan-section-title">
              <span>Σ</span>
              <div>
                <h3>Volume settimanale programmato</h3>
                <p>Serie dirette attribuite a ciascun gruppo negli allenamenti della settimana.</p>
              </div>
            </div>
            <div className="plan-volume-grid">
              {weeklySetsSummary.map((item) => (
                <div className="plan-volume-item" key={item.group}>
                  <strong>{item.sets}</strong>
                  <span>{item.group}</span>
                  <small>{item.sets >= 10 ? '10+ serie' : 'Meno di 10 serie'}</small>
                </div>
              ))}
            </div>
            <p className="plan-volume-footnote">Il Position Stand ACSM 2026 associa volumi ≥10 serie per gruppo muscolare a maggiori adattamenti ipertrofici. Non è una soglia obbligatoria per tutti: livello, recupero e volume indiretto vanno considerati. Il conteggio qui sopra considera solo le serie dirette e non stima il contributo dei muscoli secondari.</p>
          </section>
          <details className="plan-research-library">
            <summary>Apri la bibliografia scientifica completa ({HYPERTROPHY_SOURCES.length} riferimenti)</summary>
            <p>Fonti selezionate per programmare l’ipertrofia e spiegare le scelte. I trial sono distinti da revisioni e position stand; nessun singolo studio dimostra un esercizio migliore per ogni persona.</p>
            <div className="plan-research-list">
              {HYPERTROPHY_SOURCES.map((source) => (
                <article className="plan-study-card" key={source.id}>
                  <span>{source.kind} · {source.year}</span>
                  <strong>{source.title}</strong>
                  <small>{source.authors} · {source.journal}</small>
                  <p>{source.finding}</p>
                  {source.limitation && <small>Limiti: {source.limitation}</small>}
                  <a href={source.url} target="_blank" rel="noreferrer">Apri su PubMed · PMID {source.pmid} ↗</a>
                </article>
              ))}
            </div>
          </details>
          <div className="plan-save-row"><span>Puoi sostituire gli esercizi e modificare le serie prima di salvare.</span><button type="button" className="primary-button" onClick={handleSave} disabled={saving || previewPlan.sessions.every((session) => session.exercises.length === 0)}>{saving ? 'SALVATAGGIO...' : 'SALVA SCHEDA' } <span>↗</span></button></div>
        </div>
      )}
    </section>
  );
}
