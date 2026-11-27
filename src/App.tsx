import { useEffect, useState, type FormEvent } from 'react';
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
  sets: TrainingSet[];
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
  sessions: number;
  isYou: boolean;
};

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


type VolumeRankStage = {
  key: string;
  material: string;
  tier: number;
  minimum: number;
};

const volumeRankStages: VolumeRankStage[] = [
  { key: 'wood-1', material: 'Legno', tier: 1, minimum: 1000 },
  { key: 'wood-2', material: 'Legno', tier: 2, minimum: 3000 },
  { key: 'wood-3', material: 'Legno', tier: 3, minimum: 5000 },

  { key: 'bronze-1', material: 'Bronzo', tier: 1, minimum: 10000 },
  { key: 'bronze-2', material: 'Bronzo', tier: 2, minimum: 15000 },
  { key: 'bronze-3', material: 'Bronzo', tier: 3, minimum: 20000 },

  { key: 'silver-1', material: 'Argento', tier: 1, minimum: 30000 },
  { key: 'silver-2', material: 'Argento', tier: 2, minimum: 40000 },
  { key: 'silver-3', material: 'Argento', tier: 3, minimum: 50000 },

  { key: 'gold-1', material: 'Oro', tier: 1, minimum: 65000 },
  { key: 'gold-2', material: 'Oro', tier: 2, minimum: 80000 },
  { key: 'gold-3', material: 'Oro', tier: 3, minimum: 100000 },

  { key: 'platinum-1', material: 'Platino', tier: 1, minimum: 125000 },
  { key: 'platinum-2', material: 'Platino', tier: 2, minimum: 150000 },
  { key: 'platinum-3', material: 'Platino', tier: 3, minimum: 175000 },

  { key: 'diamond-1', material: 'Diamante', tier: 1, minimum: 200000 },
  { key: 'diamond-2', material: 'Diamante', tier: 2, minimum: 225000 },
  { key: 'diamond-3', material: 'Diamante', tier: 3, minimum: 250000 },

  { key: 'mithril-1', material: 'Mithril', tier: 1, minimum: 300000 },
  { key: 'mithril-2', material: 'Mithril', tier: 2, minimum: 400000 },
  { key: 'mithril-3', material: 'Mithril', tier: 3, minimum: 500000 },
];

function getVolumeRankInfo(volume: number) {
  const safeVolume = Math.max(0, Number.isFinite(volume) ? volume : 0);

  let index = -1;

  for (let i = 0; i < volumeRankStages.length; i++) {
    if (safeVolume >= volumeRankStages[i].minimum) {
      index = i;
    }
  }

  const current = index >= 0 ? volumeRankStages[index] : null;
  const next = volumeRankStages[index + 1];

  const currentMinimum = current?.minimum ?? 0;

  const progress = next
    ? Math.min(
        100,
        Math.max(
          0,
          ((safeVolume - currentMinimum) /
            (next.minimum - currentMinimum)) * 100,
        ),
      )
    : 100;

  return {
    key: current?.key ?? 'unranked',
    material: current?.material ?? 'Nessun rango',
    tier: current?.tier ?? 0,
    name: current
      ? `${current.material} ${current.tier}`
      : 'Primo traguardo',
    minimum: currentMinimum,
    nextName: next ? `${next.material} ${next.tier}` : null,
    nextGoal: next?.minimum ?? null,
    remaining: next ? Math.max(0, next.minimum - safeVolume) : 0,
    progress,
    volume: safeVolume,
  };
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

  let message = 'Registra il tuo primo allenamento per iniziare.';

  if (current === 1) {
    message = 'Primo giorno: la tua serie è iniziata.';
  } else if (current >= 7) {
    message = 'Una settimana di costanza. Continua a costruire il tuo percorso.';
  } else if (current > 1) {
    message = `${current} giorni consecutivi. Te ne mancano ${7 - current} per raggiungere una settimana.`;
  } else if (dates.length > 0) {
    message = 'La serie si è interrotta. Puoi ripartire oggi.';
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
  return new Date(`${date}T12:00:00`).toLocaleDateString('it-IT', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });
}

function formatNumber(value: number) {
  return new Intl.NumberFormat('it-IT', {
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

function RankEmblem({ rank }: { rank: RankKey }) {
  return (
    <svg
      className="rank-emblem"
      viewBox="0 0 100 100"
      role="img"
      aria-label={`Emblema ${rank}`}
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

function App() {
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
              <div className="brand-subtitle">TRAINING SYSTEM</div>
              <img
                className="brand-signature"
                src="/signature.png"
                alt="Simone Ferretti"
              />
            </div>
          </div>
          <p>Caricamento del tuo spazio personale...</p>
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
    />
  );
}

function Dashboard({
  userId,
  initialUsername,
  initialPersona,
}: {
  userId: string;
  initialUsername: string;
  initialPersona: unknown;
}) {
  const [activePage, setActivePage] = useState('Panoramica');
  const [username, setUsername] = useState(initialUsername);
  const [profileAvatarUrl, setProfileAvatarUrl] = useState('');
  const [profileLoading, setProfileLoading] = useState(true);

  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [loadingWorkouts, setLoadingWorkouts] = useState(true);
  const [savingWorkout, setSavingWorkout] = useState(false);
  const [cloudError, setCloudError] = useState('');

  const [isCreating, setIsCreating] = useState(false);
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
        // The RPC returns only username, session count and a current-user flag.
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
  }, [userId, loadingWorkouts, workouts.length, leaderboardRefreshKey]);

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

  const totalSets = workouts.reduce(
    (total, workout) =>
      total +
      workout.exercises.reduce(
        (exerciseTotal, exercise) => exerciseTotal + exercise.sets.length,
        0,
      ),
    0,
  );

  const uniqueExercises = new Set(
    workouts.flatMap((workout) =>
      workout.exercises.map((exercise) => exercise.name.trim().toLowerCase()),
    ),
  ).size;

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
      setAvatarMessage(`Avatar ${selectedAvatar.name} equipaggiato e salvato sul tuo account.`);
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
      setPersonaMessage(`Badge "${selectedBadge.name}" equipaggiato.`);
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
    setMessage('');
    setIsCreating(true);
  }

  function cancelWorkoutEditing() {
    setIsCreating(false);
    setEditingWorkoutId(null);
    setMessage('');
  }

  function addExercise() {
    const name = exerciseName.trim();

    if (!name) {
      setMessage('Inserisci il nome dell’esercizio prima di aggiungerlo.');
      return;
    }

    setDraftExercises((current) => [
      ...current,
      {
        id: createId(),
        name,
        muscle: exerciseMuscle,
        sets: [{ id: createId(), weight: null, reps: 8 }],
      },
    ]);

    setExerciseName('');
    setMessage('');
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
      setMessage(`Errore durante la disconnessione: ${error.message}`);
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
              alt={`Avatar ${currentAvatar.name}`}
            />
          </div>
          <div>
            <div className="brand-name">OVERGEAR</div>
            <div className="brand-subtitle">TRAINING SYSTEM</div>
            <img
              className="brand-signature"
              src="/signature.png"
              alt="Simone Ferretti"
            />
          </div>
        </div>

        <div className="nav-label">MENU PRINCIPALE</div>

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
              {item.label}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-line" />
          <div className="version">OVERGEAR · VERSION 1.0</div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="breadcrumb">
            OVERGEAR <span>/</span> {activePage.toUpperCase()}
          </div>

          <div className="topbar-actions">
            <div className="account-chip">
              <div className="account-avatar">
                <img
                  src={`/avatars/${currentAvatar.id}.webp`}
                  alt={`Avatar ${currentAvatar.name}`}
                />
              </div>

              <div className="account-info">
                <strong>
                  {profileLoading && !username
                    ? 'Caricamento...'
                    : `@${username || 'account'}`}
                </strong>
                <span>ACCOUNT PERSONALE</span>
              </div>
            </div>

            <div className="status">
              <span className="status-dot" />
              {loadingWorkouts
                ? 'SYNC...'
                : cloudError
                  ? 'SYNC ERROR'
                  : 'CLOUD SYNC'}
            </div>

            <button
              type="button"
              className="signout-button"
              onClick={() => void handleSignOut()}
            >
              ESCI
            </button>
          </div>
        </header>

        {loadingWorkouts && (
          <div className="notice">
            Sincronizzazione del tuo storico con il database...
          </div>
        )}

        {cloudError && <div className="notice">{cloudError}</div>}

        {activePage === 'Panoramica' && (
          <div className="dashboard">
            <section className="welcome">
              <div className="eyebrow">
                <span /> YOUR TRAINING. YOUR RULES.
              </div>

              <h1>
                BUILD YOUR
                <br />
                <span>STRONGER SELF.</span>
              </h1>

              <p>
                Ogni sessione è un passo avanti.
                <br />
                Misura i progressi. Costruisci il tuo potenziale.
              </p>

              <button
                className="primary-button"
                onClick={() => {
                  setActivePage('Allenamenti');
                  startNewWorkout();
                }}
              >
                <span>+</span> NUOVO ALLENAMENTO
              </button>

              <div className="hero-index">
                01 — TRAINING OVER EVERYTHING
              </div>
            </section>

            <section className="section">
              <div className="section-heading">
                <div>
                  <div className="eyebrow">YOUR PERFORMANCE</div>
                  <h2>Il tuo spazio</h2>
                </div>
                <div className="section-tag">OVERVIEW / 01</div>
              </div>

              <div className="stats-grid">
                <div className="stat-card workout-rank-card">
                  <div className="rank-stat-heading">
                    <div className="stat-label">ALLENAMENTI</div>
                    <span className="rank-level">LEVEL {rank.level}</span>
                  </div>

                  <div className="workout-rank-main">
                    <div>
                      <div className="stat-value">
                        {loadingWorkouts
                          ? '—'
                          : String(workouts.length).padStart(2, '0')}
                      </div>
                      <div className="stat-description">
                        Sessioni registrate
                      </div>
                    </div>

                    <div className="rank-emblem-wrap">
                      <RankEmblem rank={rank.key} />
                      <span>{rank.name.toUpperCase()}</span>
                    </div>
                  </div>

                  <div className="rank-progress-copy">
                    <span>
                      {rank.nextName
                        ? `PROSSIMO RANGO · ${rank.nextName.toUpperCase()}`
                        : 'RANGO MASSIMO RAGGIUNTO'}
                    </span>
                    <strong>
                      {rank.nextName
                        ? `${rank.remaining} ${
                            rank.remaining === 1 ? 'SESSIONE' : 'SESSIONI'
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
                  <div className="stat-label">ESERCIZI</div>
                  <div className="stat-value">
                    {loadingWorkouts
                      ? '—'
                      : String(uniqueExercises).padStart(2, '0')}
                  </div>
                  <div className="stat-description">Nel tuo archivio</div>
                </div>

                <div className="stat-card">
                  <div className="stat-label">VOLUME TOTALE</div>
                  <div className="stat-value">
                    {loadingWorkouts
                      ? '—'
                      : workouts.length
                        ? formatNumber(totalVolume)
                        : '—'}
                  </div>
                  <div className="stat-description">Kg movimentati</div>
                </div>

                <div className="stat-card">
                  <div className="stat-label">SERIE TOTALI</div>
                  <div className="stat-value">
                    {loadingWorkouts
                      ? '—'
                      : String(totalSets).padStart(2, '0')}
                  </div>
                  <div className="stat-description">Serie registrate</div>
                </div>

                <div className="stat-card streak-stat-card">
                  <div className="stat-label">STREAK ATTUALE</div>
                  <div className="stat-value">
                    {loadingWorkouts ? '—' : `${streak.current} G`}
                  </div>
                  <div className="stat-description">
                    {loadingWorkouts ? 'Calcolo in corso...' : streak.message}
                  </div>
                  <div className="stat-description">
                    RECORD PERSONALE · {loadingWorkouts ? '—' : `${streak.best} G`}
                  </div>
                </div>
              </div>
            </section>

            <section className="bottom-grid">
              <div className="content-card program-card">
                <div className="card-topline">
                  <span>01 / PROGRAMMA</span>
                  <span className="empty-tag">IN SVILUPPO</span>
                </div>
                <h3>Il tuo prossimo livello.</h3>
                <p>
                  Registra le tue sessioni e inizia a costruire
                  il tuo storico di allenamento.
                </p>
                <button
                  className="text-button"
                  onClick={() => {
                    setActivePage('Allenamenti');
                    startNewWorkout();
                  }}
                >
                  CREA ALLENAMENTO <span>↗</span>
                </button>
              </div>

              <div className="content-card activity-card">
                <div className="card-topline">
                  <span>02 / ATTIVITÀ</span>
                  <span className="empty-tag">RECENTE</span>
                </div>
                <h3>Le tue sessioni.</h3>

                {loadingWorkouts ? (
                  <div className="empty-state">
                    <p>Caricamento dello storico...</p>
                  </div>
                ) : workouts.length === 0 ? (
                  <div className="empty-state">
                    <div className="empty-symbol">＋</div>
                    <p>Ancora nessuna sessione registrata.</p>
                    <span>I tuoi progressi appariranno qui.</span>
                  </div>
                ) : (
                  <div className="recent-workouts">
                    {workouts.slice(0, 3).map((workout) => (
                      <div className="recent-workout" key={workout.id}>
                        <div>
                          <strong>{workout.name}</strong>
                          <span>{formatDate(workout.date)}</span>
                        </div>
                        <b>{formatNumber(workoutVolume(workout))} kg</b>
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
                <div className="eyebrow">TRAINING MANAGEMENT</div>
                <h1>Allenamenti<span>.</span></h1>
                <p>Registra ogni sessione. Misura ogni progresso.</p>
              </div>

              {!isCreating && (
                <button
                  className="primary-button"
                  onClick={startNewWorkout}
                  disabled={loadingWorkouts}
                >
                  <span>+</span> NUOVA SESSIONE
                </button>
              )}
            </div>

            {message && <div className="notice">{message}</div>}

            {loadingWorkouts ? (
              <div className="history-empty">
                <p>Caricamento degli allenamenti dal cloud...</p>
              </div>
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
                  >
                    ANNULLA
                  </button>
                </div>

                <div className="field-grid">
                  <label className="field">
                    <span>NOME ALLENAMENTO</span>
                    <input
                      value={draftName}
                      onChange={(event) => setDraftName(event.target.value)}
                      placeholder="Es. Petto e tricipiti"
                      maxLength={60}
                    />
                  </label>

                  <label className="field">
                    <span>DATA</span>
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
                    <span className="form-index">02 / ESERCIZI</span>
                    <h2>Composizione della sessione</h2>
                  </div>
                  <span className="exercise-count">
                    {draftExercises.length} ESERCIZI
                  </span>
                </div>

                {draftExercises.length === 0 ? (
                  <div className="form-empty-state">
                    <span>＋</span>
                    <p>Nessun esercizio aggiunto.</p>
                    <small>
                      Inserisci il primo esercizio per iniziare la sessione.
                    </small>
                  </div>
                ) : (
                  <div className="draft-exercises">
                    {draftExercises.map((exercise, exerciseIndex) => (
                      <div className="draft-exercise" key={exercise.id}>
                        <div className="draft-exercise-header">
                          <div>
                            <span className="exercise-number">
                              EXERCISE{' '}
                              {String(exerciseIndex + 1).padStart(2, '0')}
                            </span>
                            <h3>{exercise.name}</h3>
                            <span className="muscle-label">
                              {exercise.muscle}
                            </span>
                          </div>

                          <button
                            type="button"
                            className="remove-button"
                            onClick={() => removeExercise(exercise.id)}
                          >
                            RIMUOVI
                          </button>
                        </div>

                        <div className="set-table">
                          <div className="set-row set-header">
                            <span>SERIE</span>
                            <span>PESO (KG)</span>
                            <span>RIPETIZIONI</span>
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
                                aria-label={`Peso serie ${setIndex + 1}`}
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
                                aria-label={`Ripetizioni serie ${setIndex + 1}`}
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
                                aria-label="Rimuovi serie"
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
                        >
                          + AGGIUNGI SERIE
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                <div className="form-divider" />

                <div className="form-section-heading exercise-heading">
                  <div>
                    <span className="form-index">03 / NUOVO ESERCIZIO</span>
                    <h2>Aggiungi un altro esercizio</h2>
                  </div>
                </div>

                <div className="add-exercise-row">
                  <label className="field exercise-name-field">
                    <span>NOME ESERCIZIO</span>
                    <input
                      value={exerciseName}
                      onChange={(event) => setExerciseName(event.target.value)}
                      onKeyDown={(event) => {
                        if (event.key === 'Enter') {
                          event.preventDefault();
                          addExercise();
                        }
                      }}
                      placeholder="Es. Panca piana bilanciere"
                      maxLength={70}
                    />
                  </label>

                  <label className="field muscle-field">
                    <span>GRUPPO MUSCOLARE</span>
                    <select
                      value={exerciseMuscle}
                      onChange={(event) =>
                        setExerciseMuscle(event.target.value)
                      }
                    >
                      {muscleGroups.map((muscle) => (
                        <option key={muscle} value={muscle}>
                          {muscle}
                        </option>
                      ))}
                    </select>
                  </label>

                  <button
                    type="button"
                    className="secondary-button add-exercise-button"
                    onClick={addExercise}
                  >
                    + AGGIUNGI
                  </button>
                </div>

                <div className="form-actions">
                  <span>{draftExercises.length} esercizi nella sessione</span>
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
                    <span className="form-index">01 / ARCHIVIO</span>
                    <h2>Storico sessioni</h2>
                  </div>
                  <span className="exercise-count">
                    {workouts.length} SESSIONI
                  </span>
                </div>

                {workouts.length === 0 ? (
                  <div className="history-empty">
                    <div className="empty-symbol">＋</div>
                    <h3>Il tuo storico inizia qui.</h3>
                    <p>
                      Non hai ancora registrato allenamenti.
                      Crea la tua prima sessione per iniziare.
                    </p>
                    <button
                      className="primary-button"
                      onClick={startNewWorkout}
                    >
                      <span>+</span> CREA PRIMO ALLENAMENTO
                    </button>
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
                              >
                                MODIFICA
                              </button>
                              <button
                                type="button"
                                className="remove-button"
                                onClick={() =>
                                  void deleteWorkout(workout.id)
                                }
                              >
                                ELIMINA
                              </button>
                            </div>
                          </div>

                          <div className="history-metrics">
                            <div>
                              <strong>{workout.exercises.length}</strong>
                              <span>ESERCIZI</span>
                            </div>
                            <div>
                              <strong>{numberOfSets}</strong>
                              <span>SERIE</span>
                            </div>
                            <div>
                              <strong>
                                {formatNumber(workoutVolume(workout))} kg
                              </strong>
                              <span>VOLUME</span>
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
                                    {exercise.muscle} · {exercise.sets.length}{' '}
                                    serie
                                  </small>
                                </div>

                                <div className="history-set-details">
                                  {exercise.sets.map((set, setIndex) => (
                                    <div
                                      className="history-set-detail"
                                      key={set.id}
                                    >
                                      <span className="history-set-label">
                                        SERIE{' '}
                                        {String(setIndex + 1).padStart(2, '0')}
                                      </span>
                                      <strong>
                                        {set.weight === null
                                          ? '—'
                                          : formatNumber(set.weight)}{' '}
                                        kg
                                      </strong>
                                      <span>×</span>
                                      <strong>{set.reps ?? '—'}</strong>
                                      <span className="history-reps-label">
                                        rip.
                                      </span>
                                    </div>
                                  ))}
                                </div>

                                <div className="history-exercise-volume">
                                  VOLUME ESERCIZIO:
                                  <strong>
                                    {formatNumber(
                                      exercise.sets.reduce(
                                        (total, set) =>
                                          total +
                                          (set.weight ?? 0) * (set.reps ?? 0),
                                        0,
                                      ),
                                    )}{' '}
                                    kg
                                  </strong>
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
          <div className="workout-page">
            <div className="page-heading">
              <div>
                <div className="eyebrow">EXERCISE LIBRARY</div>
                <h1>
                  Esercizi<span>.</span>
                </h1>
                <p>Il catalogo degli esercizi sarà il prossimo modulo.</p>
              </div>
            </div>
            <div className="coming-soon">
              <span>02 / EXERCISE DATABASE</span>
              <h2>La tua libreria di esercizi.</h2>
              <p>
                Costruiremo un archivio organizzato per muscolo,
                attrezzatura, esecuzione e varianti.
              </p>
            </div>
          </div>
        )}

        {activePage === 'Progressi' && (
          <div className="workout-page">
            <div className="page-heading">
              <div>
                <div className="eyebrow">PERFORMANCE ANALYTICS</div>
                <h1>
                  Progressi<span>.</span>
                </h1>
                <p>I tuoi numeri, senza supposizioni.</p>
              </div>
            </div>

            <div className="stats-grid progress-stats">
              <div className="stat-card">
                <div className="stat-label">SESSIONI</div>
                <div className="stat-value">{workouts.length}</div>
                <div className="stat-description">Allenamenti registrati</div>
              </div>
              <div className="stat-card">
                <div className="stat-label">VOLUME</div>
                <div className="stat-value">{formatNumber(totalVolume)}</div>
                <div className="stat-description">Kg movimentati</div>
              </div>
              <div className="stat-card">
                <div className="stat-label">SERIE</div>
                <div className="stat-value">{totalSets}</div>
                <div className="stat-description">Serie registrate</div>
              </div>
              <div className="stat-card">
                <div className="stat-label">ESERCIZI</div>
                <div className="stat-value">{uniqueExercises}</div>
                <div className="stat-description">Esercizi distinti</div>
              </div>
            </div>

            <div className="coming-soon">
              <span>03 / PERFORMANCE TRACKING</span>
              <h2>Analisi in sviluppo.</h2>
              <p>
                In seguito aggiungeremo grafici dei carichi,
                record personali e andamento del volume nel tempo.
              </p>
            </div>
          </div>
        )}

        {activePage === 'Classifica' && (
          <div className="workout-page leaderboard-page">
            <div className="page-heading">
              <div>
                <div className="eyebrow">OVERGEAR WORLD RANKING</div>
                <h1>
                  Classifica<span>.</span>
                </h1>
                <p>I tre account con il maggior numero di sessioni registrate.</p>
              </div>
              <button
                type="button"
                className="leaderboard-refresh-button"
                onClick={() => setLeaderboardRefreshKey((current) => current + 1)}
                disabled={leaderboardLoading || loadingWorkouts}
              >
                {leaderboardLoading ? 'AGGIORNAMENTO...' : 'AGGIORNA CLASSIFICA'}
              </button>
            </div>

            <section className="leaderboard-panel">
              <div className="leaderboard-panel-heading">
                <div>
                  <span className="form-index">GLOBAL TOP 3</span>
                  <h2>I più costanti di Overgear</h2>
                  <p>Graduatoria ordinata per numero totale di allenamenti salvati.</p>
                </div>
                <span className="leaderboard-scope">TUTTI GLI UTENTI</span>
              </div>

              {leaderboardLoading ? (
                <div className="leaderboard-state">
                  <span className="leaderboard-loader" />
                  <p>Caricamento della classifica mondiale...</p>
                </div>
              ) : leaderboardError ? (
                <div className="leaderboard-state leaderboard-error">
                  <strong>CLASSIFICA NON ANCORA DISPONIBILE</strong>
                  <p>
                    Per attivarla, esegui lo script
                    <code> supabase/get_global_leaderboard.sql </code>
                    nel SQL Editor del progetto Supabase e poi aggiorna la classifica.
                  </p>
                  <small>Dettaglio: {leaderboardError}</small>
                </div>
              ) : leaderboardEntries.length === 0 ? (
                <div className="leaderboard-state">
                  <p>Non ci sono ancora profili con uno username disponibile.</p>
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
                        <span>{index === 0 ? '1° POSTO' : index === 1 ? '2° POSTO' : '3° POSTO'}</span>
                      </div>

                      <div className="leaderboard-user">
                        <span className="leaderboard-user-label">OVERGEAR MEMBER</span>
                        <strong>@{entry.username}</strong>
                        {entry.isYou && <span className="leaderboard-you">TU</span>}
                      </div>

                      <div className="leaderboard-score">
                        <strong>{entry.sessions.toLocaleString('it-IT')}</strong>
                        <span>{entry.sessions === 1 ? 'SESSIONE' : 'SESSIONI'}</span>
                      </div>
                    </article>
                  ))}
                </div>
              )}

              <div className="leaderboard-footnote">
                La classifica considera le sessioni presenti nel database. Nessun indirizzo email o dato di contatto viene mostrato.
              </div>
            </section>
          </div>
        )}

        {activePage === 'Persona' && (
          <div className="workout-page persona-page">
            <div className="page-heading">
              <div>
                <div className="eyebrow">YOUR PERSONAL PROFILE</div>
                <h1>
                  Persona<span>.</span>
                </h1>
                <p>
                  I tuoi dati, il tuo percorso, i tuoi obiettivi.
                </p>
              </div>
              <div className="persona-status">
                <span className="status-dot" />
                PROFILO ACCOUNT
              </div>
            </div>

            <section className="persona-identity">
              <div className="persona-avatar">
                <img
                  src={`/avatars/${currentAvatar.id}.webp`}
                  alt={`Avatar ${currentAvatar.name}`}
                />
                <span className="persona-avatar-level">
                  LEVEL {rank.level}
                </span>
              </div>

              <div className="persona-identity-info">
                <span className="form-index">OVERGEAR MEMBER</span>
                <h2>@{username || 'account'}</h2>
                <p>
                  {equippedBadge
                    ? `BADGE EQUIPAGGIATO · ${equippedBadge.name.toUpperCase()}`
                    : 'NESSUN BADGE EQUIPAGGIATO'}
                </p>
              </div>

              <div className="persona-rank">
                <span>RANGO ATTUALE</span>
                <strong>{rank.name.toUpperCase()}</strong>
                <small>
                  {rank.nextName
                    ? `${rank.remaining} sessioni al prossimo livello`
                    : 'Livello massimo'}
                </small>
              </div>
            </section>

            <section className="persona-section avatar-collection-section">
              <div className="persona-section-heading avatar-collection-heading">
                <div>
                  <span className="form-index">01 / AVATAR COLLECTION</span>
                  <h2>La tua collezione</h2>
                  <p>
                    Seleziona un avatar sbloccato. Gli altri restano visibili e
                    si aprono man mano che registri nuovi allenamenti.
                  </p>
                </div>
                <span className="badge-counter">
                  {unlockedAvatarCount}/{AVATAR_CATALOG.length} SBLOCCATI
                </span>
              </div>

              <div className="avatar-current-summary">
                <img
                  src={`/avatars/${currentAvatar.id}.webp`}
                  alt=""
                />
                <div>
                  <span>AVATAR EQUIPAGGIATO</span>
                  <strong>{currentAvatar.name}</strong>
                  <small>
                    {workouts.length} sessioni registrate · prossimo sblocco:{' '}
                    {AVATAR_CATALOG.find((avatar) => workouts.length < avatar.minimum)?.name ?? 'completati tutti'}
                  </small>
                </div>
                <span className="avatar-current-tag">IN USO</span>
              </div>

              {avatarMessage && (
                <div className={`persona-message ${avatarMessage.startsWith('Errore') ? 'error' : ''}`}>
                  {avatarMessage}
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
                          ? `Seleziona avatar ${avatar.name}`
                          : `${avatar.name}, bloccato: richiede ${avatar.minimum} allenamenti`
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
                      <strong>{avatar.name}</strong>
                      <small>
                        {selected
                          ? 'EQUIPAGGIATO'
                          : unlocked
                            ? 'SBLOCCATO'
                            : `${avatar.minimum} SESSIONI`}
                      </small>
                    </button>
                  );
                })}
              </div>
            </section>

            <section className="persona-section">
              <div className="persona-section-heading">
                <div>
                  <span className="form-index">02 / PERSONAL DATA</span>
                  <h2>Informazioni personali</h2>
                  <p>
                    Inserisci i dati che descrivono la tua situazione attuale.
                  </p>
                </div>
              </div>

              <form className="persona-form" onSubmit={savePersona}>
                <div className="persona-fields-grid">
                  <label className="field">
                    <span>ALTEZZA · CM</span>
                    <input
                      type="number"
                      min="100"
                      max="250"
                      placeholder="Es. 185"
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
                    <span>ETÀ</span>
                    <input
                      type="number"
                      min="14"
                      max="100"
                      placeholder="Es. 22"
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
                    <span>SESSO</span>
                    <select
                      value={persona.sex}
                      onChange={(event) =>
                        setPersona((current) => ({
                          ...current,
                          sex: event.target.value as PersonaProfile['sex'],
                        }))
                      }
                    >
                      <option value="">Seleziona</option>
                      <option value="Maschio">Maschio</option>
                      <option value="Femmina">Femmina</option>
                    </select>
                  </label>

                  <label className="field">
                    <span>PESO ATTUALE · KG</span>
                    <input
                      type="number"
                      min="20"
                      max="350"
                      step="0.1"
                      placeholder="Es. 85"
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
                    <span>GRASSO CORPOREO · %</span>
                    <input
                      type="number"
                      min="1"
                      max="70"
                      step="0.1"
                      placeholder="Facoltativo"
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
                    <small>Dato facoltativo.</small>
                  </label>
                </div>

                <div className="persona-divider" />

                <div className="persona-section-heading">
                  <div>
                    <span className="form-index">03 / TRAINING HABITS</span>
                    <h2>Attività e allenamento</h2>
                    <p>
                      Indica la tua frequenza abituale e la durata media.
                    </p>
                  </div>
                </div>

                <div className="persona-fields-grid">
                  <label className="field">
                    <span>GIORNI IN PALESTRA · SETTIMANA</span>
                    <input
                      type="number"
                      min="0"
                      max="7"
                      step="1"
                      placeholder="Es. 3"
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
                    <span>ORE PER ALLENAMENTO</span>
                    <input
                      type="number"
                      min="0"
                      max="12"
                      step="0.5"
                      placeholder="Es. 1.5"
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
                    <span className="form-index">04 / YOUR OBJECTIVE</span>
                    <h2>Obiettivo principale</h2>
                    <p>
                      Seleziona il risultato che vuoi perseguire.
                    </p>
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
                      <strong>{goalLabels[goal]}</strong>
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
                  <span>
                    I dati vengono associati al tuo account Overgear.
                  </span>
                  <button
                    type="submit"
                    className="primary-button"
                    disabled={savingPersona}
                  >
                    {savingPersona ? 'SALVATAGGIO...' : 'SALVA PROFILO'}
                    <span>↗</span>
                  </button>
                </div>

                {personaMessage && (
                  <div className="persona-message">{personaMessage}</div>
                )}
              </form>
            </section>

            <section className="persona-section">
              <div className="persona-section-heading">
                <div>
                  <span className="form-index">05 / PERSONAL ANALYSIS</span>
                  <h2>La tua situazione</h2>
                  <p>
                    Un riepilogo basato sui dati inseriti e sugli allenamenti
                    effettivamente registrati.
                  </p>
                </div>
              </div>

              <div className="persona-analysis-grid">
                <div className="persona-analysis-card">
                  <span className="persona-analysis-label">
                    FREQUENZA REGISTRATA
                  </span>
                  <strong>
                    {loadingWorkouts
                      ? '—'
                      : `${formatNumber(averageWeeklyWorkouts)} / settimana`}
                  </strong>
                  <p>Media delle ultime quattro settimane.</p>
                </div>

                <div className="persona-analysis-card">
                  <span className="persona-analysis-label">
                    OBIETTIVO IMPOSTATO
                  </span>
                  <strong>
                    {persona.goal ? goalLabels[persona.goal] : 'Non impostato'}
                  </strong>
                  <p>Il risultato che hai selezionato.</p>
                </div>

                <div className="persona-analysis-card">
                  <span className="persona-analysis-label">
                    SESSIONI TOTALI
                  </span>
                  <strong>{loadingWorkouts ? '—' : workouts.length}</strong>
                  <p>Allenamenti presenti nel tuo archivio.</p>
                </div>
              </div>

              <div className="persona-advice">
                <div className="persona-advice-icon">◎</div>
                <div>
                  <span>OVERGEAR INSIGHT</span>
                  <h3>Indicazione personale</h3>
                  <p>{personalAdvice}</p>
                </div>
              </div>

              <div className="persona-next-goal">
                <div>
                  <span className="form-index">NEXT MILESTONE</span>
                  <h3>
                    {rank.nextName
                      ? `Raggiungi il rango ${rank.nextName}`
                      : 'Hai raggiunto il rango massimo'}
                  </h3>
                  <p>
                    {rank.nextName
                      ? `Ti mancano ${rank.remaining} ${
                          rank.remaining === 1 ? 'sessione' : 'sessioni'
                        } registrate.`
                      : 'Continua a registrare i tuoi allenamenti.'}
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
                  <span className="form-index">06 / ACHIEVEMENTS</span>
                  <h2>Badge e riconoscimenti</h2>
                  <p>
                    Sblocca i badge attraverso i tuoi allenamenti. Puoi
                    equipaggiarne uno alla volta.
                  </p>
                </div>
                <span className="badge-counter">
                  {badges.filter((badge) => badge.unlocked).length}/
                  {badges.length} SBLOCCATI
                </span>
              </div>

              {equippedBadge && (
                <div className="equipped-badge">
                  <div className="equipped-badge-symbol">✦</div>
                  <div>
                    <span>BADGE ATTUALMENTE EQUIPAGGIATO</span>
                    <strong>{equippedBadge.name}</strong>
                  </div>
                  <span className="equipped-label">EQUIPPED</span>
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
                          {badge.unlocked ? 'SBLOCCATO' : 'BLOCCATO'}
                        </span>
                        <h3>{badge.name}</h3>
                        <p>{badge.description}</p>
                        <small>{badge.requirement}</small>
                      </div>

                      {badge.unlocked ? (
                        <button
                          type="button"
                          className="badge-equip-button"
                          disabled={savingPersona || isEquipped}
                          onClick={() => void equipBadge(badge.id)}
                        >
                          {isEquipped ? 'EQUIPAGGIATO' : 'EQUIPAGGIA'}
                        </button>
                      ) : (
                        <span className="badge-locked-label">LOCKED</span>
                      )}
                    </article>
                  );
                })}
              </div>
            </section>
          </div>
        )}

        {message && activePage !== 'Allenamenti' && (
          <div className="notice">{message}</div>
        )}

        <footer className="footer">
          <span>OVERGEAR © 2026</span>
          <span>ENGINEERED FOR PROGRESS.</span>
        </footer>
      </main>
    </div>
  );
}

export default App;