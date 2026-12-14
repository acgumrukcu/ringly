-- Ringly: oyuncu ilerlemesi ve tur geçmişi
-- Supabase → SQL Editor'da bir kez çalıştır (ya da `supabase db push`).

-- 1) Oyuncu başına tek satır: uygulamadaki Progress nesnesinin tamamı (jsonb).
--    Uygulama birleştirme mantığını istemcide yapar (src/features/progress/merge.ts).
create table if not exists public.progress (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  data       jsonb       not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- 2) Her bitmiş tur bir satır: ileride grafik / istatistik için.
create table if not exists public.rounds (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid        not null references auth.users (id) on delete cascade,
  category_id text        not null,
  correct     smallint    not null check (correct between 0 and 26),
  wrong       smallint    not null check (wrong between 0 and 26),
  score       integer     not null check (score >= 0),
  stars       smallint    not null check (stars between 0 and 3),
  pace        text        not null,
  played_at   timestamptz not null,
  -- aynı tur iki kez gönderilirse (çevrimdışı tekrar deneme) ikinci kayıt reddedilir
  client_id   text        not null,
  unique (user_id, client_id)
);
create index if not exists rounds_user_played_idx on public.rounds (user_id, played_at desc);

-- 3) Satır düzeyinde güvenlik: herkes yalnızca kendi verisini görür ve yazar.
alter table public.progress enable row level security;
alter table public.rounds   enable row level security;

drop policy if exists "progress: kendi satırını oku"     on public.progress;
drop policy if exists "progress: kendi satırını ekle"    on public.progress;
drop policy if exists "progress: kendi satırını güncelle" on public.progress;
create policy "progress: kendi satırını oku"      on public.progress for select to authenticated using (auth.uid() = user_id);
create policy "progress: kendi satırını ekle"     on public.progress for insert to authenticated with check (auth.uid() = user_id);
create policy "progress: kendi satırını güncelle" on public.progress for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "rounds: kendi turlarını oku" on public.rounds;
drop policy if exists "rounds: kendi turunu ekle"   on public.rounds;
create policy "rounds: kendi turlarını oku" on public.rounds for select to authenticated using (auth.uid() = user_id);
create policy "rounds: kendi turunu ekle"   on public.rounds for insert to authenticated with check (auth.uid() = user_id);

-- 4) Hesap silme (App Store kuralı 5.1.1(v): hesap açılabiliyorsa uygulama içinden silinebilmeli).
--    Yalnızca çağıran kullanıcının kendi hesabını siler; progress ve rounds cascade ile gider.
create or replace function public.delete_my_account()
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null then
    raise exception 'not authenticated';
  end if;
  delete from auth.users where id = auth.uid();
end;
$$;

revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
