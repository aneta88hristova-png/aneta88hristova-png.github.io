# Textura

En plattform för att sälja målningar.

## Struktur

- `services/` – microservices (auth, painting, api-gateway)
- `frontend/` – Angular-app (skapas senare)
- `docker-compose.yml` – startar databasen

## Krav

- Node.js (v18+)
- Docker Desktop

## Starta databasen

```bash
docker compose up -d