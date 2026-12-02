# Seven-day roadmap
## Day 1 — Foundation
- [x] Approve specification and rules (documents drafted)
- [ ] Review OpenAPI contract and ERD
- [ ] Initialize client/server, install dependencies, configure routing and styling
- [ ] Configure Prisma schema, environment and gitignore
- [ ] Verify local build and commit
## Day 2 — Database and core API
- [ ] Migration and synthetic seed
- [ ] Auth and protected middleware
- [ ] Customers CRUD/search/history
- [ ] Staff list/create
## Day 3 — Appointments
- [ ] CRUD, filters, status transitions
- [ ] Conflict protection including concurrent writes
- [ ] Swagger and integration tests
## Day 4 — Frontend core
- [ ] Layout, login, customers and staff
## Day 5 — Scheduling UI
- [ ] Appointment form/table/filter, month/day calendar, history
## Day 6 — Integration
- [ ] Acceptance tests, responsive UI, deploy FE/BE/DB, online Swagger
## Day 7 — Submission
- [ ] 15 slides, 5-page Word document with script, practice demo

## Approved UX and permissions update

- [x] Replace both appointment contact selectors with searchable comboboxes. Show names and masked phone numbers and verify keyboard and mobile interaction.
- [x] Validate new customer and staff names and phone numbers consistently in forms and API requests.
- [x] Seed `Khoa` and restrict customer and staff deletion to `Admin`. Preserve all appointment history, including cancelled appointments.
- [x] Update OpenAPI. Verify permissions, validation, build, lint and appointment selection before marking complete.

## Cloud release plan

- [x] Approve the hosting providers and `production` release branch.
- [x] Create `production` from the approved `main` revision and add hosted
  build and startup configuration.
- [x] Run typechecks, builds, lint and database/API tests before publishing
  the branch.
- [ ] Prepare a dedicated Neon Free database. Verify TLS, `btree_gist`, the
  existing migration and the `Admin` and `Khoa` demo accounts.
- [ ] Connect Render and Vercel to `production`. Configure secrets and HTTPS
  URLs in the provider dashboards. Use provider-issued subdomains.
- [ ] Verify deep links, the API health check and online Swagger. Run UC01–UC03,
  including access from a physical phone on a different network.
- [ ] Record verified URLs, the deployed commit and test evidence for the
  course report.
