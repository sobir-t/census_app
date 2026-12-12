# Census App

Practice UI, REST API and PostgreSQL testing against the same household data. Use fictional people and addresses only. This local sandbox uses public development credentials and has no production deployment configuration.

## Start locally

Install Docker with Compose v2 and start the Docker engine. Run these commands from a terminal.

```sh
git clone https://github.com/sobir-t/census_app.git
cd census_app
docker compose up --build -d
docker compose ps
```

The first build downloads dependencies. The app builds from this checkout and waits for PostgreSQL. On every start it runs `prisma db push --skip-generate` to synchronize the schema, without applying migration files. Use a disposable database. Check `docker compose logs app postgres` if startup fails. If a port is occupied, stop the conflicting local service before retrying.

| Service | Local address | Use |
| --- | --- | --- |
| App | http://localhost:3000 | Register and log in |
| Health | http://localhost:3000/api/health | Expect HTTP 200 and `{"status":"ok"}` for application liveness |
| Swagger UI | http://localhost:5051 | Try requests from [openapi.yaml](openapi.yaml) |
| pgAdmin | http://localhost:5050 | Sign in with `admin@admin.com` and password `admin` |
| PostgreSQL | localhost port 5432 | Connect from a desktop SQL client |

For PostgreSQL use database `census_app`, username `postgres` and password `postgres`. In pgAdmin register a server with hostname `postgres` because pgAdmin runs inside Compose. Services bind to the local loopback interface. Set AUTH_SECRET in your shell to override the development default.

## Practice across three layers

1. Register a unique address such as fake-user-001@example.com. Create a fictional household and a record with relationship SELF.
2. In Swagger UI, send the same email and password to `POST /api/auth/token`. Copy the returned `accessToken` into **Authorize**. Check your identity with `GET /api/auth/whoami`.
3. Retrieve records using `GET /api/record/relative/user?email=fake-user-001@example.com`. Compare the result with the UI and database using the [Prisma schema](prisma/schema.prisma).
4. Edit a record and verify persistence after reloading. Repeat with a second account to test data isolation. Use distinct users for parallel tests.

## Stop or reset

Run `docker compose down` to stop services and keep data. **Running `docker compose down -v` permanently deletes this Compose project's PostgreSQL and pgAdmin volumes.** Use it only for a full practice reset. Start again with the command above and register new users.

## Local checks

With Node.js 22 and npm, run `npm ci`, `npx prisma generate`, `npm run lint`, `npm run typecheck` and `npm run build`. The [Dockerfile](Dockerfile) generates the Prisma client during the build.
