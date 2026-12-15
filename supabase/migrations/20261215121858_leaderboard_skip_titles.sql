-- Leaderboard first names: skip a leading title ("Md. Rahim" shows "Rahim", "Mr Karim" shows
-- "Karim"). "Md." (Mohammad) is a common prefix in Bangladeshi names and was showing as the name.
-- A name that is only a title shows "Student".

create or replace function public.leaderboard_first_name(p_full_name text, p_email text)
returns text
language plpgsql
immutable
as $$
declare
  v_name text := nullif(trim(regexp_replace(coalesce(p_full_name, ''), '\s+', ' ', 'g')), '');
  v_words text[];
  v_word text;
begin
  if v_name is null
     or v_name like '%@%'
     or lower(v_name) = lower(split_part(coalesce(p_email, ''), '@', 1)) then
    return 'Student';
  end if;

  v_words := string_to_array(v_name, ' ');
  foreach v_word in array v_words loop
    if lower(trim(trailing '.' from v_word)) not in ('mr', 'mrs', 'ms', 'miss', 'dr', 'md', 'mst', 'mohd') then
      return left(v_word, 24);
    end if;
  end loop;
  return 'Student';
end;
$$;

update public.leaderboard_stats l
   set display_name = public.leaderboard_first_name(p.full_name, u.email),
       updated_at = now()
  from public.profiles p
  join auth.users u on u.id = p.id
 where p.id = l.user_id;
