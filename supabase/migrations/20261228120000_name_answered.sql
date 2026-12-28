-- Has someone already answered for this name (as the signer or as a companion)?
-- Only yes/no: never the answer or its edit token. The caller's own token is
-- excluded, so editing your own answer doesn't trip it. Case, accents and
-- extra spaces are ignored.
create function public.name_answered(name text, token uuid default null) returns boolean
language sql stable security definer set search_path = '' as $$
    with norm as (
        select lower(regexp_replace(translate(trim(name),
            'áäčďéěíĺľňóôŕřšťúůýžÁÄČĎÉĚÍĹĽŇÓÔŔŘŠŤÚŮÝŽ', 'aacdeeillnoorrstuuyzAACDEEILLNOORRSTUUYZ'), '\s+', ' ', 'g')) as n
    )
    select length((select n from norm)) >= 3 and exists (
        select 1 from public.rsvp r
        where r.edit_token is distinct from token
          and exists (
              select 1 from jsonb_array_elements(r.guests) g
              where lower(regexp_replace(translate(trim(g->>'name'),
                  'áäčďéěíĺľňóôŕřšťúůýžÁÄČĎÉĚÍĹĽŇÓÔŔŘŠŤÚŮÝŽ', 'aacdeeillnoorrstuuyzAACDEEILLNOORRSTUUYZ'), '\s+', ' ', 'g')) = (select n from norm)
          )
    )
$$;

revoke execute on function public.name_answered(text, uuid) from public;
grant execute on function public.name_answered(text, uuid) to anon, authenticated;
