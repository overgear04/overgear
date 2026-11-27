-- OVERGEAR: classifica globale dei primi tre utenti per volume totale movimentato.
-- Il volume di ogni serie è peso x ripetizioni.
-- Vengono restituiti solo username, volume, sessioni e flag dell'utente corrente.

drop function if exists public.get_global_leaderboard();

create function public.get_global_leaderboard()
returns table (
  username text,
  total_volume numeric,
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
    coalesce(volume_stats.total_volume, 0)::numeric as total_volume,
    coalesce(session_stats.sessions, 0)::bigint as sessions,
    (p.id = auth.uid()) as is_you
  from public.profiles as p

  left join lateral (
    select
      coalesce(
        sum(
          case
            when coalesce(training_set.value->>'weight', '') ~ '^[0-9]+([.][0-9]+)?$'
             and coalesce(training_set.value->>'reps', '') ~ '^[0-9]+([.][0-9]+)?$'
            then
              (training_set.value->>'weight')::numeric
              *
              (training_set.value->>'reps')::numeric
            else 0::numeric
          end
        ),
        0
      )::numeric as total_volume
    from public.workouts as w
    cross join lateral jsonb_array_elements(
      case
        when jsonb_typeof(w.exercises::jsonb) = 'array'
          then w.exercises::jsonb
        else '[]'::jsonb
      end
    ) as exercise(value)
    cross join lateral jsonb_array_elements(
      case
        when jsonb_typeof(exercise.value->'sets') = 'array'
          then exercise.value->'sets'
        else '[]'::jsonb
      end
    ) as training_set(value)
    where w.user_id = p.id
  ) as volume_stats on true

  left join lateral (
    select count(*)::bigint as sessions
    from public.workouts as w
    where w.user_id = p.id
  ) as session_stats on true

  where nullif(btrim(p.username), '') is not null

  order by
    coalesce(volume_stats.total_volume, 0) desc,
    lower(p.username) asc,
    p.id asc

  limit 3;
$function$;

revoke all on function public.get_global_leaderboard() from public;
revoke all on function public.get_global_leaderboard() from anon;
grant execute on function public.get_global_leaderboard() to authenticated;

comment on function public.get_global_leaderboard() is
  'Returns the top three Overgear profiles ordered by total training volume (weight x reps); exposes username, volume, session count and current-user flag only.';
