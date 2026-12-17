#!/bin/sh
set -eu
# Private socket only, no TCP listener and no connection to an existing server.
dir=$(mktemp -d /tmp/habits-db.XXXXXXXX)
initdb -D "$dir/data" -U habits_test --auth=trust --no-locale -E UTF8 > "$dir/init.log"
pg_ctl -D "$dir/data" -l "$dir/server.log" -o "-k $dir -h '' -c shared_buffers=12MB" -w start
cleanup_test_database() {
  pg_ctl -D "$dir/data" -m fast -w stop && rm -rf -- "${dir:?}"
}
trap cleanup_test_database EXIT
psql -X -h "$dir" -U habits_test -d postgres -f tests/migration.sql
