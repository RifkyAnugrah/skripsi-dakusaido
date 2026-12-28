-- Dipanggil terjadwal lewat /api/ping supaya proyek gratis tidak dijeda karena sepi.
-- Hanya mengembalikan jam server; tidak membaca tabel progres atau data pengguna.
create function public.keepalive_ping() returns timestamptz
language sql volatile security invoker set search_path = '' as $$
  select pg_catalog.clock_timestamp();
$$;

revoke all on function public.keepalive_ping() from public, anon, authenticated, service_role;
grant execute on function public.keepalive_ping() to anon;
