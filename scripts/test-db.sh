#!/usr/bin/env bash
# Corre los tests de base de datos contra un Postgres local descartable.
# Uso: PGTEST_URL=postgres://postgres@localhost:5432/postgres pnpm test:db
set -euo pipefail
cd "$(dirname "$0")/.."
base="${PGTEST_URL:?Definí PGTEST_URL con un superusuario de un Postgres de prueba}"
db="gym_saas_test_$$"
psql "$base" -qc "create database $db"
trap 'psql "$base" -qc "drop database if exists $db with (force)"' EXIT
url="${base%/*}/$db"
psql "$url" -q -v ON_ERROR_STOP=1 -c "do \$\$ begin
  if not exists (select from pg_roles where rolname = 'anon') then create role anon nologin; end if;
  if not exists (select from pg_roles where rolname = 'authenticated') then create role authenticated nologin; end if;
  if not exists (select from pg_roles where rolname = 'service_role') then create role service_role nologin bypassrls; end if;
end \$\$"
psql "$url" -q -v ON_ERROR_STOP=1 -f supabase/tests/_stub.sql
for f in supabase/migrations/*.sql; do
  psql "$url" -q -v ON_ERROR_STOP=1 -1 -f "$f" >/dev/null
done
psql "$url" -q -v ON_ERROR_STOP=1 -f supabase/tests/db_test.sql
