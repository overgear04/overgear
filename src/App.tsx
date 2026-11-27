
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

const STORAGE_KEY = 'overgear-workouts-v1';

const navigation = [
  { icon: '⌂', label: 'Panoramica' },
  { icon: '▦', label: 'Allenamenti' },
  { icon: '◉', label: 'Esercizi' },
  { icon: '↗', label: 'Progressi' },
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

function createId() {
  return crypto.randomUUID();
}

function getToday() {
  const date = new Date();
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
  return date.toISOString().slice(0, 10);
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

// ==========================================
// EMBLEMI DEI LIVELLI
// ==========================================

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
          <path d="M34 46 L22 38 M32 60 L19 65 M38 72 L29 82" fill="none" strokeLinecap="round" />
          <path d="M66 46 L78 38 M68 60 L81 65 M62 72 L71 82" fill="none" strokeLinecap="round" />
          <path d="M45 23 Q39 11 33 16 M55 23 Q61 11 67 16" fill="none" strokeLinecap="round" />
        </g>
      )}

      {rank === 'wolf' && (
        <g fill="#A4FF4A" stroke="#D0FF9F" strokeWidth="1.5" strokeLinejoin="round">
          <path d="M24 39 L18 15 L40 28 L50 24 L60 28 L82 15 L76 42 L76 62 Q70 81 50 86 Q30 81 24 62 Z" />
          <path d="M34 59 Q50 48 66 59 L60 76 L50 81 L40 76 Z" fill="#D0FF9F" />
          <path d="M34 52 L44 56 M66 52 L56 56" fill="none" stroke="#10140C" strokeWidth="4" strokeLinecap="round" />
          <path d="M45 68 L50 64 L55 68" fill="none" stroke="#10140C" strokeWidth="2" />
        </g>
      )}

      {rank === 'bear' && (
        <g stroke="#D0FF9F" strokeWidth="1.5">
          <circle cx="30" cy="34" r="13" fill="#A4FF4A" />
          <circle cx="70" cy="34" r="13" fill="#A4FF4A" />
          <path d="M23 51 Q23 28 50 28 Q77 28 77 51 V61 Q72 83 50 84 Q28 83 23 61 Z" fill="#A4FF4A" />
          <ellipse cx="50" cy="62" rx="16" ry="13" fill="#D0FF9F" />
          <circle cx="41" cy="52" r="3" fill="#10140C" />
          <circle cx="59" cy="52" r="3" fill="#10140C" />
          <ellipse cx="50" cy="61" rx="5" ry="3" fill="#10140C" />
          <path d="M43 69 Q50 75 57 69" fill="none" stroke="#10140C" strokeWidth="2" />
        </g>
      )}

      {rank === 'gorilla' && (
        <g stroke="#D0FF9F" strokeWidth="1.5">
          <path d="M19 48 Q16 25 36 28 Q50 17 64 28 Q84 25 81 48 L76 68 Q66 88 50 88 Q34 88 24 68 Z" fill="#A4FF4A" />
          <ellipse cx="50" cy="63" rx="24" ry="20" fill="#D0FF9F" />
          <path d="M26 48 Q50 32 74 48" fill="none" stroke="#10140C" strokeWidth="8" strokeLinecap="round" />
          <circle cx="39" cy="55" r="3" fill="#10140C" />
          <circle cx="61" cy="55" r="3" fill="#10140C" />
          <ellipse cx="50" cy="66" rx="6" ry="4" fill="#10140C" />
          <path d="M39 76 Q50 82 61 76" fill="none" stroke="#10140C" strokeWidth="3" strokeLinecap="round" />
        </g>
      )}

      {rank === 'trex' && (
        <g stroke="#D0FF9F" strokeWidth="1.5" strokeLinejoin="round">
          <path d="M21 59 L21 39 L35 26 L58 23 L71 34 L80 35 L87 44 L78 53 L72 66 L61 65 L58 81 L47 85 L41 72 L28 72 Z" fill="#A4FF4A" />
          <circle cx="63" cy="38" r="3.5" fill="#10140C" />
          <path d="M57 55 Q69 60 78 53" fill="none" stroke="#10140C" strokeWidth="3" />
          <path d="M64 57 L68 64 L72 57" fill="#D0FF9F" />
          <path d="M27 58 L13 48 L24 69" fill="#A4FF4A" />
        </g>
      )}

      {rank === 'angel' && (
        <g stroke="#D0FF9F" strokeWidth="2" strokeLinejoin="round">
          <circle cx="50" cy="23" r="12" fill="none" stroke="#A4FF4A" strokeWidth="4" />
          <path d="M45 39 Q35 29 18 34 Q25 55 42 58 L50 45 Z" fill="#A4FF4A" />
          <path d="M55 39 Q65 29 82 34 Q75 55 58 58 L50 45 Z" fill="#A4FF4A" />
          <path d="M50 40 Q39 47 39 61 L50 83 L61 61 Q61 47 50 40 Z" fill="#A4FF4A" />
          <path d="M43 60 L50 66 L57 60" fill="none" stroke="#10140C" strokeWidth="2" />
        </g>
      )}
    </svg>
  );
}

// ==========================================
// AUTENTICAZIONE
// ==========================================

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
              <div className="brand-credit">by Ferretti Simone</div>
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
    />
  );
}

// ==========================================
// DASHBOARD E DATABASE CLOUD
// ==========================================

function Dashboard({
  userId,
  initialUsername,
}: {
  userId: string;
  initialUsername: string;
}) {
  const [activePage, setActivePage] = useState('Panoramica');
  const [username, setUsername] = useState(initialUsername);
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

  // Recupera username dal profilo Supabase.
  useEffect(() => {
    let mounted = true;

    async function loadUsername() {
      const { data, error } = await supabase
        .from('profiles')
        .select('username')
        .eq('id', userId)
        .maybeSingle();

      if (!mounted) return;

      if (error) {
        console.error('Errore caricamento profilo:', error);
      }

      if (data?.username) setUsername(data.username);
      setProfileLoading(false);
    }

    void loadUsername();

    return () => {
      mounted = false;
    };
  }, [userId]);

  // Carica gli allenamenti dal database e migra il vecchio backup.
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

          // Segna la migrazione solo dopo il completamento corretto.
          localStorage.setItem(migrationKey, 'completed');

          // Ricarica dal database per mostrare i record effettivi.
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

  const rank = getRankInfo(workouts.length);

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

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">O</div>
          <div>
            <div className="brand-name">OVERGEAR</div>
            <div className="brand-subtitle">TRAINING SYSTEM</div>
            <div className="brand-credit">by Ferretti Simone</div>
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
                {username ? username.charAt(0).toUpperCase() : '…'}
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
                              EXERCISE {String(exerciseIndex + 1).padStart(2, '0')}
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
                                onFocus={(event) => event.currentTarget.select()}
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
                                onFocus={(event) => event.currentTarget.select()}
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
                      onChange={(event) => setExerciseMuscle(event.target.value)}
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
                                onClick={() => void deleteWorkout(workout.id)}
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
                                    {exercise.muscle} · {exercise.sets.length} serie
                                  </small>
                                </div>

                                <div className="history-set-details">
                                  {exercise.sets.map((set, setIndex) => (
                                    <div
                                      className="history-set-detail"
                                      key={set.id}
                                    >
                                      <span className="history-set-label">
                                        SERIE {String(setIndex + 1).padStart(2, '0')}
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
                <h1>Esercizi<span>.</span></h1>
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
                <h1>Progressi<span>.</span></h1>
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
