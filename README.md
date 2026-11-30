# Calendra

> Every appointment, perfectly in place.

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
