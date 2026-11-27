-- OVERGEAR: classifica globale dei primi tre utenti per numero di sessioni.
-- Eseguire questo script nel Supabase Dashboard > SQL Editor.
-- La funzione restituisce esclusivamente username, numero di sessioni e un flag
-- booleano che permette all'interfaccia di evidenziare il proprio account.
-- Non restituisce email, UUID o altri dati personali.

create or replace function public.get_global_leaderboard()
returns table (
  username text,
  sessions bigint,
  is_you boolean
)
language sql
stable
security definer
set search_path = ''
as $function$
  select
    p.username::text as username,
    count(w.id)::bigint as sessions,
    (p.id = auth.uid()) as is_you
  from public.profiles as p
  left join public.workouts as w
    on w.user_id = p.id
  where nullif(btrim(p.username), '') is not null
  group by p.id, p.username
  order by
    count(w.id) desc,
    lower(p.username) asc,
    p.id asc
  limit 3;
$function$;

revoke all on function public.get_global_leaderboard() from public;
revoke all on function public.get_global_leaderboard() from anon;
grant execute on function public.get_global_leaderboard() to authenticated;

comment on function public.get_global_leaderboard() is
  'Returns the top three Overgear profiles by saved workout count; exposes username and count only.';
