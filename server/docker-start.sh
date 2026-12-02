#!/bin/sh
set -eu

database_password=$(node -p 'encodeURIComponent(process.env.POSTGRES_PASSWORD)')
export DATABASE_URL="postgresql://calendra:${database_password}@db:5432/calendra?schema=public"
unset POSTGRES_PASSWORD

npm run db:deploy
npm run db:seed
exec node dist/server.js
