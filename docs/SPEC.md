# Calendra — Specification v1.0.0
Approved scope: single business, single administrator role, solo developer, seven days. English UI. Demo data only.

## Stack
React, TypeScript, Vite, React Router, Tailwind, shadcn/ui, Lucide, FullCalendar, Axios, TanStack Query, React Hook Form, Zod. Node.js, Express, TypeScript, Prisma, PostgreSQL, Swagger/OpenAPI 3, Vitest and Supertest. Vercel + Railway/Render.

## Functional scope
- FR-01: Name-only login against seeded users, JWT session, protected routes, logout. Demo authentication is not production security.
- FR-02: Customer list, create, edit, delete, search by name/phone, detail and appointment history.
- FR-03: Staff list and create; use staff in filters and appointment forms.
- FR-04: Appointment list, detail, create, update, cancel, status transitions, conflict detection; filter by date, status, staff.
- FR-05: Month calendar and daily list, date selection pre-fills form, event selection opens detail.
- P1: dashboard only after MVP. Exclude public booking, payments, notifications, multi-tenancy and complex RBAC.

## Data model
All IDs integer autoincrement; created_at and updated_at timestamps on every table.
- users: id, name unique (100 chars).
- customers: id, name (100), phone (20), note nullable.
- staff: id, name (100), phone (20).
- appointments: id, customer_id FK, staff_id FK, title (150), start_time/end_time timestamptz, status enum pending/confirmed/completed/cancelled, note nullable.
Both foreign keys restrict deletion. Index customer_id, staff_id, start_time, status. Prisma migrations and synthetic seed data.

## Business rules
BR-001/002: Customer and staff must exist (404).
BR-003/004: End > start; new appointments cannot start in the past (400).
BR-005/006/007/008: Same staff, non-cancelled appointments overlap iff newStart < existingEnd AND newEnd > existingStart; adjacent bookings allowed; exclude own ID during update. Conflict returns 409 APPOINTMENT_CONFLICT.
BR-009: Completed/cancelled appointments cannot be edited.
BR-010: Customers with appointment history cannot be deleted (409).
BR-011: DELETE appointment means cancellation, not physical removal.
BR-012: pending -> confirmed/cancelled; confirmed -> completed/cancelled; terminal states cannot transition. Invalid transitions return 409.
BR-013: Cannot complete before start time.
Concurrency: use PostgreSQL exclusion constraint with btree_gist and tstzrange(start_time,end_time,'[)') for non-cancelled records; map constraint violation to 409. Also validate end > start at DB level.

## API
Base /api/v1; see openapi.yaml. Swagger UI at /api-docs, health at /health. JSON camelCase, ISO 8601 timestamps with offsets on input, UTC on output. Standard success {success:true,data,message?}; error {success:false,error:{code,message}}; paginated lists add meta {page,limit,total,totalPages}. Date filters use Asia/Ho_Chi_Minh; from inclusive/to exclusive; calendar returns appointments overlapping visible interval. Customer names 2–100, phones 8–15 digits after normalization, notes max 1000; appointment title 2–150. Validate client and server.

## UI
Modern SaaS dashboard, Inter, indigo #4F46E5, background #F8FAFC, surface #FFFFFF, text #0F172A, border #E2E8F0. Sidebar 240px, header 64px. Pending amber, confirmed blue, completed green, cancelled red; always show text. Routes /login, /calendar (default), /appointments, /customers, /customers/:id, /staff, fallback 404. Responsive desktop/tablet/mobile; loading, empty, errors, accessible labels, confirmations and toast feedback.

## Acceptance
Adjacent slots and different staff succeed; all overlap shapes fail for same staff; cancelled slots become available; self-update works; conflicting update fails; concurrent overlapping requests yield one success and one 409; invalid times fail; missing FK returns 404; terminal transitions fail; customer history protected; unauthorized API returns 401. Production builds, online Swagger and deployed FE/BE/DB required. Deliver PPT 15 slides and Word ~5 pages with script.
