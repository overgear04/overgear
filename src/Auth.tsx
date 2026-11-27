
import { useState, type FormEvent } from 'react';
import { supabase } from './lib/supabaseClient';

type AuthMode = 'login' | 'register';

export default function Auth() {
  const [mode, setMode] = useState<AuthMode>('register');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setInfo('');

    const cleanEmail = email.trim().toLowerCase();
    const cleanUsername = username.trim().toLowerCase();

    if (mode === 'register') {
      if (!/^[a-z0-9_]{3,20}$/.test(cleanUsername)) {
        setError(
          'Username non valido: usa da 3 a 20 lettere, numeri o underscore.',
        );
        return;
      }

      if (password.length < 8) {
        setError('La password deve avere almeno 8 caratteri.');
        return;
      }
    }

    setBusy(true);

    try {
      if (mode === 'register') {
        const { data, error: signUpError } = await supabase.auth.signUp({
          email: cleanEmail,
          password,
          options: {
            data: { username: cleanUsername },
            emailRedirectTo: window.location.origin,
          },
        });

        if (signUpError) throw signUpError;

        if (data.session) {
          setInfo('Account creato. Benvenuto in Overgear.');
        } else {
          setInfo(
            'Registrazione ricevuta. Controlla la tua email per confermare l’account.',
          );
        }
      } else {
        const { error: loginError } = await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password,
        });

        if (loginError) throw loginError;

        setInfo('Accesso effettuato.');
      }
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Errore imprevisto.';

      if (
        message.includes('profiles_username_unique') ||
        message.toLowerCase().includes('duplicate key') ||
        message.toLowerCase().includes('already exists')
      ) {
        setError('Questo username è già occupato. Scegline un altro.');
      } else if (message.includes('Database error saving new user')) {
        setError(
          'Impossibile creare il profilo. Lo username potrebbe essere già utilizzato.',
        );
      } else {
        setError(message);
      }
    } finally {
      setBusy(false);
    }
  }

  function changeMode(nextMode: AuthMode) {
    setMode(nextMode);
    setError('');
    setInfo('');
  }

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

        <div className="auth-eyebrow">
          <span className="status-dot" />
          YOUR PERSONAL TRAINING SPACE
        </div>

        <h1 className="auth-title">
          {mode === 'register' ? (
            <>CREATE YOUR<br /><span>ACCOUNT.</span></>
          ) : (
            <>WELCOME<br /><span>BACK.</span></>
          )}
        </h1>

        <p className="auth-description">
          {mode === 'register'
            ? 'Crea il tuo account personale e inizia a registrare i tuoi progressi.'
            : 'Accedi al tuo spazio personale e ritrova i tuoi allenamenti.'}
        </p>

        <div className="auth-tabs">
          <button
            type="button"
            className={mode === 'register' ? 'selected' : ''}
            onClick={() => changeMode('register')}
          >
            REGISTRATI
          </button>

          <button
            type="button"
            className={mode === 'login' ? 'selected' : ''}
            onClick={() => changeMode('login')}
          >
            ACCEDI
          </button>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          {mode === 'register' && (
            <label className="field">
              <span>USERNAME UNICO</span>
              <input
                type="text"
                value={username}
                onChange={(event) =>
                  setUsername(
                    event.target.value.toLowerCase().replace(/\s/g, ''),
                  )
                }
                placeholder="Es. simone_04"
                minLength={3}
                maxLength={20}
                pattern="[a-zA-Z0-9_]{3,20}"
                autoComplete="username"
                required
              />
              <small>3–20 caratteri: lettere, numeri e underscore.</small>
            </label>
          )}

          <label className="field">
            <span>EMAIL</span>
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="nome@email.com"
              autoComplete="email"
              required
            />
          </label>

          <label className="field">
            <span>PASSWORD</span>
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Almeno 8 caratteri"
              minLength={8}
              autoComplete={
                mode === 'register' ? 'new-password' : 'current-password'
              }
              required
            />
          </label>

          {error && (
            <div className="auth-message error" role="alert">
              {error}
            </div>
          )}

          {info && (
            <div className="auth-message success" role="status">
              {info}
            </div>
          )}

          <button
            type="submit"
            className="auth-submit"
            disabled={busy}
          >
            {busy
              ? 'ATTENDI...'
              : mode === 'register'
                ? 'CREA ACCOUNT'
                : 'ACCEDI A OVERGEAR'}
            <span>↗</span>
          </button>
        </form>

        <p className="auth-privacy">
          Ogni account dispone del proprio spazio personale.
          I tuoi allenamenti non sono condivisi con gli altri utenti.
        </p>

        <div className="auth-footer">
          OVERGEAR © 2026 · ENGINEERED FOR PROGRESS
        </div>
      </section>
    </main>
  );
}
