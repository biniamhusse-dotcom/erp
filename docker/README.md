# MISESO ERP — Docker Quick Start

Prerequisites: **Docker Desktop** running.

## 1. Start the stack

```powershell
cd C:\Users\COMPUTER\Documents\miseso
docker compose up -d db web stats
```

Wait ~30 s for MySQL to initialize. The first run auto-loads:
- `database/schema.sql`
- `database/boq_schema.sql`

## 2. Seed demo data (one-shot)

```powershell
docker compose --profile seed run --rm seeder
```

This installs `bcrypt`, `mysql-connector-python`, `flask` and runs `seed.py`.

## 3. Open the app

| URL | What |
|-----|------|
| http://localhost:8080 | Login page (`index.html`) |
| http://localhost:8080/dashboard.html | Dashboard |
| http://localhost:8080/pages/projects.html | Projects module |
| http://localhost:5000/api/stats | Python stats microservice |
| http://localhost:5000/health | Stats health check |

Login with any seeded role, e.g. `ceo@miseso.et` / `demo1234`.

## 4. Stop / reset

```powershell
docker compose down              # stop containers, keep data
docker compose down -v           # stop + delete the MySQL volume (full reset)
```

## 5. Custom credentials

Copy `docker/.env.example` to `.env` in the project root and edit values.
