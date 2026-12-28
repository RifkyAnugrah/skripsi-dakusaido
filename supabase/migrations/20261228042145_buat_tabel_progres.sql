create table public.progres (
  user_id uuid not null references auth.users (id) on delete cascade,
  id_tugas text not null check (id_tugas ~ '^[a-z0-9-]{1,64}$'),
  selesai boolean not null,
  diubah_pada timestamptz not null default now(),
  primary key (user_id, id_tugas)
);

alter table public.progres enable row level security;

revoke all on public.progres from anon, authenticated;
grant select, insert, update, delete on public.progres to authenticated;

create policy "Baca progres sendiri" on public.progres
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "Tambah progres sendiri" on public.progres
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Ubah progres sendiri" on public.progres
  for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Hapus progres sendiri" on public.progres
  for delete to authenticated using ((select auth.uid()) = user_id);

-- Perubahan terbaru menang; jam perangkat yang terlalu cepat dibatasi jam server.
create function public.jaga_progres_terbaru() returns trigger
language plpgsql security invoker set search_path = '' as $$
begin
  new.diubah_pada := least(new.diubah_pada, now());
  if tg_op = 'UPDATE' and new.diubah_pada < old.diubah_pada then
    return null;
  end if;
  return new;
end;
$$;
revoke all on function public.jaga_progres_terbaru() from public, anon, authenticated;

create trigger jaga_progres_terbaru before insert or update on public.progres
  for each row execute function public.jaga_progres_terbaru();
