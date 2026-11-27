OVERGEAR — AVATAR + GLOBAL LEADERBOARD UPDATE

CONTENUTO
- src/App.tsx
- src/App.css
- public/avatars/ (25 ritratti avatar .webp)
- supabase/get_global_leaderboard.sql (funzione SQL per la classifica)

PRIMA: ATTIVARE LA CLASSIFICA SU SUPABASE
1. Apri il progetto Supabase.
2. Vai in SQL Editor > New query.
3. Apri il file supabase/get_global_leaderboard.sql incluso in questo archivio.
4. Copia tutto il contenuto, incollalo nel SQL Editor ed esegui la query.

La funzione legge profiles.id/profiles.username e conta le righe in workouts per user_id.
Restituisce soltanto username, conteggio sessioni e un flag booleano per evidenziare il proprio account. Non restituisce email o UUID. L'esecuzione è consentita agli utenti autenticati.

INSTALLAZIONE NEL PROGETTO
1. Estrai questo archivio nella cartella principale del progetto Overgear.
2. Conferma la sostituzione di src/App.tsx e src/App.css.
3. Mantieni public/avatars: contiene le immagini degli avatar.
4. Dal Terminale, nella cartella del progetto, esegui: npm run build
5. Se la compilazione è corretta, avvia: npm run dev

FUNZIONAMENTO CLASSIFICA
- Mostra esclusivamente i primi tre profili con username, ordinati per numero di allenamenti salvati (decrescente).
- Include i profili presenti in public.profiles con username non vuoto, anche se hanno zero sessioni.
- Il numero di sessioni deriva dal conteggio delle righe in public.workouts.
- Si aggiorna quando cambia il totale degli allenamenti dell'account e tramite il pulsante AGGIORNA CLASSIFICA.
- Le modifiche non richiedono colonne o tabelle aggiuntive.

NOTA
La funzione presuppone che il progetto usi le tabelle public.profiles (id, username) e public.workouts (user_id), coerentemente con le query già presenti in App.tsx. Se l'installazione SQL segnala che una colonna o tabella non esiste, fermati e conserva il backup: significa che lo schema effettivo del database differisce da quello utilizzato dall'app.

Gli avatar restano salvati in user metadata Supabase dentro persona.equippedAvatar. Gli sblocchi sono basati sul numero di allenamenti presenti nello storico cloud.
