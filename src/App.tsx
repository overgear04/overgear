import { useEffect, useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import i18n from './i18n';
import ExerciseMuscleMap from './components/ExerciseMuscleMap';
import WorkoutPlanBuilder, { normalizeWorkoutPlan, type WorkoutPlan } from './components/WorkoutPlanBuilder';
import {
  EXERCISE_CATALOG,
  EXERCISE_GROUPS,
  EXERCISE_GUIDES,
  type ExerciseGroup,
} from './data/exercises';
import type { Session } from '@supabase/supabase-js';
import Auth from './Auth';
import { supabase } from './lib/supabaseClient';
import './App.css';

type TrainingSet = {
  id: string;
  weight: number | null;
  reps: number | null;
};

type TrainingExercise = {
  id: string;
  name: string;
  muscle: string;
  catalogId?: string;
  sets: TrainingSet[];
};

type PersonalExercise = {
  name: string;
  muscle: string;
  catalogId?: string;
};

type Workout = {
  id: string;
  name: string;
  date: string;
  exercises: TrainingExercise[];
};

type DbWorkout = {
  id: string;
  name: string;
  workout_date: string;
  exercises: TrainingExercise[];
};

type RankKey =
  | 'larva'
  | 'scarab'
  | 'wolf'
  | 'bear'
  | 'gorilla'
  | 'trex'
  | 'angel';

type RankInfo = {
  key: RankKey;
  name: string;
  level: number;
  nextGoal: number | null;
  nextName: string | null;
  remaining: number;
  progress: number;
};

type PersonaGoal =
  | 'ipertrofia'
  | 'dimagrimento'
  | 'mantenimento'
  | 'ricomposizione';

type PersonaProfile = {
  heightCm: number | null;
  age: number | null;
  sex: 'Maschio' | 'Femmina' | '';
  weightKg: number | null;
  bodyFat: number | null;
  trainingDays: number | null;
  trainingHours: number | null;
  goal: PersonaGoal | '';
  equippedBadge: string;
  equippedAvatar: string;
};

type BadgeInfo = {
  id: string;
  name: string;
  description: string;
  requirement: string;
  unlocked: boolean;
};

type LeaderboardEntry = {
  username: string;
  totalVolume: number;
  sessions: number;
  isYou: boolean;
};

const leagueStages = [
  { id: 'wood-i', title: 'Legno I', short: 'L I', minimum: 0, theme: 'wood' },
  { id: 'wood-ii', title: 'Legno II', short: 'L II', minimum: 5000, theme: 'wood' },
  { id: 'wood-iii', title: 'Legno III', short: 'L III', minimum: 15000, theme: 'wood' },
  { id: 'stone-i', title: 'Pietra I', short: 'P I', minimum: 30000, theme: 'stone' },
  { id: 'stone-ii', title: 'Pietra II', short: 'P II', minimum: 50000, theme: 'stone' },
  { id: 'stone-iii', title: 'Pietra III', short: 'P III', minimum: 80000, theme: 'stone' },
  { id: 'iron-i', title: 'Ferro I', short: 'F I', minimum: 120000, theme: 'iron' },
  { id: 'iron-ii', title: 'Ferro II', short: 'F II', minimum: 170000, theme: 'iron' },
  { id: 'iron-iii', title: 'Ferro III', short: 'F III', minimum: 230000, theme: 'iron' },
  { id: 'bronze-i', title: 'Bronzo I', short: 'B I', minimum: 300000, theme: 'bronze' },
  { id: 'bronze-ii', title: 'Bronzo II', short: 'B II', minimum: 400000, theme: 'bronze' },
  { id: 'bronze-iii', title: 'Bronzo III', short: 'B III', minimum: 525000, theme: 'bronze' },
  { id: 'silver-i', title: 'Argento I', short: 'A I', minimum: 675000, theme: 'silver' },
  { id: 'silver-ii', title: 'Argento II', short: 'A II', minimum: 850000, theme: 'silver' },
  { id: 'silver-iii', title: 'Argento III', short: 'A III', minimum: 1050000, theme: 'silver' },
  { id: 'gold-i', title: 'Oro I', short: 'O I', minimum: 1300000, theme: 'gold' },
  { id: 'gold-ii', title: 'Oro II', short: 'O II', minimum: 1600000, theme: 'gold' },
  { id: 'gold-iii', title: 'Oro III', short: 'O III', minimum: 1950000, theme: 'gold' },
  { id: 'platinum-i', title: 'Platino I', short: 'P I', minimum: 2350000, theme: 'platinum' },
  { id: 'platinum-ii', title: 'Platino II', short: 'P II', minimum: 2800000, theme: 'platinum' },
  { id: 'platinum-iii', title: 'Platino III', short: 'P III', minimum: 3300000, theme: 'platinum' },
  { id: 'diamond-i', title: 'Diamante I', short: 'D I', minimum: 3900000, theme: 'diamond' },
  { id: 'diamond-ii', title: 'Diamante II', short: 'D II', minimum: 4600000, theme: 'diamond' },
  { id: 'diamond-iii', title: 'Diamante III', short: 'D III', minimum: 5400000, theme: 'diamond' },
] as const;

const STORAGE_KEY = 'overgear-workouts-v1';

const navigation = [
  { icon: '⌂', label: 'Panoramica' },
  { icon: '▦', label: 'Allenamenti' },
  { icon: '◉', label: 'Esercizi' },
  { icon: '↗', label: 'Progressi' },
  { icon: '#', label: 'Classifica' },
  { icon: '◎', label: 'Persona' },
];

const muscleGroups = [
  'Petto',
  'Schiena',
  'Spalle',
  'Bicipiti',
  'Tricipiti',
  'Gambe',
  'Addominali',
  'Polpacci',
  'Altro',
];

const rankStages = [
  { key: 'larva', name: 'Larva', level: 0, minimum: 0 },
  { key: 'scarab', name: 'Scarabeo', level: 1, minimum: 1 },
  { key: 'wolf', name: 'Lupo', level: 2, minimum: 5 },
  { key: 'bear', name: 'Orso', level: 3, minimum: 15 },
  { key: 'gorilla', name: 'Gorilla', level: 4, minimum: 30 },
  { key: 'trex', name: 'T-Rex', level: 5, minimum: 100 },
  { key: 'angel', name: 'Angelo', level: 6, minimum: 1000 },
] as const;

const AVATAR_CATALOG = [
  { id: 'larva', name: 'Larva', minimum: 0 },
  { id: 'scarab', name: 'Scarabeo', minimum: 1 },
  { id: 'wolf', name: 'Lupo', minimum: 5 },
  { id: 'panther', name: 'Pantera', minimum: 7 },
  { id: 'tiger', name: 'Tigre', minimum: 10 },
  { id: 'bear', name: 'Orso', minimum: 15 },
  { id: 'lion', name: 'Leone', minimum: 20 },
  { id: 'rhino', name: 'Rinoceronte', minimum: 25 },
  { id: 'gorilla', name: 'Gorilla', minimum: 30 },
  { id: 'crocodile', name: 'Coccodrillo', minimum: 40 },
  { id: 'bison', name: 'Bisonte', minimum: 50 },
  { id: 'shark', name: 'Squalo', minimum: 70 },
  { id: 'mammoth', name: 'Mammut', minimum: 90 },
  { id: 'trex', name: 'T-Rex', minimum: 100 },
  { id: 'griffin', name: 'Grifone', minimum: 150 },
  { id: 'minotaur', name: 'Minotauro', minimum: 200 },
  { id: 'chimera', name: 'Chimera', minimum: 250 },
  { id: 'phoenix', name: 'Fenice', minimum: 300 },
  { id: 'kraken', name: 'Kraken', minimum: 400 },
  { id: 'hydra', name: 'Idra', minimum: 500 },
  { id: 'dragon', name: 'Drago', minimum: 600 },
  { id: 'leviathan', name: 'Leviatano', minimum: 700 },
  { id: 'behemoth', name: 'Behemoth', minimum: 800 },
  { id: 'colossus', name: 'Colosso', minimum: 900 },
  { id: 'angel', name: 'Angelo', minimum: 1000 },
] as const;

const defaultPersona: PersonaProfile = {
  heightCm: null,
  age: null,
  sex: '',
  weightKg: null,
  bodyFat: null,
  trainingDays: null,
  trainingHours: null,
  goal: '',
  equippedBadge: '',
  equippedAvatar: 'larva',
};

const goalLabels: Record<PersonaGoal, string> = {
  ipertrofia: 'Ipertrofia',
  dimagrimento: 'Dimagrimento',
  mantenimento: 'Mantenimento',
  ricomposizione: 'Ricomposizione corporea',
};

function normalizePersona(value: unknown): PersonaProfile {
  if (!value || typeof value !== 'object') return { ...defaultPersona };

  const data = value as Partial<PersonaProfile>;

  const validNumber = (number: unknown) =>
    typeof number === 'number' && Number.isFinite(number) ? number : null;

  return {
    heightCm: validNumber(data.heightCm),
    age: validNumber(data.age),
    sex:
      data.sex === 'Maschio' || data.sex === 'Femmina'
        ? data.sex
        : '',
    weightKg: validNumber(data.weightKg),
    bodyFat: validNumber(data.bodyFat),
    trainingDays: validNumber(data.trainingDays),
    trainingHours: validNumber(data.trainingHours),
    goal:
      data.goal === 'ipertrofia' ||
      data.goal === 'dimagrimento' ||
      data.goal === 'mantenimento' ||
      data.goal === 'ricomposizione'
        ? data.goal
        : '',
    equippedBadge:
      typeof data.equippedBadge === 'string' ? data.equippedBadge : '',
    equippedAvatar:
      typeof data.equippedAvatar === 'string' &&
      AVATAR_CATALOG.some((avatar) => avatar.id === data.equippedAvatar)
        ? data.equippedAvatar
        : 'larva',
  };
}

function getRankInfo(count: number): RankInfo {
  let index = 0;

  for (let i = 0; i < rankStages.length; i++) {
    if (count >= rankStages[i].minimum) index = i;
  }

  const current = rankStages[index];
  const next = rankStages[index + 1];

  const progress = next
    ? Math.min(
        100,
        Math.max(
          0,
          ((count - current.minimum) / (next.minimum - current.minimum)) * 100,
        ),
      )
    : 100;

  return {
    key: current.key,
    name: current.name,
    level: current.level,
    nextGoal: next?.minimum ?? null,
    nextName: next?.name ?? null,
    remaining: next ? Math.max(0, next.minimum - count) : 0,
    progress,
  };
}


function getLeagueInfo(totalVolume: number) {
  const volume = Number.isFinite(totalVolume) ? Math.max(0, totalVolume) : 0;
  let index = 0;

  for (let i = 0; i < leagueStages.length; i++) {
    if (volume >= leagueStages[i].minimum) index = i;
  }

  const current = leagueStages[index];
  const next = leagueStages[index + 1];
  const progress = next
    ? Math.min(
        100,
        Math.max(
          0,
          ((volume - current.minimum) / (next.minimum - current.minimum)) * 100,
        ),
      )
    : 100;

  return {
    ...current,
    nextGoal: next?.minimum ?? null,
    nextTitle: next?.title ?? null,
    remaining: next ? Math.max(0, next.minimum - volume) : 0,
    progress,
  };
}

function normalizeExerciseName(name: string) {
  return name
    .trim()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ')
    .toLocaleLowerCase('it');
}

function getExerciseIdentity(exercise: { name: string; catalogId?: string }) {
  if (exercise.catalogId) return `catalog:${exercise.catalogId}`;
  const normalized = normalizeExerciseName(exercise.name);
  const catalogEntry = EXERCISE_CATALOG.find((entry) =>
    [entry.name, entry.nameEs, entry.nameFr].some((name) => normalizeExerciseName(name) === normalized),
  );
  return catalogEntry ? `catalog:${catalogEntry.id}` : `custom:${normalized}`;
}

function normalizePersonalExercises(value: unknown): PersonalExercise[] {
  if (!Array.isArray(value)) return [];
  const library = new Map<string, PersonalExercise>();
  value.forEach((item) => {
    if (!item || typeof item !== 'object') return;
    const candidate = item as Partial<PersonalExercise>;
    if (typeof candidate.name !== 'string' || typeof candidate.muscle !== 'string') return;
    const name = candidate.name.trim();
    if (!name) return;
    const exercise: PersonalExercise = {
      name,
      muscle: candidate.muscle,
      ...(typeof candidate.catalogId === 'string' ? { catalogId: candidate.catalogId } : {}),
    };
    const identity = getExerciseIdentity(exercise);
    if (!library.has(identity)) library.set(identity, exercise);
  });
  return [...library.values()].sort((a, b) => a.name.localeCompare(b.name, 'it'));
}

function createId() {
  return crypto.randomUUID();
}

function getToday() {
  const date = new Date();
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
  return date.toISOString().slice(0, 10);
}

function getStreakInfo(workouts: Workout[]) {
  const today = getToday();

  const todayOrdinal = Date.parse(`${today}T00:00:00Z`) / 86400000;

  const dates = [...new Set(
    workouts
      .map((workout) => workout.date)
      .filter((date) => /^\d{4}-\d{2}-\d{2}$/.test(date))
      .filter((date) => date <= today)
  )]
    .map((date) => Date.parse(`${date}T00:00:00Z`) / 86400000)
    .sort((a, b) => a - b);

  let best = 0;
  let run = 0;
  let previous: number | null = null;

  for (const date of dates) {
    run = previous !== null && date === previous + 1
      ? run + 1
      : 1;

    best = Math.max(best, run);
    previous = date;
  }

  let current = 0;

  if (dates.length > 0 && dates[dates.length - 1] >= todayOrdinal - 1) {
    current = 1;

    for (let i = dates.length - 1; i > 0; i--) {
      if (dates[i] - dates[i - 1] !== 1) break;
      current++;
    }
  }

  let message = i18n.t('Registra il tuo primo allenamento per iniziare.');

  if (current === 1) {
    message = i18n.t('Primo giorno: la tua serie è iniziata.');
  } else if (current >= 7) {
    message = i18n.t('Una settimana di costanza. Continua a costruire il tuo percorso.');
  } else if (current > 1) {
    message = i18n.t('{{current}} giorni consecutivi. Te ne mancano {{remaining}} per raggiungere una settimana.', {
      current,
      remaining: 7 - current,
    });
  } else if (dates.length > 0) {
    message = i18n.t('La serie si è interrotta. Puoi ripartire oggi.');
  }

  return { current, best, message };
}

function getStorageKey(userId: string) {
  return `${STORAGE_KEY}:${userId}`;
}

function getMigrationKey(userId: string) {
  return `${STORAGE_KEY}:cloud-migration-v1:${userId}`;
}

function readLocalBackup(userId: string): Workout[] {
  try {
    const saved = localStorage.getItem(getStorageKey(userId));
    if (!saved) return [];

    const parsed: unknown = JSON.parse(saved);
    return Array.isArray(parsed) ? (parsed as Workout[]) : [];
  } catch (error) {
    console.error('Errore lettura backup locale:', error);
    return [];
  }
}

function mapDbWorkout(row: DbWorkout): Workout {
  return {
    id: row.id,
    name: row.name,
    date: row.workout_date,
    exercises: Array.isArray(row.exercises) ? row.exercises : [],
  };
}

function toDbWorkout(workout: Workout, userId: string) {
  return {
    id: workout.id,
    user_id: userId,
    name: workout.name,
    workout_date: workout.date,
    exercises: workout.exercises,
    updated_at: new Date().toISOString(),
  };
}

function formatDate(date: string) {
  const locale = i18n.resolvedLanguage?.startsWith('es')
    ? 'es-ES'
    : i18n.resolvedLanguage?.startsWith('fr')
      ? 'fr-FR'
      : 'it-IT';
  return new Date(`${date}T12:00:00`).toLocaleDateString(locale, {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });
}

function formatNumber(value: number) {
  const locale = i18n.resolvedLanguage?.startsWith('es')
    ? 'es-ES'
    : i18n.resolvedLanguage?.startsWith('fr')
      ? 'fr-FR'
      : 'it-IT';
  return new Intl.NumberFormat(locale, {
    maximumFractionDigits: 1,
  }).format(value);
}

function workoutVolume(workout: Workout) {
  return workout.exercises.reduce(
    (total, exercise) =>
      total +
      exercise.sets.reduce(
        (exerciseTotal, set) =>
          exerciseTotal + (set.weight ?? 0) * (set.reps ?? 0),
        0,
      ),
    0,
  );
}

function estimateExercise1RM(sets: TrainingSet[]): number | null {
  const valid = sets.filter((set) => set.weight !== null && set.reps !== null && set.weight > 0 && set.reps > 0 && set.reps <= 15);
  if (!valid.length) return null;
  return Math.max(...valid.map((set) => set.weight! * (1 + set.reps! / 30)));
}

function ExerciseProgressChart({
  exerciseName,
  catalogId,
  workouts,
  currentSets,
  currentDate,
  excludeWorkoutId,
}: {
  exerciseName: string;
  catalogId?: string;
  workouts: Workout[];
  currentSets?: TrainingSet[];
  currentDate?: string;
  excludeWorkoutId?: string | null;
}) {
  const { t } = useTranslation();
  const identity = getExerciseIdentity({ name: exerciseName, catalogId });
  const history = workouts
    .filter((workout) => workout.id !== excludeWorkoutId)
    .map((workout) => {
      const matching = workout.exercises.filter((exercise) => getExerciseIdentity(exercise) === identity);
      if (!matching.length) return null;
      const value = estimateExercise1RM(matching.flatMap((exercise) => exercise.sets));
      return value === null ? null : { date: workout.date, value };
    })
    .filter((point): point is { date: string; value: number } => point !== null)
    .sort((a, b) => a.date.localeCompare(b.date));

  const currentValue = currentSets ? estimateExercise1RM(currentSets) : null;
  const points = currentValue !== null && currentDate
    ? [...history, { date: currentDate, value: currentValue }]
    : history;
  const hasTwoSessions = points.length >= 2;
  const previous = hasTwoSessions ? points[points.length - 2].value : null;
  const latest = hasTwoSessions ? points[points.length - 1].value : null;
  const variation = previous && latest !== null ? ((latest - previous) / previous) * 100 : null;
  const improving = variation !== null && variation > 2;
  const declining = variation !== null && variation < -2;
  const accent = improving ? '#A4FF4A' : declining ? '#ff7777' : '#a9b5b5';

  let advice = 'Registra almeno due sessioni con peso e ripetizioni: il grafico mostrerà una tendenza reale, non una previsione.';
  if (points.length === 1) advice = 'Primo dato registrato. Mantieni tecnica e range di ripetizioni costanti: dalla prossima sessione potremo confrontare la prestazione.';
  else if (improving) advice = 'La prestazione stimata sta salendo. Mantieni lo stesso standard tecnico e aumenta il carico solo quando completi il limite alto delle ripetizioni.';
  else if (declining) advice = 'La stima è scesa rispetto alla sessione precedente. Non forzare un aumento: controlla recupero, tecnica e prossimità al cedimento prima di cambiare carico.';
  else if (hasTwoSessions) advice = 'Prestazione sostanzialmente stabile. Prova ad aggiungere una ripetizione a parità di carico; aumenta il peso quando raggiungi il limite alto del range.';

  const min = points.length ? Math.min(...points.map((point) => point.value)) : 0;
  const max = points.length ? Math.max(...points.map((point) => point.value)) : 0;
  const range = max - min || 1;
  const coords = points.map((point, index) => ({
    ...point,
    x: 18 + (index / Math.max(1, points.length - 1)) * 284,
    y: 82 - ((point.value - min) / range) * 55,
  }));
  const polyline = coords.map((point) => `${point.x},${point.y}`).join(' ');

  return (
    <section className="exercise-progress-mini">
      <div className="exercise-progress-heading">
        <div><span>{t('ANDAMENTO PERSONALE')}</span><h4>{t('Progressi di questo esercizio')}</h4></div>
        <strong style={{ color: accent }}>{variation === null ? '—' : `${variation > 0 ? '+' : ''}${formatNumber(variation)}%`}</strong>
      </div>
      {points.length >= 2 ? (
        <svg className="exercise-progress-chart" viewBox="0 0 320 105" role="img" aria-label={t('Andamento della stima di forza')}>
          <line x1="15" y1="91" x2="305" y2="91" stroke="currentColor" opacity=".15" />
          <line x1="15" y1="27" x2="305" y2="27" stroke="currentColor" opacity=".08" />
          <polyline points={polyline} fill="none" stroke={accent} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
          {coords.map((point, index) => <circle key={`${point.date}-${index}`} cx={point.x} cy={point.y} r="4" fill={accent} stroke="#111719" strokeWidth="1.5" />)}
        </svg>
      ) : (
        <div className="exercise-progress-empty">{t('Storico insufficiente: servono almeno due sessioni registrate.')}</div>
      )}
      {hasTwoSessions && (
        <div className="exercise-progress-footer">
          <div><span>{t('Sessione precedente')}</span><strong>{formatNumber(previous!)} kg</strong></div>
          <div><span>{t('Ultima stima')}</span><strong>{formatNumber(latest!)} kg</strong></div>
          <div><span>{t('Andamento')}</span><strong style={{ color: accent }}>{improving ? t('In miglioramento') : declining ? t('In diminuzione') : t('Stabile')}</strong></div>
        </div>
      )}
      <p className="exercise-progress-advice"><strong>{t('Consiglio')}:</strong> {t(advice)}</p>
      <small>{t('Stima 1RM tramite formula di Epley; è un indicatore comparativo, non un massimale misurato.')}</small>
    </section>
  );
}

function RankEmblem({ rank }: { rank: RankKey }) {
  const { t } = useTranslation();
  const rankName = rankStages.find((stage) => stage.key === rank)?.name ?? rank;
  return (
    <svg
      className="rank-emblem"
      viewBox="0 0 100 100"
      role="img"
      aria-label={t('Emblema {{rank}}', { rank: t(rankName) })}
    >
      <circle
        cx="50"
        cy="50"
        r="45"
        fill="#111719"
        stroke="#A4FF4A"
        strokeOpacity=".42"
        strokeWidth="2"
      />
      <circle
        cx="50"
        cy="50"
        r="38"
        fill="none"
        stroke="#A4FF4A"
        strokeOpacity=".2"
        strokeWidth="1.5"
        strokeDasharray="3 5"
      />

      {rank === 'larva' && (
        <g>
          <path
            d="M25 62 C25 44 38 42 46 53 S62 65 67 49"
            fill="none"
            stroke="#A4FF4A"
            strokeWidth="13"
            strokeLinecap="round"
          />
          <circle cx="69" cy="43" r="13" fill="#A4FF4A" />
          <circle cx="73" cy="40" r="2" fill="#10140C" />
          <path
            d="M75 48 Q80 52 84 47"
            fill="none"
            stroke="#10140C"
            strokeWidth="2"
          />
          <circle cx="24" cy="62" r="5" fill="#D0FF9F" />
        </g>
      )}

      {rank === 'scarab' && (
        <g fill="#A4FF4A" stroke="#D0FF9F" strokeWidth="2">
          <ellipse cx="50" cy="55" rx="18" ry="23" />
          <ellipse cx="50" cy="31" rx="12" ry="10" />
          <path d="M50 32 V77" fill="none" />
          <path
            d="M34 46 L22 38 M32 60 L19 65 M38 72 L29 82"
            fill="none"
            strokeLinecap="round"
          />
          <path
            d="M66 46 L78 38 M68 60 L81 65 M62 72 L71 82"
            fill="none"
            strokeLinecap="round"
          />
          <path
            d="M45 23 Q39 11 33 16 M55 23 Q61 11 67 16"
            fill="none"
            strokeLinecap="round"
          />
        </g>
      )}

      {rank === 'wolf' && (
        <g
          fill="#A4FF4A"
          stroke="#D0FF9F"
          strokeWidth="1.5"
          strokeLinejoin="round"
        >
          <path d="M24 39 L18 15 L40 28 L50 24 L60 28 L82 15 L76 42 L76 62 Q70 81 50 86 Q30 81 24 62 Z" />
          <path
            d="M34 59 Q50 48 66 59 L60 76 L50 81 L40 76 Z"
            fill="#D0FF9F"
          />
          <path
            d="M34 52 L44 56 M66 52 L56 56"
            fill="none"
            stroke="#10140C"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <path
            d="M45 68 L50 64 L55 68"
            fill="none"
            stroke="#10140C"
            strokeWidth="2"
          />
        </g>
      )}

      {rank === 'bear' && (
        <g stroke="#D0FF9F" strokeWidth="1.5">
          <circle cx="30" cy="34" r="13" fill="#A4FF4A" />
          <circle cx="70" cy="34" r="13" fill="#A4FF4A" />
          <path
            d="M23 51 Q23 28 50 28 Q77 28 77 51 V61 Q72 83 50 84 Q28 83 23 61 Z"
            fill="#A4FF4A"
          />
          <ellipse cx="50" cy="62" rx="16" ry="13" fill="#D0FF9F" />
          <circle cx="41" cy="52" r="3" fill="#10140C" />
          <circle cx="59" cy="52" r="3" fill="#10140C" />
          <ellipse cx="50" cy="61" rx="5" ry="3" fill="#10140C" />
          <path
            d="M43 69 Q50 75 57 69"
            fill="none"
            stroke="#10140C"
            strokeWidth="2"
          />
        </g>
      )}

      {rank === 'gorilla' && (
        <g stroke="#D0FF9F" strokeWidth="1.5">
          <path
            d="M19 48 Q16 25 36 28 Q50 17 64 28 Q84 25 81 48 L76 68 Q66 88 50 88 Q34 88 24 68 Z"
            fill="#A4FF4A"
          />
          <ellipse cx="50" cy="63" rx="24" ry="20" fill="#D0FF9F" />
          <path
            d="M26 48 Q50 32 74 48"
            fill="none"
            stroke="#10140C"
            strokeWidth="8"
            strokeLinecap="round"
          />
          <circle cx="39" cy="55" r="3" fill="#10140C" />
          <circle cx="61" cy="55" r="3" fill="#10140C" />
          <ellipse cx="50" cy="66" rx="6" ry="4" fill="#10140C" />
          <path
            d="M39 76 Q50 82 61 76"
            fill="none"
            stroke="#10140C"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </g>
      )}

      {rank === 'trex' && (
        <g stroke="#D0FF9F" strokeWidth="1.5" strokeLinejoin="round">
          <path
            d="M21 59 L21 39 L35 26 L58 23 L71 34 L80 35 L87 44 L78 53 L72 66 L61 65 L58 81 L47 85 L41 72 L28 72 Z"
            fill="#A4FF4A"
          />
          <circle cx="63" cy="38" r="3.5" fill="#10140C" />
          <path
            d="M57 55 Q69 60 78 53"
            fill="none"
            stroke="#10140C"
            strokeWidth="3"
          />
          <path d="M64 57 L68 64 L72 57" fill="#D0FF9F" />
          <path d="M27 58 L13 48 L24 69" fill="#A4FF4A" />
        </g>
      )}

      {rank === 'angel' && (
        <g stroke="#D0FF9F" strokeWidth="2" strokeLinejoin="round">
          <circle
            cx="50"
            cy="23"
            r="12"
            fill="none"
            stroke="#A4FF4A"
            strokeWidth="4"
          />
          <path
            d="M45 39 Q35 29 18 34 Q25 55 42 58 L50 45 Z"
            fill="#A4FF4A"
          />
          <path
            d="M55 39 Q65 29 82 34 Q75 55 58 58 L50 45 Z"
            fill="#A4FF4A"
          />
          <path
            d="M50 40 Q39 47 39 61 L50 83 L61 61 Q61 47 50 40 Z"
            fill="#A4FF4A"
          />
          <path
            d="M43 60 L50 66 L57 60"
            fill="none"
            stroke="#10140C"
            strokeWidth="2"
          />
        </g>
      )}
    </svg>
  );
}

function LeagueEmblem({
  theme,
  short,
  size = 25,
}: {
  theme: string;
  short: string;
  size?: number;
}) {
  const { t } = useTranslation();
  const palette: Record<string, string> = {
    wood: '#bd8c5c',
    stone: '#aab4b4',
    iron: '#84949b',
    bronze: '#c08055',
    silver: '#c4d0d1',
    gold: '#e3be5b',
    platinum: '#8bd6d1',
    diamond: '#a4d5ff',
  };
  const color = palette[theme] ?? '#a4ff4a';

  return (
    <svg
      className="league-emblem"
      width={size}
      height={size}
      viewBox="0 0 40 44"
      role="img"
      aria-label={t('Emblema lega {{short}}', { short })}
    >
      <path
        d="M20 2 L36 9 V22 C36 31 29 38 20 42 C11 38 4 31 4 22 V9 Z"
        fill="#101719"
        stroke={color}
        strokeWidth="2"
      />
      <path
        d="M20 7 L31 12 V22 C31 28 26 33 20 36 C14 33 9 28 9 22 V12 Z"
        fill="none"
        stroke={color}
        strokeOpacity=".48"
        strokeWidth="1"
      />
      <path d="M12 17 H28 M12 27 H28" stroke={color} strokeOpacity=".45" />
      <text x="20" y="24" textAnchor="middle" fill={color} fontSize="8" fontWeight="900">
        {short.replaceAll(' ', '')}
      </text>
    </svg>
  );
}

function App() {
  const { t } = useTranslation();
  const [session, setSession] = useState<Session | null>(null);
  const [checkingSession, setCheckingSession] = useState(true);

  useEffect(() => {
    let mounted = true;

    async function checkSession() {
      const { data, error } = await supabase.auth.getSession();

      if (!mounted) return;
      if (error) console.error('Errore autenticazione:', error);

      setSession(data.session);
      setCheckingSession(false);
    }

    void checkSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, newSession) => {
      if (!mounted) return;
      setSession(newSession);
      setCheckingSession(false);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  if (checkingSession) {
    return (
      <main className="auth-screen">
        <section className="auth-card">
          <div className="auth-brand">
            <div className="brand-mark">O</div>
            <div>
              <div className="brand-name">OVERGEAR</div>
              <div className="brand-subtitle">{t("TRAINING SYSTEM")}</div>
              <img
                className="brand-signature"
                src="/signature.png"
                alt="Simone Ferretti"
              />
            </div>
          </div>
          <p>{t("Caricamento del tuo spazio personale...")}</p>
        </section>
      </main>
    );
  }

  if (!session) return <Auth />;

  return (
    <Dashboard
      key={session.user.id}
      userId={session.user.id}
      initialUsername={String(session.user.user_metadata?.username ?? '')}
      initialPersona={session.user.user_metadata?.persona}
      initialTrainingPlan={session.user.user_metadata?.trainingPlan}
      initialPersonalExercises={session.user.user_metadata?.personalExercises}
    />
  );
}

function Dashboard({
  userId,
  initialUsername,
  initialPersona,
  initialTrainingPlan,
  initialPersonalExercises,
}: {
  userId: string;
  initialUsername: string;
  initialPersona: unknown;
  initialTrainingPlan: unknown;
  initialPersonalExercises: unknown;
}) {
  const { i18n, t } = useTranslation();
  const [activePage, setActivePage] = useState('Panoramica');
  const [username, setUsername] = useState(initialUsername);
  const [profileLoading, setProfileLoading] = useState(true);

  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [loadingWorkouts, setLoadingWorkouts] = useState(true);
  const [savingWorkout, setSavingWorkout] = useState(false);
  const [cloudError, setCloudError] = useState('');

  const [isCreating, setIsCreating] = useState(false);
  const [isCreatingPlan, setIsCreatingPlan] = useState(false);
  const [trainingPlan, setTrainingPlan] = useState<WorkoutPlan | null>(() => normalizeWorkoutPlan(initialTrainingPlan));
  const [savingPlan, setSavingPlan] = useState(false);
  const [planMessage, setPlanMessage] = useState('');
  const [personalExercises, setPersonalExercises] = useState<PersonalExercise[]>(() => normalizePersonalExercises(initialPersonalExercises));
  const [sessionExerciseSearch, setSessionExerciseSearch] = useState('');
  const [editingWorkoutId, setEditingWorkoutId] = useState<string | null>(null);
  const [draftName, setDraftName] = useState('');
  const [draftDate, setDraftDate] = useState(getToday());
  const [exerciseName, setExerciseName] = useState('');
  const [exerciseMuscle, setExerciseMuscle] = useState('Petto');
  const [draftExercises, setDraftExercises] = useState<TrainingExercise[]>([]);
  const [message, setMessage] = useState('');

  const [persona, setPersona] = useState<PersonaProfile>(() =>
    normalizePersona(initialPersona),
  );
  const [savingPersona, setSavingPersona] = useState(false);
  const [personaMessage, setPersonaMessage] = useState('');
  const [avatarMessage, setAvatarMessage] = useState('');
  const [leaderboardEntries, setLeaderboardEntries] = useState<LeaderboardEntry[]>([]);
  const [leaderboardLoading, setLeaderboardLoading] = useState(false);
  const [leaderboardError, setLeaderboardError] = useState('');
  const [leaderboardRefreshKey, setLeaderboardRefreshKey] = useState(0);
  const [exerciseSearch, setExerciseSearch] = useState('');
  const [exerciseGroupFilter, setExerciseGroupFilter] = useState<ExerciseGroup | 'Tutti'>('Tutti');
  const [exerciseEquipmentFilter, setExerciseEquipmentFilter] = useState('Tutte');
  const [selectedExerciseId, setSelectedExerciseId] = useState('bench-press');

  useEffect(() => {
    let mounted = true;

    async function loadUsername() {
      const { data, error } = await supabase
        .from('profiles')
        .select('username')
        .eq('id', userId)
        .maybeSingle();

      if (!mounted) return;
      if (error) console.error('Errore caricamento profilo:', error);
      if (data?.username) setUsername(data.username);
      setProfileLoading(false);
    }

    void loadUsername();

    return () => {
      mounted = false;
    };
  }, [userId]);

  useEffect(() => {
    let mounted = true;

    async function loadCloudWorkouts() {
      setLoadingWorkouts(true);
      setCloudError('');

      try {
        const { data: initialRows, error: loadError } = await supabase
          .from('workouts')
          .select('id, name, workout_date, exercises')
          .eq('user_id', userId)
          .order('workout_date', { ascending: false });

        if (loadError) throw loadError;

        let rows = (initialRows ?? []) as DbWorkout[];

        const migrationKey = getMigrationKey(userId);
        const migrationCompleted =
          localStorage.getItem(migrationKey) === 'completed';

        if (!migrationCompleted) {
          const localBackup = readLocalBackup(userId);
          const cloudIds = new Set(rows.map((workout) => workout.id));

          const missingWorkouts = localBackup.filter(
            (workout) => !cloudIds.has(workout.id),
          );

          if (missingWorkouts.length > 0) {
            const payload = missingWorkouts.map((workout) =>
              toDbWorkout(workout, userId),
            );

            const { error: migrationError } = await supabase
              .from('workouts')
              .upsert(payload, {
                onConflict: 'id',
                ignoreDuplicates: true,
              });

            if (migrationError) {
              throw new Error(
                `Migrazione del vecchio storico non riuscita: ${migrationError.message}. La copia locale è conservata.`,
              );
            }
          }

          localStorage.setItem(migrationKey, 'completed');

          const { data: refreshedRows, error: refreshError } = await supabase
            .from('workouts')
            .select('id, name, workout_date, exercises')
            .eq('user_id', userId)
            .order('workout_date', { ascending: false });

          if (refreshError) throw refreshError;
          rows = (refreshedRows ?? []) as DbWorkout[];
        }

        if (!mounted) return;
        setWorkouts(rows.map(mapDbWorkout));
      } catch (error) {
        console.error('Errore sincronizzazione cloud:', error);

        if (mounted) {
          setCloudError(
            error instanceof Error
              ? error.message
              : 'Impossibile caricare gli allenamenti dal cloud.',
          );
        }
      } finally {
        if (mounted) setLoadingWorkouts(false);
      }
    }

    void loadCloudWorkouts();

    return () => {
      mounted = false;
    };
  }, [userId]);

  useEffect(() => {
    if (loadingWorkouts) return;

    let mounted = true;

    async function loadGlobalLeaderboard() {
      setLeaderboardLoading(true);
      setLeaderboardError('');

      try {
        // The RPC returns username, total volume, sessions and the current-user flag.
        // It never returns email addresses or account identifiers.
        const rpcClient = supabase as unknown as {
          rpc: (functionName: string) => Promise<{
            data: unknown;
            error: { message: string } | null;
          }>;
        };

        const { data, error } = await rpcClient.rpc('get_global_leaderboard');
        if (error) throw new Error(error.message);

        const rows = Array.isArray(data)
          ? (data as Array<Record<string, unknown>>)
          : [];

        const entries: LeaderboardEntry[] = rows
          .filter(
            (row) =>
              typeof row.username === 'string' &&
              row.username.trim().length > 0,
          )
          .map((row) => ({
            username: String(row.username),
            totalVolume: Math.max(0, Number(row.total_volume) || 0),
            sessions: Math.max(0, Number(row.sessions) || 0),
            isYou: row.is_you === true,
          }));

        if (!mounted) return;
        setLeaderboardEntries(entries);
      } catch (error) {
        if (!mounted) return;
        console.error('Errore caricamento classifica globale:', error);
        setLeaderboardEntries([]);
        setLeaderboardError(
          error instanceof Error
            ? error.message
            : 'Impossibile caricare la classifica globale.',
        );
      } finally {
        if (mounted) setLeaderboardLoading(false);
      }
    }

    void loadGlobalLeaderboard();

    return () => {
      mounted = false;
    };
  }, [userId, loadingWorkouts, workouts, leaderboardRefreshKey]);

  const rank = getRankInfo(workouts.length);
  const savedAvatar = AVATAR_CATALOG.find(
    (avatar) => avatar.id === persona.equippedAvatar,
  );
  const currentAvatar =
    savedAvatar && workouts.length >= savedAvatar.minimum
      ? savedAvatar
      : [...AVATAR_CATALOG].reverse().find(
          (avatar) => workouts.length >= avatar.minimum,
        ) ?? AVATAR_CATALOG[0];
  const unlockedAvatarCount = AVATAR_CATALOG.filter(
    (avatar) => workouts.length >= avatar.minimum,
  ).length;

  const totalVolume = workouts.reduce(
    (total, workout) => total + workoutVolume(workout),
    0,
  );
  const currentLeague = getLeagueInfo(totalVolume);
  const unlockedLeagueCount = leagueStages.filter(
    (league) => totalVolume >= league.minimum,
  ).length;
  const language = (i18n.resolvedLanguage?.split('-')[0] ?? 'it') as 'it' | 'es' | 'fr';
  const equipmentOptions = [...new Set(EXERCISE_CATALOG.map((item) => item.equipment))].sort();
  const normalizedExerciseSearch = exerciseSearch.trim().toLocaleLowerCase();
  const filteredExercises = EXERCISE_CATALOG.filter((item) => {
    const localizedName = language === 'es' ? item.nameEs : language === 'fr' ? item.nameFr : item.name;
    const matchesText = !normalizedExerciseSearch || [
      item.name,
      item.nameEs,
      item.nameFr,
      ...item.primary,
      ...item.secondary,
      item.equipment,
    ].some((value) => value.toLocaleLowerCase().includes(normalizedExerciseSearch));
    const matchesGroup = exerciseGroupFilter === 'Tutti' || item.group === exerciseGroupFilter;
    const matchesEquipment = exerciseEquipmentFilter === 'Tutte' || item.equipment === exerciseEquipmentFilter;
    return matchesText && matchesGroup && matchesEquipment && Boolean(localizedName);
  });
  const selectedExercise =
    filteredExercises.find((item) => item.id === selectedExerciseId) ?? filteredExercises[0] ?? null;
  const selectedExerciseGuide = selectedExercise
    ? EXERCISE_GUIDES[language][selectedExercise.guide]
    : null;

  const sessionCatalogResults = EXERCISE_CATALOG.filter((item) => {
    const query = sessionExerciseSearch.trim().toLocaleLowerCase();
    if (!query) return false;
    return [item.name, item.nameEs, item.nameFr, item.group, item.equipment, ...item.primary, ...item.secondary]
      .some((value) => value.toLocaleLowerCase().includes(query));
  }).slice(0, 8);

  const totalSets = workouts.reduce(
    (total, workout) =>
      total +
      workout.exercises.reduce(
        (exerciseTotal, exercise) => exerciseTotal + exercise.sets.length,
        0,
      ),
    0,
  );

  const uniqueExercises = new Set(workouts.flatMap((workout) => workout.exercises.map((exercise) => getExerciseIdentity(exercise)))).size;

  const personalExerciseLibrary = (() => {
    const library = new Map<string, PersonalExercise>();
    personalExercises.forEach((exercise) => library.set(getExerciseIdentity(exercise), exercise));
    workouts.forEach((workout) => workout.exercises.forEach((exercise) => {
      const key = getExerciseIdentity(exercise);
      if (!library.has(key)) library.set(key, { name: exercise.name, muscle: exercise.muscle, ...(exercise.catalogId ? { catalogId: exercise.catalogId } : {}) });
    }));
    return [...library.values()].sort((a, b) => a.name.localeCompare(b.name, 'it'));
  })();
  const personalExercisesForPlan = personalExerciseLibrary.filter(
    (exercise): exercise is PersonalExercise & { muscle: ExerciseGroup } =>
      EXERCISE_GROUPS.includes(exercise.muscle as ExerciseGroup),
  );

  const fourWeeksAgo = new Date();
  fourWeeksAgo.setDate(fourWeeksAgo.getDate() - 28);

  const workoutsLast28Days = workouts.filter(
    (workout) => new Date(`${workout.date}T12:00:00`) >= fourWeeksAgo,
  ).length;

  const averageWeeklyWorkouts = workoutsLast28Days / 4;
  const streak = getStreakInfo(workouts);

  const badges: BadgeInfo[] = [
    {
      id: 'first-session',
      name: 'Primo passo',
      description: 'La prima sessione è soltanto l’inizio.',
      requirement: 'Registra 1 allenamento',
      unlocked: workouts.length >= 1,
    },
    {
      id: 'ten-sessions',
      name: 'Costanza',
      description: 'Dieci sessioni completate.',
      requirement: 'Registra 10 allenamenti',
      unlocked: workouts.length >= 10,
    },
    {
      id: 'twenty-five-sessions',
      name: 'Determinazione',
      description: 'La disciplina comincia a diventare abitudine.',
      requirement: 'Registra 25 allenamenti',
      unlocked: workouts.length >= 25,
    },
    {
      id: 'fifty-sessions',
      name: 'Inarrestabile',
      description: 'Cinquanta sessioni archiviate.',
      requirement: 'Registra 50 allenamenti',
      unlocked: workouts.length >= 50,
    },
    {
      id: 'hundred-sessions',
      name: 'Centenario',
      description: 'Un traguardo importante nel tuo percorso.',
      requirement: 'Registra 100 allenamenti',
      unlocked: workouts.length >= 100,
    },
    {
      id: 'five-hundred-sets',
      name: 'Volume d’acciaio',
      description: 'Un grande volume di lavoro accumulato.',
      requirement: 'Registra 500 serie',
      unlocked: totalSets >= 500,
    },
    {
      id: 'ten-thousand-volume',
      name: 'Forza in movimento',
      description: 'Hai movimentato almeno diecimila kg.',
      requirement: 'Raggiungi 10.000 kg di volume',
      unlocked: totalVolume >= 10000,
    },
  ];

  const equippedBadge = badges.find(
    (badge) => badge.id === persona.equippedBadge && badge.unlocked,
  );

  async function savePersona(event?: FormEvent<HTMLFormElement>) {
    event?.preventDefault();

    if (persona.heightCm !== null && persona.heightCm <= 0) {
      setPersonaMessage('Inserisci un’altezza valida.');
      return;
    }

    if (persona.age !== null && (persona.age < 14 || persona.age > 100)) {
      setPersonaMessage('Inserisci un’età valida.');
      return;
    }

    if (persona.weightKg !== null && persona.weightKg <= 0) {
      setPersonaMessage('Inserisci un peso valido.');
      return;
    }

    if (
      persona.bodyFat !== null &&
      (persona.bodyFat < 1 || persona.bodyFat > 70)
    ) {
      setPersonaMessage('La percentuale di grasso deve essere tra 1 e 70.');
      return;
    }

    if (
      persona.trainingDays !== null &&
      (persona.trainingDays < 0 || persona.trainingDays > 7)
    ) {
      setPersonaMessage('I giorni di allenamento devono essere tra 0 e 7.');
      return;
    }

    if (
      persona.trainingHours !== null &&
      (persona.trainingHours < 0 || persona.trainingHours > 12)
    ) {
      setPersonaMessage('Inserisci una durata di allenamento valida.');
      return;
    }

    setSavingPersona(true);
    setPersonaMessage('');

    try {
      const { error } = await supabase.auth.updateUser({
        data: { persona },
      });

      if (error) throw error;

      setPersonaMessage('Profilo personale salvato sul tuo account.');
    } catch (error) {
      console.error('Errore salvataggio PERSONA:', error);
      setPersonaMessage(
        error instanceof Error
          ? `Errore: ${error.message}`
          : 'Impossibile salvare il profilo personale.',
      );
    } finally {
      setSavingPersona(false);
    }
  }

  async function equipAvatar(avatarId: string) {
    const selectedAvatar = AVATAR_CATALOG.find(
      (avatar) => avatar.id === avatarId,
    );

    if (!selectedAvatar || workouts.length < selectedAvatar.minimum) return;

    const updatedPersona = {
      ...persona,
      equippedAvatar: avatarId,
    };

    setSavingPersona(true);
    setAvatarMessage('');

    try {
      const { error } = await supabase.auth.updateUser({
        data: { persona: updatedPersona },
      });

      if (error) throw error;

      setPersona(updatedPersona);
      setAvatarMessage(i18n.t('Avatar {{name}} equipaggiato e salvato sul tuo account.', { name: i18n.t(selectedAvatar.name) }));
    } catch (error) {
      console.error('Errore equipaggiamento avatar:', error);
      setAvatarMessage(
        error instanceof Error
          ? `Errore: ${error.message}`
          : 'Impossibile salvare la scelta dell’avatar.',
      );
    } finally {
      setSavingPersona(false);
    }
  }

  async function equipBadge(badgeId: string) {
    const selectedBadge = badges.find((badge) => badge.id === badgeId);

    if (!selectedBadge?.unlocked) return;

    const updatedPersona = {
      ...persona,
      equippedBadge: badgeId,
    };

    setPersona(updatedPersona);
    setSavingPersona(true);
    setPersonaMessage('');

    try {
      const { error } = await supabase.auth.updateUser({
        data: { persona: updatedPersona },
      });

      if (error) throw error;
      setPersonaMessage(i18n.t('Badge "{{name}}" equipaggiato.', { name: i18n.t(selectedBadge.name) }));
    } catch (error) {
      console.error('Errore equipaggiamento badge:', error);
      setPersonaMessage(
        error instanceof Error
          ? `Errore: ${error.message}`
          : 'Impossibile equipaggiare il badge.',
      );
    } finally {
      setSavingPersona(false);
    }
  }

  function startNewWorkout() {
    setEditingWorkoutId(null);
    setDraftName('');
    setDraftDate(getToday());
    setDraftExercises([]);
    setExerciseName('');
    setExerciseMuscle('Petto');
    setSessionExerciseSearch('');
    setMessage('');
    setIsCreating(true);
  }

  function startEditWorkout(workout: Workout) {
    setEditingWorkoutId(workout.id);
    setDraftName(workout.name);
    setDraftDate(workout.date);

    setDraftExercises(
      workout.exercises.map((exercise) => ({
        ...exercise,
        sets: exercise.sets.map((set) => ({ ...set })),
      })),
    );

    setExerciseName('');
    setExerciseMuscle('Petto');
    setSessionExerciseSearch('');
    setMessage('');
    setIsCreating(true);
  }

  function cancelWorkoutEditing() {
    setIsCreating(false);
    setEditingWorkoutId(null);
    setMessage('');
  }

  async function rememberPersonalExercise(name: string, muscle: string, catalogId?: string) {
    const candidate: PersonalExercise = { name: name.trim(), muscle, ...(catalogId ? { catalogId } : {}) };
    const identity = getExerciseIdentity(candidate);
    const currentLibrary = personalExerciseLibrary;
    if (currentLibrary.some((item) => getExerciseIdentity(item) === identity)) return;
    const updated = [...currentLibrary, candidate].sort((a, b) => a.name.localeCompare(b.name, 'it'));
    setPersonalExercises(updated);
    const { error } = await supabase.auth.updateUser({ data: { personalExercises: updated } });
    if (error) {
      setPersonalExercises(currentLibrary);
      throw error;
    }
  }

  function addExerciseToDraft(name: string, muscle: string, catalogId?: string) {
    const cleanName = name.trim();
    if (!cleanName) return;
    const match = catalogId
      ? EXERCISE_CATALOG.find((entry) => entry.id === catalogId)
      : EXERCISE_CATALOG.find((entry) => [entry.name, entry.nameEs, entry.nameFr].some((candidate) => normalizeExerciseName(candidate) === normalizeExerciseName(cleanName)));
    const stableCatalogId = match?.id;
    const identity = getExerciseIdentity({ name: cleanName, catalogId: stableCatalogId });
    if (draftExercises.some((exercise) => getExerciseIdentity(exercise) === identity)) {
      setMessage('Questo esercizio è già presente nella sessione.');
      return;
    }
    const resolvedMuscle = match?.group ?? muscle;
    setDraftExercises((current) => [...current, {
      id: createId(), name: cleanName, muscle: resolvedMuscle,
      ...(stableCatalogId ? { catalogId: stableCatalogId } : {}),
      sets: [{ id: createId(), weight: null, reps: 8 }],
    }]);
    void rememberPersonalExercise(cleanName, resolvedMuscle, stableCatalogId).catch((error) => {
      console.error('Errore salvataggio libreria esercizi:', error);
      setMessage('Esercizio aggiunto, ma non salvato online. Controlla la connessione e riprova.');
    });
    setExerciseName('');
    setSessionExerciseSearch('');
    setMessage('');
  }

  function addExercise() {
    if (!exerciseName.trim()) {
      setMessage('Inserisci il nome dell’esercizio prima di aggiungerlo.');
      return;
    }
    addExerciseToDraft(exerciseName, exerciseMuscle);
  }

  async function savePersonalExercise(exercise: PersonalExercise) {
    await rememberPersonalExercise(exercise.name, exercise.muscle, exercise.catalogId);
  }

  function startPlanBuilder() {
    setIsCreating(false);
    setEditingWorkoutId(null);
    setIsCreatingPlan(true);
    setPlanMessage('');
    setMessage('');
  }

  function cancelPlanBuilder() {
    setIsCreatingPlan(false);
  }

  async function saveTrainingPlan(plan: WorkoutPlan) {
    setSavingPlan(true);
    setPlanMessage('');
    try {
      const { error } = await supabase.auth.updateUser({ data: { trainingPlan: plan } });
      if (error) throw error;
      setTrainingPlan(plan);
      setIsCreatingPlan(false);
      setPlanMessage('Scheda settimanale salvata nel tuo account.');
    } catch (error) {
      const detail = error instanceof Error ? error.message : 'Impossibile salvare la scheda.';
      setPlanMessage(detail);
      throw new Error(detail);
    } finally {
      setSavingPlan(false);
    }
  }

  function addSet(exerciseId: string) {
    setDraftExercises((current) =>
      current.map((exercise) => {
        if (exercise.id !== exerciseId) return exercise;

        const lastSet = exercise.sets[exercise.sets.length - 1];

        return {
          ...exercise,
          sets: [
            ...exercise.sets,
            {
              id: createId(),
              weight: lastSet?.weight ?? null,
              reps: lastSet?.reps ?? 8,
            },
          ],
        };
      }),
    );
  }

  function updateSet(
    exerciseId: string,
    setId: string,
    field: 'weight' | 'reps',
    value: string,
  ) {
    const parsedValue = value.trim() === '' ? null : Number(value);

    const numberValue =
      parsedValue === null
        ? null
        : Number.isFinite(parsedValue)
          ? Math.max(0, parsedValue)
          : null;

    setDraftExercises((current) =>
      current.map((exercise) =>
        exercise.id !== exerciseId
          ? exercise
          : {
              ...exercise,
              sets: exercise.sets.map((set) =>
                set.id === setId
                  ? { ...set, [field]: numberValue }
                  : set,
              ),
            },
      ),
    );
  }

  function removeSet(exerciseId: string, setId: string) {
    setDraftExercises((current) =>
      current.map((exercise) =>
        exercise.id !== exerciseId || exercise.sets.length <= 1
          ? exercise
          : {
              ...exercise,
              sets: exercise.sets.filter((set) => set.id !== setId),
            },
      ),
    );
  }

  function removeExercise(exerciseId: string) {
    setDraftExercises((current) =>
      current.filter((exercise) => exercise.id !== exerciseId),
    );
  }

  async function saveWorkout(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (loadingWorkouts) {
      setMessage('Attendi il completamento della sincronizzazione.');
      return;
    }

    if (draftExercises.length === 0) {
      setMessage('Aggiungi almeno un esercizio prima di salvare.');
      return;
    }

    setSavingWorkout(true);
    setMessage('');

    const workoutId = editingWorkoutId ?? createId();

    const updatedWorkout: Workout = {
      id: workoutId,
      name: draftName.trim() || 'Allenamento',
      date: draftDate,
      exercises: draftExercises,
    };

    try {
      const payload = toDbWorkout(updatedWorkout, userId);

      if (editingWorkoutId) {
        const { data, error } = await supabase
          .from('workouts')
          .update(payload)
          .eq('id', editingWorkoutId)
          .eq('user_id', userId)
          .select('id')
          .maybeSingle();

        if (error) throw error;

        if (!data) {
          throw new Error(
            'L’allenamento non è stato trovato oppure non è accessibile al tuo account.',
          );
        }
      } else {
        const { error } = await supabase
          .from('workouts')
          .insert(payload);

        if (error) throw error;
      }

      setWorkouts((current) =>
        (
          editingWorkoutId
            ? current.map((workout) =>
                workout.id === workoutId ? updatedWorkout : workout,
              )
            : [updatedWorkout, ...current]
        ).sort((a, b) => b.date.localeCompare(a.date)),
      );

      setIsCreating(false);
      setEditingWorkoutId(null);
      setMessage(
        editingWorkoutId
          ? 'Allenamento aggiornato e sincronizzato online.'
          : 'Allenamento salvato e sincronizzato online.',
      );
    } catch (error) {
      console.error('Errore salvataggio allenamento:', error);

      setMessage(
        error instanceof Error
          ? `Errore di salvataggio: ${error.message}`
          : 'Impossibile salvare l’allenamento.',
      );
    } finally {
      setSavingWorkout(false);
    }
  }

  async function deleteWorkout(workoutId: string) {
    if (
      !window.confirm(
        'Vuoi davvero eliminare questo allenamento? Questa operazione non può essere annullata.',
      )
    ) {
      return;
    }

    try {
      const { error } = await supabase
        .from('workouts')
        .delete()
        .eq('id', workoutId)
        .eq('user_id', userId);

      if (error) throw error;

      setWorkouts((current) =>
        current.filter((workout) => workout.id !== workoutId),
      );

      setMessage('Allenamento eliminato dal database.');
    } catch (error) {
      console.error('Errore eliminazione allenamento:', error);

      setMessage(
        error instanceof Error
          ? `Errore di eliminazione: ${error.message}`
          : 'Impossibile eliminare l’allenamento.',
      );
    }
  }

  function changePage(page: string) {
    if (isCreating) {
      const confirmed = window.confirm(
        'Stai modificando una sessione. Vuoi uscire senza salvare le modifiche?',
      );

      if (!confirmed) return;
    }

    setActivePage(page);
    setIsCreating(false);
    setEditingWorkoutId(null);
    setMessage('');
  }

  async function handleSignOut() {
    const { error } = await supabase.auth.signOut();

    if (error) {
      setMessage(i18n.t('Errore durante la disconnessione: {{message}}', { message: error.message }));
    }
  }

  const profileIsComplete =
    persona.heightCm !== null &&
    persona.age !== null &&
    persona.sex !== '' &&
    persona.weightKg !== null &&
    persona.trainingDays !== null &&
    persona.trainingHours !== null &&
    persona.goal !== '';

  let personalAdvice =
    'Completa i tuoi dati personali per ricevere un’indicazione più utile sul tuo percorso.';

  if (profileIsComplete) {
    if (workouts.length === 0) {
      personalAdvice =
        'Registra il primo allenamento. Senza uno storico non è possibile valutare la tua attività reale.';
    } else if (
      persona.trainingDays !== null &&
      averageWeeklyWorkouts < persona.trainingDays * 0.6
    ) {
      personalAdvice =
        'Nelle ultime quattro settimane hai registrato meno sessioni rispetto alla frequenza che hai indicato. Prima di aumentare il volume, lavora sulla regolarità.';
    } else if (persona.goal === 'ipertrofia') {
      personalAdvice =
        'Per l’ipertrofia, monitora nel tempo carichi, ripetizioni e volume per esercizio. Cerca progressi misurabili mantenendo una tecnica solida.';
    } else if (persona.goal === 'dimagrimento') {
      personalAdvice =
        'Per il dimagrimento, mantieni un allenamento di forza regolare e valuta i cambiamenti del peso nel tempo, non sulla base di una singola misurazione.';
    } else if (persona.goal === 'mantenimento') {
      personalAdvice =
        'Per il mantenimento, punta alla continuità. Usa i carichi e il volume registrati per verificare che la tua prestazione resti stabile.';
    } else {
      personalAdvice =
        'Per la ricomposizione corporea, osserva insieme peso, misure corporee e andamento della forza. Il solo peso non descrive tutta la situazione.';
    }
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark brand-avatar-mark">
            <img
              src={`/avatars/${currentAvatar.id}.webp`}
              alt={`Avatar ${t(currentAvatar.name)}`}
            />
          </div>
          <div>
            <div className="brand-name">OVERGEAR</div>
            <div className="brand-subtitle">{t("TRAINING SYSTEM")}</div>
            <img
              className="brand-signature"
              src="/signature.png"
              alt="Simone Ferretti"
            />
          </div>
        </div>

        <div className="nav-label">{t("MENU PRINCIPALE")}</div>

        <nav className="navigation">
          {navigation.map((item) => (
            <button
              key={item.label}
              className={`nav-item ${
                activePage === item.label ? 'active' : ''
              }`}
              onClick={() => changePage(item.label)}
            >
              <span className="nav-icon">{item.icon}</span>
              {t(item.label)}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-line" />
          <div className="version">{t("OVERGEAR · VERSION 1.0")}</div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="breadcrumb">
            OVERGEAR <span>/</span> {t(activePage).toUpperCase()}
          </div>

          <div className="topbar-actions">
          <label className="language-control">
            <span>{t('language')}</span>
            <select
              className="language-select"
              aria-label={t('Seleziona lingua')}
              value={i18n.resolvedLanguage?.split('-')[0] ?? 'it'}
              onChange={(event) => {
                const language = event.target.value;
                void i18n.changeLanguage(language);
                try {
                  localStorage.setItem('overgear-language', language);
                } catch (error) {
                  console.warn('Impossibile salvare la lingua:', error);
                }
              }}
            >
              <option value="it">🇮🇹 {t('italian')}</option>
              <option value="es">🇪🇸 {t('spanish')}</option>
              <option value="fr">🇫🇷 {t('french')}</option>
            </select>
          </label>

            <div className="account-chip">
              <div className="account-avatar">
                <img
                  src={`/avatars/${currentAvatar.id}.webp`}
                  alt={`Avatar ${t(currentAvatar.name)}`}
                />
              </div>

              <div className="account-info">
                <div className="account-info-line">
                  <strong>
                    {profileLoading && !username
                      ? t('Caricamento...')
                      : `@${username || 'account'}`}
                  </strong>
                  <span className={`account-info-league league-${currentLeague.theme}`} >
                    <LeagueEmblem theme={currentLeague.theme} short={currentLeague.short} size={19} />
                    {t(currentLeague.title)}
                  </span>
                </div>
                <span>{t('ACCOUNT PERSONALE')}</span>
              </div>
            </div>

            <div className="status">
              <span className="status-dot" />
              {loadingWorkouts
                ? t('SYNC...')
                : cloudError
                  ? t('SYNC ERROR')
                  : t('CLOUD SYNC')}
            </div>

            <button
              type="button"
              className="signout-button"
              onClick={() => void handleSignOut()}
            >{t("ESCI")}</button>
          </div>
        </header>

        {loadingWorkouts && (
          <div className="notice">{t("Sincronizzazione del tuo storico con il database...")}</div>
        )}

        {cloudError && <div className="notice">{cloudError}</div>}

        {activePage === 'Panoramica' && (
          <div className="dashboard">
            <section className="welcome">
              <div className="eyebrow">
                <span />{' '}{t("YOUR TRAINING. YOUR RULES.")}</div>

              <h1>{t("BUILD YOUR")}<br />
                <span>{t("STRONGER SELF.")}</span>
              </h1>

              <p>{t("Ogni sessione è un passo avanti.")}<br />{t("Misura i progressi. Costruisci il tuo potenziale.")}</p>

              <button
                className="primary-button"
                onClick={() => {
                  setActivePage('Allenamenti');
                  startNewWorkout();
                }}
              >
                <span>+</span>{' '}{t("NUOVO ALLENAMENTO")}</button>

              <div className="hero-index">{t("01 — TRAINING OVER EVERYTHING")}</div>
            </section>

            <section className="section">
              <div className="section-heading">
                <div>
                  <div className="eyebrow">{t("YOUR PERFORMANCE")}</div>
                  <h2>{t("Il tuo spazio")}</h2>
                </div>
                <div className="section-tag">{t("OVERVIEW / 01")}</div>
              </div>

              <div className="stats-grid">
                <div className="stat-card workout-rank-card">
                  <div className="rank-stat-heading">
                    <div className="stat-label">{t("ALLENAMENTI")}</div>
                    <span className="rank-level">{t("LEVEL")}{' '}{rank.level}</span>
                    <span className={`home-league league-${currentLeague.theme}`}>
                      <LeagueEmblem theme={currentLeague.theme} short={currentLeague.short} size={17} />
                      {t(currentLeague.title)}
                    </span>
                  </div>

                  <div className="workout-rank-main">
                    <div>
                      <div className="stat-value">
                        {loadingWorkouts
                          ? '—'
                          : String(workouts.length).padStart(2, '0')}
                      </div>
                      <div className="stat-description">{t("Sessioni registrate")}</div>
                    </div>

                    <div className="rank-emblem-wrap">
                      <RankEmblem rank={rank.key} />
                      <span>{t(rank.name).toUpperCase()}</span>
                    </div>
                  </div>

                  <div className="rank-progress-copy">
                    <span>
                      {rank.nextName
                        ? `${t('PROSSIMO RANGO')} · ${t(rank.nextName).toUpperCase()}`
                        : t('RANGO MASSIMO RAGGIUNTO')}
                    </span>
                    <strong>
                      {rank.nextName
                        ? `${rank.remaining} ${
                            rank.remaining === 1 ? t('SESSIONE') : t('SESSIONI')
                          }`
                        : 'MAX'}
                    </strong>
                  </div>

                  <div className="rank-progress-track">
                    <div
                      className="rank-progress-fill"
                      style={{ width: `${rank.progress}%` }}
                    />
                  </div>
                </div>

                <div className="stat-card">
                  <div className="stat-label">{t("ESERCIZI")}</div>
                  <div className="stat-value">
                    {loadingWorkouts
                      ? '—'
                      : String(uniqueExercises).padStart(2, '0')}
                  </div>
                  <div className="stat-description">{t("Nel tuo archivio")}</div>
                </div>

                <div className="stat-card">
                  <div className="stat-label">{t("VOLUME TOTALE")}</div>
                  <div className="stat-value">
                    {loadingWorkouts
                      ? '—'
                      : workouts.length
                        ? formatNumber(totalVolume)
                        : '—'}
                  </div>
                  <div className="stat-description">{t("Kg movimentati")}</div>
                </div>

                <div className="stat-card">
                  <div className="stat-label">{t("SERIE TOTALI")}</div>
                  <div className="stat-value">
                    {loadingWorkouts
                      ? '—'
                      : String(totalSets).padStart(2, '0')}
                  </div>
                  <div className="stat-description">{t("Serie registrate")}</div>
                </div>

                <div className="stat-card streak-stat-card">
                  <div className="stat-label">{t("STREAK ATTUALE")}</div>
                  <div className="stat-value">
                    {loadingWorkouts ? '—' : `${streak.current} G`}
                  </div>
                  <div className="stat-description">
                    {loadingWorkouts ? 'Calcolo in corso...' : streak.message}
                  </div>
                  <div className="stat-description">{t("RECORD PERSONALE ·")}{' '}{loadingWorkouts ? '—' : `${streak.best} G`}
                  </div>
                </div>
              </div>
            </section>

            <section className="bottom-grid">
              <div className="content-card program-card">
                <div className="card-topline">
                  <span>{t("01 / PROGRAMMA")}</span>
                  <span className="empty-tag">{t("IN SVILUPPO")}</span>
                </div>
                <h3>{t("Il tuo prossimo livello.")}</h3>
                <p>{t("Registra le tue sessioni e inizia a costruire il tuo storico di allenamento.")}</p>
                <button
                  className="text-button"
                  onClick={() => {
                    setActivePage('Allenamenti');
                    startNewWorkout();
                  }}
                >{t("CREA ALLENAMENTO")}{' '}<span>↗</span>
                </button>
              </div>

              <div className="content-card activity-card">
                <div className="card-topline">
                  <span>{t("02 / ATTIVITÀ")}</span>
                  <span className="empty-tag">{t("RECENTE")}</span>
                </div>
                <h3>{t("Le tue sessioni.")}</h3>

                {loadingWorkouts ? (
                  <div className="empty-state">
                    <p>{t("Caricamento dello storico...")}</p>
                  </div>
                ) : workouts.length === 0 ? (
                  <div className="empty-state">
                    <div className="empty-symbol">＋</div>
                    <p>{t("Ancora nessuna sessione registrata.")}</p>
                    <span>{t("I tuoi progressi appariranno qui.")}</span>
                  </div>
                ) : (
                  <div className="recent-workouts">
                    {workouts.slice(0, 3).map((workout) => (
                      <div className="recent-workout" key={workout.id}>
                        <div>
                          <strong>{workout.name}</strong>
                          <span>{formatDate(workout.date)}</span>
                        </div>
                        <b>{formatNumber(workoutVolume(workout))}{' '}{t("kg")}</b>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </section>
          </div>
        )}

        {activePage === 'Allenamenti' && (
          <div className="workout-page">
            <div className="page-heading">
              <div>
                <div className="eyebrow">{t("TRAINING MANAGEMENT")}</div>
                <h1>{t("Allenamenti")}<span>.</span></h1>
                <p>{t("Registra ogni sessione. Misura ogni progresso.")}</p>
              </div>

              {!isCreating && !isCreatingPlan && (
                <div className="workout-heading-actions">
                  <button type="button" className="secondary-button" onClick={startPlanBuilder}>
                    {trainingPlan ? 'MODIFICA SCHEDA' : 'GENERA SCHEDA'}
                  </button>
                  <button type="button" className="primary-button" onClick={startNewWorkout} disabled={loadingWorkouts}>
                    <span>+</span>{' '}{t("NUOVA SESSIONE")}
                  </button>
                </div>
              )}
            </div>

            {message && <div className="notice">{t(message)}</div>}
            {planMessage && !isCreatingPlan && <div className="notice">{t(planMessage)}</div>}

            {trainingPlan && !isCreating && !isCreatingPlan && (
              <section className="active-plan-card">
                <div><span className="form-index">PROGRAMMA ATTIVO</span><h2>{trainingPlan.frequency} giorni / settimana</h2><p>{goalLabels[trainingPlan.goal]} · Focus: {trainingPlan.focus === 'Equilibrato' ? 'equilibrato' : trainingPlan.focus}</p></div>
                <button type="button" className="secondary-button" onClick={startPlanBuilder}>MODIFICA SCHEDA</button>
              </section>
            )}

            {loadingWorkouts ? (
              <div className="history-empty">
                <p>{t("Caricamento degli allenamenti dal cloud...")}</p>
              </div>
            ) : isCreatingPlan ? (
              <WorkoutPlanBuilder
                goal={persona.goal}
                initialPlan={trainingPlan}
                personalExercises={personalExercisesForPlan}
                workouts={workouts}
                onRememberExercise={savePersonalExercise}
                onSave={saveTrainingPlan}
                onCancel={cancelPlanBuilder}
                onGoToPersona={() => { setIsCreatingPlan(false); setActivePage('Persona'); }}
                saving={savingPlan}
                saveError={planMessage}
              />
            ) : isCreating ? (
              <form className="workout-form" onSubmit={saveWorkout}>
                <div className="form-section-heading">
                  <div>
                    <span className="form-index">
                      {editingWorkoutId
                        ? 'MODIFICA / SESSIONE'
                        : '01 / SESSIONE'}
                    </span>
                    <h2>
                      {editingWorkoutId
                        ? 'Modifica allenamento'
                        : 'Nuovo allenamento'}
                    </h2>
                  </div>

                  <button
                    type="button"
                    className="cancel-button"
                    onClick={cancelWorkoutEditing}
                    disabled={savingWorkout}
                  >{t("ANNULLA")}</button>
                </div>

                <div className="field-grid">
                  <label className="field">
                    <span>{t("NOME ALLENAMENTO")}</span>
                    <input
                      value={draftName}
                      onChange={(event) => setDraftName(event.target.value)}
                      placeholder={t('Es. Petto e tricipiti')}
                      maxLength={60}
                    />
                  </label>

                  <label className="field">
                    <span>{t("DATA")}</span>
                    <input
                      type="date"
                      value={draftDate}
                      onChange={(event) => setDraftDate(event.target.value)}
                      required
                    />
                  </label>
                </div>

                <div className="form-divider" />

                <div className="form-section-heading exercise-heading">
                  <div>
                    <span className="form-index">{t("02 / ESERCIZI")}</span>
                    <h2>{t("Composizione della sessione")}</h2>
                  </div>
                  <span className="exercise-count">
                    {draftExercises.length}{' '}{t("ESERCIZI")}</span>
                </div>

                {personalExerciseLibrary.length > 0 && (
                  <section className="personal-exercise-suggestions">
                    <span className="form-index">I TUOI ESERCIZI SALVATI</span>
                    <div className="personal-exercise-chip-list">
                      {personalExerciseLibrary.slice(0, 12).map((exercise) => {
                        const added = draftExercises.some((item) => getExerciseIdentity(item) === getExerciseIdentity(exercise));
                        return <button type="button" key={getExerciseIdentity(exercise)} disabled={added} onClick={() => addExerciseToDraft(exercise.name, exercise.muscle, exercise.catalogId)}>{exercise.name}{added ? ' · AGGIUNTO' : ' +'}</button>;
                      })}
                    </div>
                  </section>
                )}

                {draftExercises.length === 0 ? (
                  <div className="form-empty-state">
                    <span>＋</span>
                    <p>{t("Nessun esercizio aggiunto.")}</p>
                    <small>{t("Inserisci il primo esercizio per iniziare la sessione.")}</small>
                  </div>
                ) : (
                  <div className="draft-exercises">
                    {draftExercises.map((exercise, exerciseIndex) => (
                      <div className="draft-exercise" key={exercise.id}>
                        <div className="draft-exercise-header">
                          <div>
                            <span className="exercise-number">{t("EXERCISE")}{' '}
                              {String(exerciseIndex + 1).padStart(2, '0')}
                            </span>
                            <h3>{exercise.name}</h3>
                            <span className="muscle-label">
                              {t(exercise.muscle)}
                            </span>
                          </div>

                          <button
                            type="button"
                            className="remove-button"
                            onClick={() => removeExercise(exercise.id)}
                          >{t("RIMUOVI")}</button>
                        </div>

                        <div className="set-table">
                          <div className="set-row set-header">
                            <span>{t("SERIE")}</span>
                            <span>{t("PESO (KG)")}</span>
                            <span>{t("RIPETIZIONI")}</span>
                            <span />
                          </div>

                          {exercise.sets.map((set, setIndex) => (
                            <div className="set-row" key={set.id}>
                              <span className="set-number">
                                {String(setIndex + 1).padStart(2, '0')}
                              </span>

                              <input
                                type="number"
                                min="0"
                                step="0.5"
                                value={set.weight ?? ''}
                                aria-label={t('Peso serie {{index}}', { index: setIndex + 1 })}
                                onFocus={(event) =>
                                  event.currentTarget.select()
                                }
                                onChange={(event) =>
                                  updateSet(
                                    exercise.id,
                                    set.id,
                                    'weight',
                                    event.target.value,
                                  )
                                }
                              />

                              <input
                                type="number"
                                min="0"
                                step="1"
                                value={set.reps ?? ''}
                                aria-label={t('Ripetizioni serie {{index}}', { index: setIndex + 1 })}
                                onFocus={(event) =>
                                  event.currentTarget.select()
                                }
                                onChange={(event) =>
                                  updateSet(
                                    exercise.id,
                                    set.id,
                                    'reps',
                                    event.target.value,
                                  )
                                }
                              />

                              <button
                                type="button"
                                className="remove-set-button"
                                disabled={exercise.sets.length === 1}
                                onClick={() =>
                                  removeSet(exercise.id, set.id)
                                }
                                aria-label={t('Rimuovi serie')}
                              >
                                ×
                              </button>
                            </div>
                          ))}
                        </div>

                        <button
                          type="button"
                          className="add-set-button"
                          onClick={() => addSet(exercise.id)}
                        >{t("+ AGGIUNGI SERIE")}</button>
                        <ExerciseProgressChart
                          exerciseName={exercise.name}
                          catalogId={exercise.catalogId}
                          workouts={workouts}
                          currentSets={exercise.sets}
                          currentDate={draftDate}
                          excludeWorkoutId={editingWorkoutId}
                        />
                      </div>
                    ))}
                  </div>
                )}

                <div className="form-divider" />

                <div className="form-section-heading exercise-heading">
                  <div>
                    <span className="form-index">{t("03 / NUOVO ESERCIZIO")}</span>
                    <h2>{t("Aggiungi un altro esercizio")}</h2>
                  </div>
                </div>

                <div className="add-exercise-row">
                  <label className="field exercise-name-field">
                    <span>{t("NOME ESERCIZIO")}</span>
                    <input
                      value={exerciseName}
                      onChange={(event) => { setExerciseName(event.target.value); setSessionExerciseSearch(event.target.value); }}
                      list="overgear-personal-exercise-names"
                      onKeyDown={(event) => {
                        if (event.key === 'Enter') {
                          event.preventDefault();
                          addExercise();
                        }
                      }}
                      placeholder={t('Es. Panca piana bilanciere')}
                      maxLength={70}
                    />
                    <datalist id="overgear-personal-exercise-names">
                      {personalExerciseLibrary.map((exercise) => <option key={getExerciseIdentity(exercise)} value={exercise.name} />)}
                    </datalist>
                    {sessionExerciseSearch.trim() && sessionCatalogResults.length > 0 && (
                      <div className="personal-exercise-autocomplete">
                        {sessionCatalogResults.slice(0, 5).map((entry) => (
                          <button type="button" key={entry.id} onClick={() => addExerciseToDraft(language === 'es' ? entry.nameEs : language === 'fr' ? entry.nameFr : entry.name, entry.group, entry.id)}>{language === 'es' ? entry.nameEs : language === 'fr' ? entry.nameFr : entry.name}</button>
                        ))}
                      </div>
                    )}
                  </label>

                  <label className="field muscle-field">
                    <span>{t("GRUPPO MUSCOLARE")}</span>
                    <select
                      value={exerciseMuscle}
                      onChange={(event) =>
                        setExerciseMuscle(event.target.value)
                      }
                    >
                      {muscleGroups.map((muscle) => (
                        <option key={muscle} value={muscle}>
                          {t(muscle)}
                        </option>
                      ))}
                    </select>
                  </label>

                  <button
                    type="button"
                    className="secondary-button add-exercise-button"
                    onClick={addExercise}
                  >{t("+ AGGIUNGI")}</button>
                </div>

                <div className="form-actions">
                  <span>{draftExercises.length}{' '}{t("esercizi nella sessione")}</span>
                  <button
                    type="submit"
                    className="primary-button"
                    disabled={savingWorkout}
                  >
                    {savingWorkout
                      ? 'SALVATAGGIO...'
                      : editingWorkoutId
                        ? 'AGGIORNA ALLENAMENTO'
                        : 'SALVA ALLENAMENTO'}{' '}
                    <span>↗</span>
                  </button>
                </div>
              </form>
            ) : (
              <section className="workout-history">
                <div className="history-heading">
                  <div>
                    <span className="form-index">{t("01 / ARCHIVIO")}</span>
                    <h2>{t("Storico sessioni")}</h2>
                  </div>
                  <span className="exercise-count">
                    {workouts.length}{' '}{t("SESSIONI")}</span>
                </div>

                {workouts.length === 0 ? (
                  <div className="history-empty">
                    <div className="empty-symbol">＋</div>
                    <h3>{t("Il tuo storico inizia qui.")}</h3>
                    <p>{t("Non hai ancora registrato allenamenti. Crea la tua prima sessione per iniziare.")}</p>
                    <button
                      className="primary-button"
                      onClick={startNewWorkout}
                    >
                      <span>+</span>{' '}{t("CREA PRIMO ALLENAMENTO")}</button>
                  </div>
                ) : (
                  <div className="workout-list">
                    {workouts.map((workout) => {
                      const numberOfSets = workout.exercises.reduce(
                        (total, exercise) =>
                          total + exercise.sets.length,
                        0,
                      );

                      return (
                        <article
                          className="workout-history-card"
                          key={workout.id}
                        >
                          <div className="history-card-top">
                            <div>
                              <span className="form-index">
                                {formatDate(workout.date)}
                              </span>
                              <h3>{workout.name}</h3>
                            </div>

                            <div className="history-card-actions">
                              <button
                                type="button"
                                className="edit-button"
                                onClick={() => startEditWorkout(workout)}
                              >{t("MODIFICA")}</button>
                              <button
                                type="button"
                                className="remove-button"
                                onClick={() =>
                                  void deleteWorkout(workout.id)
                                }
                              >{t("ELIMINA")}</button>
                            </div>
                          </div>

                          <div className="history-metrics">
                            <div>
                              <strong>{workout.exercises.length}</strong>
                              <span>{t("ESERCIZI")}</span>
                            </div>
                            <div>
                              <strong>{numberOfSets}</strong>
                              <span>{t("SERIE")}</span>
                            </div>
                            <div>
                              <strong>
                                {formatNumber(workoutVolume(workout))}{' '}{t("kg")}</strong>
                              <span>{t("VOLUME")}</span>
                            </div>
                          </div>

                          <div className="history-exercises">
                            {workout.exercises.map((exercise) => (
                              <div
                                className="history-exercise-item"
                                key={exercise.id}
                              >
                                <div className="history-exercise-heading">
                                  <span>{exercise.name}</span>
                                  <small>
                                    {t(exercise.muscle)} · {exercise.sets.length}{' '}{t("serie")}</small>
                                </div>

                                <div className="history-set-details">
                                  {exercise.sets.map((set, setIndex) => (
                                    <div
                                      className="history-set-detail"
                                      key={set.id}
                                    >
                                      <span className="history-set-label">{t("SERIE")}{' '}
                                        {String(setIndex + 1).padStart(2, '0')}
                                      </span>
                                      <strong>
                                        {set.weight === null
                                          ? '—'
                                          : formatNumber(set.weight)}{' '}{t("kg")}</strong>
                                      <span>×</span>
                                      <strong>{set.reps ?? '—'}</strong>
                                      <span className="history-reps-label">{t("rip.")}</span>
                                    </div>
                                  ))}
                                </div>

                                <div className="history-exercise-volume">{t("VOLUME ESERCIZIO:")}<strong>
                                    {formatNumber(
                                      exercise.sets.reduce(
                                        (total, set) =>
                                          total +
                                          (set.weight ?? 0) * (set.reps ?? 0),
                                        0,
                                      ),
                                    )}{' '}{t("kg")}</strong>
                                </div>
                              </div>
                            ))}
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}
              </section>
            )}
          </div>
        )}

        {activePage === 'Esercizi' && (
          <div className="workout-page exercise-library-page">
            <div className="page-heading">
              <div>
                <div className="eyebrow">{t("EXERCISE LIBRARY")}</div>
                <h1>
                  {t('Esercizi')}<span>.</span>
                </h1>
                <p>{t('Archivio consultabile di esercizi, gruppi muscolari e tecnica esecutiva.')}</p>
              </div>
              <div className="exercise-total-count">
                <strong>{EXERCISE_CATALOG.length}</strong>
                <span>{t('ESERCIZI CATALOGATI')}</span>
              </div>
            </div>

            <section className="exercise-library-toolbar">
              <label className="exercise-search-field">
                <span aria-hidden="true">⌕</span>
                <input
                  type="search"
                  value={exerciseSearch}
                  onChange={(event) => setExerciseSearch(event.target.value)}
                  placeholder={t('Cerca esercizio, muscolo o attrezzatura...')}
                  aria-label={t('Cerca nel catalogo')}
                />
              </label>
              <label className="exercise-equipment-field">
                <span>{t('ATTREZZATURA')}</span>
                <select
                  value={exerciseEquipmentFilter}
                  onChange={(event) => setExerciseEquipmentFilter(event.target.value)}
                >
                  <option value="Tutte">{t('Tutte le attrezzature')}</option>
                  {equipmentOptions.map((equipment) => (
                    <option key={equipment} value={equipment}>{t(equipment)}</option>
                  ))}
                </select>
              </label>
            </section>

            <div className="exercise-category-filters" aria-label={t('Filtra per gruppo muscolare')}>
              <button
                type="button"
                className={exerciseGroupFilter === 'Tutti' ? 'active' : ''}
                onClick={() => setExerciseGroupFilter('Tutti')}
              >
                {t('Tutti')}
              </button>
              {EXERCISE_GROUPS.map((group) => (
                <button
                  type="button"
                  key={group}
                  className={exerciseGroupFilter === group ? 'active' : ''}
                  onClick={() => setExerciseGroupFilter(group)}
                >
                  {t(group)}
                </button>
              ))}
            </div>

            <div className="exercise-library-layout">
              <section className="exercise-results-panel">
                <div className="exercise-results-heading">
                  <span>{t('RISULTATI')}</span>
                  <strong>{filteredExercises.length} / {EXERCISE_CATALOG.length}</strong>
                </div>
                {filteredExercises.length === 0 ? (
                  <div className="exercise-empty-state">
                    <strong>{t('Nessun esercizio trovato')}</strong>
                    <p>{t('Modifica la ricerca o rimuovi uno dei filtri.')}</p>
                  </div>
                ) : (
                  <div className="exercise-results-grid">
                    {filteredExercises.map((item) => {
                      const itemName = language === 'es' ? item.nameEs : language === 'fr' ? item.nameFr : item.name;
                      const selected = selectedExercise?.id === item.id;
                      return (
                        <button
                          type="button"
                          key={item.id}
                          className={`exercise-result-card ${selected ? 'selected' : ''}`}
                          onClick={() => setSelectedExerciseId(item.id)}
                        >
                          <span className={`exercise-card-muscle-dot muscle-${item.focus}`} />
                          <span className="exercise-card-copy">
                            <strong>{itemName}</strong>
                            <small>{t(item.group)} · {t(item.equipment)}</small>
                          </span>
                          <span className="exercise-card-arrow">›</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </section>

              {selectedExercise && selectedExerciseGuide && (
                <aside className="exercise-detail-panel">
                  <div className="exercise-detail-heading">
                    <div>
                      <span className="form-index">{t(selectedExercise.group).toUpperCase()}</span>
                      <h2>{language === 'es' ? selectedExercise.nameEs : language === 'fr' ? selectedExercise.nameFr : selectedExercise.name}</h2>
                      <p>{t(selectedExercise.equipment)}</p>
                    </div>
                  </div>

                  <ExerciseMuscleMap focus={selectedExercise.focus} view={selectedExercise.view} />

                  <div className="exercise-muscle-columns">
                    <div>
                      <span>{t('MUSCOLI PRINCIPALI')}</span>
                      <strong>{selectedExercise.primary.map((muscle) => t(muscle)).join(' · ')}</strong>
                    </div>
                    <div>
                      <span>{t('MUSCOLI SECONDARI')}</span>
                      <strong>{selectedExercise.secondary.map((muscle) => t(muscle)).join(' · ')}</strong>
                    </div>
                  </div>

                  <section className="exercise-guide-section">
                    <h3>{t('Descrizione')}</h3>
                    <p>{selectedExerciseGuide.summary}</p>
                    <h3>{t('Esecuzione')}</h3>
                    <ol>
                      {selectedExerciseGuide.execution.map((step, index) => (
                        <li key={`${selectedExercise.id}-step-${index}`}>{step}</li>
                      ))}
                    </ol>
                    <h3>{t('Errori comuni')}</h3>
                    <ul>
                      {selectedExerciseGuide.errors.map((error, index) => (
                        <li key={`${selectedExercise.id}-error-${index}`}>{error}</li>
                      ))}
                    </ul>
                  </section>
                  <p className="exercise-information-note">
                    {t('Le indicazioni sono generali: adatta carico e ampiezza alla tua mobilità e interrompi in caso di dolore.')}
                  </p>
                </aside>
              )}
            </div>
          </div>
        )}

        {activePage === 'Progressi' && (
          <div className="workout-page">
            <div className="page-heading">
              <div>
                <div className="eyebrow">{t("PERFORMANCE ANALYTICS")}</div>
                <h1>{t("Progressi")}<span>.</span>
                </h1>
                <p>{t("I tuoi numeri, senza supposizioni.")}</p>
              </div>
            </div>

            <div className="stats-grid progress-stats">
              <div className="stat-card">
                <div className="stat-label">{t("SESSIONI")}</div>
                <div className="stat-value">{workouts.length}</div>
                <div className="stat-description">{t("Allenamenti registrati")}</div>
              </div>
              <div className="stat-card">
                <div className="stat-label">{t("VOLUME")}</div>
                <div className="stat-value">{formatNumber(totalVolume)}</div>
                <div className="stat-description">{t("Kg movimentati")}</div>
              </div>
              <div className="stat-card">
                <div className="stat-label">{t("SERIE")}</div>
                <div className="stat-value">{totalSets}</div>
                <div className="stat-description">{t("Serie registrate")}</div>
              </div>
              <div className="stat-card">
                <div className="stat-label">{t("ESERCIZI")}</div>
                <div className="stat-value">{uniqueExercises}</div>
                <div className="stat-description">{t("Esercizi distinti")}</div>
              </div>
            </div>

            <div className="coming-soon">
              <span>{t("03 / PERFORMANCE TRACKING")}</span>
              <h2>{t("Analisi in sviluppo.")}</h2>
              <p>{t("In seguito aggiungeremo grafici dei carichi, record personali e andamento del volume nel tempo.")}</p>
            </div>
          </div>
        )}

        {activePage === 'Classifica' && (
          <div className="workout-page leaderboard-page">
            <div className="page-heading">
              <div>
                <div className="eyebrow">{t("OVERGEAR WORLD RANKING")}</div>
                <h1>{t("Classifica")}<span>.</span>
                </h1>
                <p>{t("I tre account con il maggior volume totale movimentato.")}</p>
              </div>
              <button
                type="button"
                className="leaderboard-refresh-button"
                onClick={() => setLeaderboardRefreshKey((current) => current + 1)}
                disabled={leaderboardLoading || loadingWorkouts}
              >
                {leaderboardLoading ? t('AGGIORNAMENTO...') : t('AGGIORNA CLASSIFICA')}
              </button>
            </div>

            <section className="leaderboard-panel">
              <div className="leaderboard-panel-heading">
                <div>
                  <span className="form-index">{t("GLOBAL TOP 3")}</span>
                  <h2>{t("I volumi più alti di Overgear")}</h2>
                  <p>{t("Graduatoria ordinata per volume totale movimentato (peso × ripetizioni).")}</p>
                </div>
                <span className="leaderboard-scope">{t("TUTTI GLI UTENTI")}</span>
              </div>

              {leaderboardLoading ? (
                <div className="leaderboard-state">
                  <span className="leaderboard-loader" />
                  <p>{t("Caricamento della classifica mondiale...")}</p>
                </div>
              ) : leaderboardError ? (
                <div className="leaderboard-state leaderboard-error">
                  <strong>{t("CLASSIFICA NON ANCORA DISPONIBILE")}</strong>
                  <p>{t("Per attivarla, esegui lo script")}<code>{' '}{t("supabase/get_global_leaderboard.sql")}{' '}</code>{t("nel SQL Editor del progetto Supabase e poi aggiorna la classifica.")}</p>
                  <small>{t("Dettaglio:")}{' '}{leaderboardError}</small>
                </div>
              ) : leaderboardEntries.length === 0 ? (
                <div className="leaderboard-state">
                  <p>{t("Non ci sono ancora profili con uno username disponibile.")}</p>
                </div>
              ) : (
                <div className="leaderboard-list">
                  {leaderboardEntries.map((entry, index) => (
                    <article
                      className={`leaderboard-entry leaderboard-entry-${index + 1}`}
                      key={`${entry.username}-${index}`}
                    >
                      <div className="leaderboard-place">
                        <strong>{String(index + 1).padStart(2, '0')}</strong>
                        <span>{index === 0 ? t('1° POSTO') : index === 1 ? t('2° POSTO') : t('3° POSTO')}</span>
                      </div>

                      <div className="leaderboard-user">
                        <span className="leaderboard-user-label">{t("OVERGEAR MEMBER")}</span>
                        <div className="leaderboard-user-name-row">
                          <strong>@{entry.username}</strong>
                          <span className={`leaderboard-user-league league-${getLeagueInfo(entry.totalVolume).theme}`}>
                            <LeagueEmblem theme={getLeagueInfo(entry.totalVolume).theme} short={getLeagueInfo(entry.totalVolume).short} size={19} />
                            {t(getLeagueInfo(entry.totalVolume).title)}
                          </span>
                        </div>
                        {entry.isYou && <span className="leaderboard-you">{t("TU")}</span>}
                      </div>

                      <div className="leaderboard-score">
                        <strong>{formatNumber(entry.sessions)}</strong>
                        <span>{entry.sessions === 1 ? t('SESSIONE') : t('SESSIONI')}</span>
                        <small className="leaderboard-volume">
                          {formatNumber(entry.totalVolume)}{' '}{t("KG MOVIMENTATI")}</small>
                      </div>
                    </article>
                  ))}
                </div>
              )}

              <div className="leaderboard-footnote">
                {t('La classifica è ordinata per volume totale (peso × ripetizioni). Il numero di sessioni è mostrato separatamente. Nessun indirizzo email o dato di contatto viene mostrato.')}
              </div>
            </section>

            <section className="persona-section league-collection-section">
              <div className="persona-section-heading league-collection-heading">
                <div>
                  <span className="form-index">{t("02 / LEAGUE COLLECTION")}</span>
                  <h2>{t('La bacheca delle leghe')}</h2>
                  <p>{t('Ogni serie contribuisce al volume totale. Le divisioni si sbloccano una volta raggiunta la soglia indicata.')}</p>
                </div>
                <span className="badge-counter">
                  {unlockedLeagueCount}/{leagueStages.length} {t('SBLOCCATE')}
                </span>
              </div>

              <div className="league-current-summary">
                <div className={`league-current-mark league-${currentLeague.theme}`}>
                  <LeagueEmblem theme={currentLeague.theme} short={currentLeague.short} size={39} />
                </div>
                <div className="league-current-copy">
                  <span>{t('LEGA ATTUALE')}</span>
                  <strong>{t(currentLeague.title)}</strong>
                  <small>
                    {currentLeague.nextTitle
                      ? `${formatNumber(currentLeague.remaining)} KG ${t('AL PROSSIMO LIVELLO')} · ${t(currentLeague.nextTitle).toUpperCase()}`
                      : t('LIVELLO MASSIMO RAGGIUNTO')}
                  </small>
                </div>
                <div className="league-current-volume">
                  <strong>{formatNumber(totalVolume)}</strong>
                  <span>{t('KG MOVIMENTATI')}</span>
                </div>
              </div>

              <div className="league-progress-track">
                <div className="league-progress-fill" style={{ width: `${currentLeague.progress}%` }} />
              </div>

              <div className="league-grid">
                {leagueStages.map((league) => {
                  const unlocked = totalVolume >= league.minimum;
                  const isCurrent = currentLeague.id === league.id;
                  return (
                    <div
                      key={league.id}
                      className={`league-option ${unlocked ? 'unlocked' : 'locked'} league-${league.theme} ${isCurrent ? 'current' : ''}`}
                    >
                      <span className="league-stage-mark">
                        {unlocked
                          ? <LeagueEmblem theme={league.theme} short={league.short} size={32} />
                          : <span className="league-lock" aria-label={t('Bloccata')}>🔒</span>}
                      </span>
                      <strong>{t(league.title)}</strong>
                      <small>
                        {isCurrent
                          ? t('LEGA ATTUALE')
                          : unlocked
                            ? t('SBLOCCATA')
                            : `${formatNumber(league.minimum)} KG`}
                      </small>
                    </div>
                  );
                })}
              </div>
            </section>
          </div>
        )}

        {activePage === 'Persona' && (
          <div className="workout-page persona-page">
            <div className="page-heading">
              <div>
                <div className="eyebrow">{t("YOUR PERSONAL PROFILE")}</div>
                <h1>{t("Persona")}<span>.</span>
                </h1>
                <p>{t("I tuoi dati, il tuo percorso, i tuoi obiettivi.")}</p>
              </div>
              <div className="persona-status">
                <span className="status-dot" />{t("PROFILO ACCOUNT")}</div>
            </div>

            <section className="persona-identity">
              <div className="persona-avatar">
                <img
                  src={`/avatars/${currentAvatar.id}.webp`}
                  alt={`Avatar ${t(currentAvatar.name)}`}
                />
                <span className="persona-avatar-level">{t("LEVEL")}{' '}{rank.level}
                </span>
              </div>

              <div className="persona-identity-info">
                <span className="form-index">{t("OVERGEAR MEMBER")}</span>
                <h2>@{username || 'account'}</h2>
                <p>
                  {equippedBadge
                    ? `${t('BADGE EQUIPAGGIATO')} · ${t(equippedBadge.name).toUpperCase()}`
                    : t('NESSUN BADGE EQUIPAGGIATO')}
                </p>
              </div>

              <div className="persona-rank">
                <span>{t("RANGO ATTUALE")}</span>
                <strong>{t(rank.name).toUpperCase()}</strong>
                <small>
                  {rank.nextName
                    ? `${rank.remaining} ${t('sessioni al prossimo livello')}`
                    : t('Livello massimo')}
                </small>
              </div>
            </section>

            <section className="persona-section avatar-collection-section">
              <div className="persona-section-heading avatar-collection-heading">
                <div>
                  <span className="form-index">{t("01 / AVATAR COLLECTION")}</span>
                  <h2>{t("La tua collezione")}</h2>
                  <p>{t("Seleziona un avatar sbloccato. Gli altri restano visibili e si aprono man mano che registri nuovi allenamenti.")}</p>
                </div>
                <span className="badge-counter">
                  {unlockedAvatarCount}/{AVATAR_CATALOG.length}{' '}{t("SBLOCCATI")}</span>
              </div>

              <div className="avatar-current-summary">
                <img
                  src={`/avatars/${currentAvatar.id}.webp`}
                  alt=""
                />
                <div>
                  <span>{t("AVATAR EQUIPAGGIATO")}</span>
                  <strong>{t(currentAvatar.name)}</strong>
                  <small>
                    {workouts.length}{' '}{t("sessioni registrate · prossimo sblocco:")}{' '}
                    {t(AVATAR_CATALOG.find((avatar) => workouts.length < avatar.minimum)?.name ?? 'completati tutti')}
                  </small>
                </div>
                <span className="avatar-current-tag">{t("IN USO")}</span>
              </div>

              {avatarMessage && (
                <div className={`persona-message ${avatarMessage.startsWith('Errore') ? 'error' : ''}`}>
                  {t(avatarMessage)}
                </div>
              )}

              <div className="avatar-grid">
                {AVATAR_CATALOG.map((avatar) => {
                  const unlocked = workouts.length >= avatar.minimum;
                  const selected = currentAvatar.id === avatar.id;

                  return (
                    <button
                      type="button"
                      key={avatar.id}
                      className={`avatar-option ${unlocked ? 'unlocked' : 'locked'} ${selected ? 'selected' : ''}`}
                      disabled={!unlocked || selected || savingPersona}
                      onClick={() => void equipAvatar(avatar.id)}
                      aria-label={
                        unlocked
                          ? t('Seleziona avatar {{name}}', { name: t(avatar.name) })
                          : t('{{name}}, bloccato: richiede {{count}} allenamenti', {
                              name: t(avatar.name),
                              count: avatar.minimum,
                            })
                      }
                    >
                      <span className="avatar-art">
                        <img
                          src={`/avatars/${avatar.id}.webp`}
                          alt=""
                          loading="lazy"
                        />
                        {!unlocked && <span className="avatar-lock">🔒</span>}
                        {selected && <span className="avatar-selected-mark">✓</span>}
                      </span>
                      <strong>{t(avatar.name)}</strong>
                      <small>
                        {selected
                          ? t('EQUIPAGGIATO')
                          : unlocked
                            ? t('SBLOCCATO')
                            : `${avatar.minimum} ${t('SESSIONI')}`}
                      </small>
                    </button>
                  );
                })}
              </div>
            </section>

            <section className="persona-section">
              <div className="persona-section-heading">
                <div>
                  <span className="form-index">{t("03 / PERSONAL DATA")}</span>
                  <h2>{t("Informazioni personali")}</h2>
                  <p>{t("Inserisci i dati che descrivono la tua situazione attuale.")}</p>
                </div>
              </div>

              <form className="persona-form" onSubmit={savePersona}>
                <div className="persona-fields-grid">
                  <label className="field">
                    <span>{t("ALTEZZA · CM")}</span>
                    <input
                      type="number"
                      min="100"
                      max="250"
                      placeholder={t('Es. 185')}
                      value={persona.heightCm ?? ''}
                      onChange={(event) =>
                        setPersona((current) => ({
                          ...current,
                          heightCm:
                            event.target.value === ''
                              ? null
                              : Number(event.target.value),
                        }))
                      }
                    />
                  </label>

                  <label className="field">
                    <span>{t("ETÀ")}</span>
                    <input
                      type="number"
                      min="14"
                      max="100"
                      placeholder={t('Es. 22')}
                      value={persona.age ?? ''}
                      onChange={(event) =>
                        setPersona((current) => ({
                          ...current,
                          age:
                            event.target.value === ''
                              ? null
                              : Number(event.target.value),
                        }))
                      }
                    />
                  </label>

                  <label className="field">
                    <span>{t("SESSO")}</span>
                    <select
                      value={persona.sex}
                      onChange={(event) =>
                        setPersona((current) => ({
                          ...current,
                          sex: event.target.value as PersonaProfile['sex'],
                        }))
                      }
                    >
                      <option value="">{t("Seleziona")}</option>
                      <option value="Maschio">{t("Maschio")}</option>
                      <option value="Femmina">{t("Femmina")}</option>
                    </select>
                  </label>

                  <label className="field">
                    <span>{t("PESO ATTUALE · KG")}</span>
                    <input
                      type="number"
                      min="20"
                      max="350"
                      step="0.1"
                      placeholder={t('Es. 85')}
                      value={persona.weightKg ?? ''}
                      onChange={(event) =>
                        setPersona((current) => ({
                          ...current,
                          weightKg:
                            event.target.value === ''
                              ? null
                              : Number(event.target.value),
                        }))
                      }
                    />
                  </label>

                  <label className="field">
                    <span>{t("GRASSO CORPOREO · %")}</span>
                    <input
                      type="number"
                      min="1"
                      max="70"
                      step="0.1"
                      placeholder={t('Facoltativo')}
                      value={persona.bodyFat ?? ''}
                      onChange={(event) =>
                        setPersona((current) => ({
                          ...current,
                          bodyFat:
                            event.target.value === ''
                              ? null
                              : Number(event.target.value),
                        }))
                      }
                    />
                    <small>{t("Dato facoltativo.")}</small>
                  </label>
                </div>

                <div className="persona-divider" />

                <div className="persona-section-heading">
                  <div>
                    <span className="form-index">{t("04 / TRAINING HABITS")}</span>
                    <h2>{t("Attività e allenamento")}</h2>
                    <p>{t("Indica la tua frequenza abituale e la durata media.")}</p>
                  </div>
                </div>

                <div className="persona-fields-grid">
                  <label className="field">
                    <span>{t("GIORNI IN PALESTRA · SETTIMANA")}</span>
                    <input
                      type="number"
                      min="0"
                      max="7"
                      step="1"
                      placeholder={t('Es. 3')}
                      value={persona.trainingDays ?? ''}
                      onChange={(event) =>
                        setPersona((current) => ({
                          ...current,
                          trainingDays:
                            event.target.value === ''
                              ? null
                              : Number(event.target.value),
                        }))
                      }
                    />
                  </label>

                  <label className="field">
                    <span>{t("ORE PER ALLENAMENTO")}</span>
                    <input
                      type="number"
                      min="0"
                      max="12"
                      step="0.5"
                      placeholder={t('Es. 1.5')}
                      value={persona.trainingHours ?? ''}
                      onChange={(event) =>
                        setPersona((current) => ({
                          ...current,
                          trainingHours:
                            event.target.value === ''
                              ? null
                              : Number(event.target.value),
                        }))
                      }
                    />
                  </label>
                </div>

                <div className="persona-divider" />

                <div className="persona-section-heading">
                  <div>
                    <span className="form-index">{t("05 / YOUR OBJECTIVE")}</span>
                    <h2>{t("Obiettivo principale")}</h2>
                    <p>{t("Seleziona il risultato che vuoi perseguire.")}</p>
                  </div>
                </div>

                <div className="persona-goals">
                  {(
                    [
                      'ipertrofia',
                      'dimagrimento',
                      'mantenimento',
                      'ricomposizione',
                    ] as PersonaGoal[]
                  ).map((goal) => (
                    <button
                      key={goal}
                      type="button"
                      className={`persona-goal ${
                        persona.goal === goal ? 'selected' : ''
                      }`}
                      onClick={() =>
                        setPersona((current) => ({ ...current, goal }))
                      }
                    >
                      <span className="persona-goal-check">
                        {persona.goal === goal ? '✓' : ''}
                      </span>
                      <strong>{t(goalLabels[goal])}</strong>
                      <small>
                        {goal === 'ipertrofia'
                          ? 'Aumentare la massa muscolare'
                          : goal === 'dimagrimento'
                            ? 'Ridurre il peso e la massa grassa'
                            : goal === 'mantenimento'
                              ? 'Mantenere la condizione attuale'
                              : 'Migliorare il rapporto tra massa magra e grassa'}
                      </small>
                    </button>
                  ))}
                </div>

                <div className="persona-save-row">
                  <span>{t("I dati vengono associati al tuo account Overgear.")}</span>
                  <button
                    type="submit"
                    className="primary-button"
                    disabled={savingPersona}
                  >
                    {savingPersona ? t('SALVATAGGIO...') : t('SALVA PROFILO')}
                    <span>↗</span>
                  </button>
                </div>

                {personaMessage && (
                  <div className="persona-message">{t(personaMessage)}</div>
                )}
              </form>
            </section>

            <section className="persona-section">
              <div className="persona-section-heading">
                <div>
                  <span className="form-index">{t("06 / PERSONAL ANALYSIS")}</span>
                  <h2>{t("La tua situazione")}</h2>
                  <p>{t("Un riepilogo basato sui dati inseriti e sugli allenamenti effettivamente registrati.")}</p>
                </div>
              </div>

              <div className="persona-analysis-grid">
                <div className="persona-analysis-card">
                  <span className="persona-analysis-label">{t("FREQUENZA REGISTRATA")}</span>
                  <strong>
                    {loadingWorkouts
                      ? '—'
                      : `${formatNumber(averageWeeklyWorkouts)} / settimana`}
                  </strong>
                  <p>{t("Media delle ultime quattro settimane.")}</p>
                </div>

                <div className="persona-analysis-card">
                  <span className="persona-analysis-label">{t("OBIETTIVO IMPOSTATO")}</span>
                  <strong>
                    {persona.goal ? t(goalLabels[persona.goal]) : t('Non impostato')}
                  </strong>
                  <p>{t("Il risultato che hai selezionato.")}</p>
                </div>

                <div className="persona-analysis-card">
                  <span className="persona-analysis-label">{t("SESSIONI TOTALI")}</span>
                  <strong>{loadingWorkouts ? '—' : workouts.length}</strong>
                  <p>{t("Allenamenti presenti nel tuo archivio.")}</p>
                </div>
              </div>

              <div className="persona-advice">
                <div className="persona-advice-icon">◎</div>
                <div>
                  <span>{t("OVERGEAR INSIGHT")}</span>
                  <h3>{t("Indicazione personale")}</h3>
                  <p>{t(personalAdvice)}</p>
                </div>
              </div>

              <div className="persona-next-goal">
                <div>
                  <span className="form-index">{t("NEXT MILESTONE")}</span>
                  <h3>
                    {rank.nextName
                      ? `${t('Raggiungi il rango')} ${t(rank.nextName)}`
                      : t('Hai raggiunto il rango massimo')}
                  </h3>
                  <p>
                    {rank.nextName
                      ? t('Ti mancano {{count}} sessioni registrate.', { count: rank.remaining })
                      : t('Continua a registrare i tuoi allenamenti.')}
                  </p>
                </div>
                <div className="persona-next-number">
                  {rank.nextName ? rank.remaining : 'MAX'}
                </div>
              </div>
            </section>

            <section className="persona-section">
              <div className="persona-section-heading">
                <div>
                  <span className="form-index">{t("07 / ACHIEVEMENTS")}</span>
                  <h2>{t("Badge e riconoscimenti")}</h2>
                  <p>{t("Sblocca i badge attraverso i tuoi allenamenti. Puoi equipaggiarne uno alla volta.")}</p>
                </div>
                <span className="badge-counter">
                  {badges.filter((badge) => badge.unlocked).length}/
                  {badges.length}{' '}{t("SBLOCCATI")}</span>
              </div>

              {equippedBadge && (
                <div className="equipped-badge">
                  <div className="equipped-badge-symbol">✦</div>
                  <div>
                    <span>{t("BADGE ATTUALMENTE EQUIPAGGIATO")}</span>
                    <strong>{t(equippedBadge.name)}</strong>
                  </div>
                  <span className="equipped-label">{t("EQUIPPED")}</span>
                </div>
              )}

              <div className="persona-badges-grid">
                {badges.map((badge) => {
                  const isEquipped = persona.equippedBadge === badge.id;

                  return (
                    <article
                      key={badge.id}
                      className={`persona-badge-card ${
                        badge.unlocked ? 'unlocked' : 'locked'
                      } ${isEquipped ? 'equipped' : ''}`}
                    >
                      <div className="persona-badge-symbol">
                        {badge.unlocked ? '✦' : '🔒'}
                      </div>
                      <div className="persona-badge-content">
                        <span className="persona-badge-state">
                          {badge.unlocked ? t('SBLOCCATO') : t('BLOCCATO')}
                        </span>
                        <h3>{t(badge.name)}</h3>
                        <p>{t(badge.description)}</p>
                        <small>{t(badge.requirement)}</small>
                      </div>

                      {badge.unlocked ? (
                        <button
                          type="button"
                          className="badge-equip-button"
                          disabled={savingPersona || isEquipped}
                          onClick={() => void equipBadge(badge.id)}
                        >
                          {isEquipped ? t('EQUIPAGGIATO') : t('EQUIPAGGIA')}
                        </button>
                      ) : (
                        <span className="badge-locked-label">{t("LOCKED")}</span>
                      )}
                    </article>
                  );
                })}
              </div>
            </section>
          </div>
        )}

        {message && activePage !== 'Allenamenti' && (
          <div className="notice">{t(message)}</div>
        )}

        <footer className="footer">
          <span>{t("OVERGEAR © 2026")}</span>
          <span>{t("ENGINEERED FOR PROGRESS.")}</span>
        </footer>
      </main>
    </div>
  );
}

export default App;