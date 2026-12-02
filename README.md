# Calendra

> Every appointment, perfectly in place.

## Run locally with Docker

On Windows, start Docker Desktop with Linux containers and open CMD at the
repository root. Docker installs the application dependencies and starts
PostgreSQL for you.

```cmd
if not exist .env.docker copy .env.docker.example .env.docker
notepad .env.docker
```

Set a random `POSTGRES_PASSWORD` and a separate random `JWT_SECRET` of at least
32 characters. For example, run this in CMD twice to generate two hex values:

```cmd
powershell -NoProfile -Command "$bytes = New-Object byte[] 32; [System.Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($bytes); [BitConverter]::ToString($bytes).Replace('-','').ToLowerInvariant()"
```

Save the file, then run:

```cmd
docker compose --env-file .env.docker up --build -d --wait
```

Open [Calendra](http://localhost:8080) and sign in as `Admin`. The API applies
migrations and seeds synthetic data on startup. [Health](http://localhost:8080/health)
and [Swagger](http://localhost:8080/api-docs/) are served through the same port.
Sign in as `Khoa` to try the staff-user view. Only `Admin` can delete customers
and staff members without appointment history.
If port 8080 is occupied, set `WEB_PORT` in `.env.docker` and open that port instead.

```cmd
docker compose --env-file .env.docker ps
docker compose --env-file .env.docker logs api
docker compose --env-file .env.docker down
```

The PostgreSQL volume persists after `down`. Keep the database password
consistent with the one used to initialize the volume. This setup is for a
local demo with synthetic data and publishes the web port on loopback only.

Calendra is a web-based platform for managing business
appointments and client relationships.

## Overview

Calendra helps small businesses manage appointments,
customers, and staff in a centralized system.

The project aims to replace manual scheduling methods
with a simple and reliable web application.

## Project Objectives

- Centralize customer information.
- Manage business appointments.
- Prevent overlapping staff appointments.
- Track appointment status and customer history.
- Provide a documented RESTful API.

## Planned Features

- Name-based demo login.
- Customer management.
- Staff management.
- Appointment management.
- Appointment conflict detection.
- Calendar and daily list views.
- Appointment filtering.
- Customer appointment history.
- Online API documentation.

## Technology Stack

### Frontend

- React
- TypeScript
- Vite
- Tailwind CSS
- shadcn/ui

### Backend

- Node.js
- Express
- TypeScript

### Database

- PostgreSQL
- Prisma ORM

### API Documentation

- RESTful API
- OpenAPI
- Swagger UI

## Project Status

Under development.

Day 5 includes the monthly calendar, daily appointment list, appointment
management, and customer appointment history. The scheduling screens display
Vietnam local time and support filters by staff and status.

To open the demo locally, run the API with PostgreSQL and start the client
with `npm run dev` in `client`. The client connects to
`http://localhost:3000` by default. Set `VITE_SERVER_URL` in `client/.env`
if the API runs elsewhere. Use the name `Admin` after running the server
seed against your local demo database.

## Security Note

Name-only login is intended for demonstration purposes.
This project must not use real customer data in public demos.
