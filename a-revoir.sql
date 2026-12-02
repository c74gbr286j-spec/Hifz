-- HIFZ — table « À revoir » (à exécuter une fois dans Supabase → SQL Editor)
-- Crée uniquement la table hifz_a_revoir. Ne touche ni à AKHAWAT ni aux mémorisations.
create table if not exists public.hifz_a_revoir (
  user_id    uuid        not null default auth.uid() references auth.users(id) on delete cascade,
  sourate    smallint    not null check (sourate between 1 and 114),
  verset     smallint    not null check (verset between 1 and 286),
  created_at timestamptz not null default now(),
  primary key (user_id, sourate, verset)
);

alter table public.hifz_a_revoir enable row level security;

create policy "hifz revoir lecture perso"      on public.hifz_a_revoir for select to authenticated using (auth.uid() = user_id);
create policy "hifz revoir ajout perso"        on public.hifz_a_revoir for insert to authenticated with check (auth.uid() = user_id);
create policy "hifz revoir modification perso" on public.hifz_a_revoir for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "hifz revoir suppression perso"  on public.hifz_a_revoir for delete to authenticated using (auth.uid() = user_id);
