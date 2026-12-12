#!/bin/sh
set -e

echo ">>> Synchronizing local database schema..."
npx prisma db push --skip-generate

echo ">>> Starting Next.js application..."
exec npm start
