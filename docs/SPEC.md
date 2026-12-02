# Calendra - Software Requirements Specification

Version: 1.0.1

## 1. Project Overview

### 1.1. Introduction

Calendra is a web-based appointment and customer
management platform designed for small businesses.

The system provides a centralized solution for
managing customers, staff, and business appointments.

### 1.2. Problem Statement

Manual appointment management can lead to:

- Overlapping appointments.
- Inconsistent customer information.
- Difficulty tracking appointment history.
- Inefficient staff scheduling.

### 1.3. Project Objectives

- Simplify appointment management.
- Centralize customer information.
- Prevent staff scheduling conflicts.
- Provide calendar and daily appointment views.
- Provide a documented RESTful API.

### 1.4. Project Constraints

- Development duration: 7 days.
- Development team: 1 developer.
- Single business.
- Demo administrator and staff-user accounts.
- English user interface.
- Synthetic demonstration data only.

## 2. Project Scope

### 2.1. In Scope (MVP)

- Name-based demo authentication.
- Customer management.
- Staff management.
- Appointment management.
- Appointment conflict detection.
- Monthly calendar view.
- Daily appointment list.
- Appointment filtering.
- Customer appointment history.
- RESTful API documentation.
- Application deployment.

### 2.2. Optional Features (P1)

- Dashboard with appointment statistics.

Optional features must only be implemented
after all MVP requirements are completed.

### 2.3. Out of Scope

- Public appointment booking.
- Online payments.
- Email and SMS notifications.
- Multiple businesses.
- Complex role-based access control.
- External calendar synchronization.
- Microservice architecture.

## 3. Technology Stack

### 3.1. Frontend

| Technology      | Responsibility             |
| --------------- | -------------------------- |
| React           | User interface             |
| TypeScript      | Type safety                |
| Vite            | Development and build tool |
| React Router    | Client-side routing        |
| Tailwind CSS    | Styling                    |
| shadcn/ui       | Reusable UI components     |
| Lucide React    | Icons                      |
| FullCalendar    | Calendar interface         |
| Axios           | HTTP requests              |
| TanStack Query  | Server state management    |
| React Hook Form | Form management            |
| Zod             | Input validation           |

### 3.2. Backend

| Technology | Responsibility              |
| ---------- | --------------------------- |
| Node.js    | JavaScript runtime          |
| Express    | REST API framework          |
| TypeScript | Type safety                 |
| Prisma     | Database access             |
| Zod        | Request validation          |
| JWT        | Demo authentication session |

### 3.3. Database

- PostgreSQL.
- Prisma migrations.
- Synthetic seed data.

### 3.4. Testing

- Vitest.
- Supertest.

### 3.5. API Documentation

- OpenAPI 3.
- Swagger UI.

### 3.6. Deployment

Approved coursework release plan.

- Release branch: `production`, created from the approved revision on
  `main`. Connect cloud deployments to `production` and keep normal
  development on `main`.
- Frontend: Vercel Hobby, using the provider-assigned `*.vercel.app` URL.
- Backend: Render Free Web Service, using its `*.onrender.com` HTTPS URL.
- Database: a dedicated Neon Free PostgreSQL database with TLS and
  `btree_gist` support. Apply the existing Prisma migration and seed only
  synthetic data for the hosted demo.
- Keep the database connection string and JWT secret in the backend
  hosting settings. Configure the frontend API URL and the backend's
  allowed frontend origin with the issued HTTPS URLs.
- The hosted build is a coursework demo. Name-only login remains the
  demo authentication method. A first API request after idle time can
  take longer while the service starts.

## 4. Functional Requirements

### FR-01: Authentication

The system shall allow administrators to:

- Log in using a registered name. The seeded demo accounts are `Admin`
  (administrator) and `Khoa` (staff user).
- Receive a JWT session token.
- Access protected application pages.
- Log out of the application.

Authentication is intended for demonstration only.
Name-only login is not production-grade security.
Only `Admin` can delete customer or staff records. Other authenticated
demo users can use the remaining features and receive HTTP 403 if they
call either deletion endpoint.

### FR-02: Customer Management

The system shall allow administrators to:

- View the customer list.
- Create a customer.
- View customer details.
- Update customer information.
- For `Admin`, delete customers without appointment history.
- Search customers by name or phone number.
- View customer appointment history.

### FR-03: Staff Management

The system shall allow administrators to:

- View the staff list.
- Create a staff member.
- Select staff when creating appointments.
- Filter appointments by staff.

Administrators can delete staff members without appointment history.
Staff editing is outside the MVP.

### FR-04: Appointment Management

The system shall allow administrators to:

- View the appointment list.
- View appointment details.
- Create appointments.
- Update eligible appointments.
- Cancel eligible appointments.
- Change appointment status.
- Filter appointments by date, status, and staff.

Each appointment must include:

- Customer.
- Staff member.
- Title.
- Start time.
- End time.
- Status.

Notes are optional.

The appointment form uses searchable customer and staff comboboxes.
Search accepts a name or phone number. Each result shows the contact
name and masks all phone digits except the first two and last three.
The fields sit side by side on desktop and stack on smaller screens.

The system must prevent overlapping appointments
for the same staff member.

### FR-05: Calendar Management

The system shall provide:

- A monthly calendar view.
- A daily appointment list.
- Appointment status indicators.
- Date selection to pre-fill appointment forms.
- Event selection to view appointment details.
- Filtering by staff and appointment status.

## 5. Non-functional Requirements

### NFR-01: Usability

- Consistent English user interface.
- Responsive desktop, tablet, and mobile layouts.
- Clear navigation and form labels.
- Loading, empty, and error states.
- Confirmation for destructive actions.
- User feedback through toast notifications.

### NFR-02: Security

- Protect private API endpoints.
- Validate requests on the server.
- Validate forms on the client.
- Configure CORS for the frontend origin.
- Store secrets in environment variables.
- Never commit real credentials.
- Use synthetic demonstration data only.

### NFR-03: Maintainability

- Use TypeScript strict mode.
- Separate frontend and backend responsibilities.
- Use reusable UI components.
- Separate routes, controllers, and services.
- Follow consistent naming conventions.

### NFR-04: Data Integrity

- Enforce foreign key relationships.
- Prevent overlapping staff appointments.
- Preserve appointment history.
- Enforce valid appointment status transitions.
- Protect against concurrent booking conflicts.

### NFR-05: Deployability

- Frontend production build must succeed.
- Backend production build must succeed.
- Database migrations must be reproducible.
- API documentation must be accessible online.

## 6. Data Model

### 6.1. General Rules

- All primary keys are auto-incrementing integers.
- Every table includes created_at and updated_at.
- Database fields use snake_case.
- Application fields use camelCase.
- Store timestamps in UTC.
- Display appointment times in Asia/Ho_Chi_Minh.

### 6.2. Users

| Field      | Type         | Constraint       |
| ---------- | ------------ | ---------------- |
| id         | Integer      | Primary key      |
| name       | Varchar(100) | Required, unique |
| created_at | Timestamptz  | Required         |
| updated_at | Timestamptz  | Required         |

### 6.3. Customers

| Field      | Type         | Constraint  |
| ---------- | ------------ | ----------- |
| id         | Integer      | Primary key |
| name       | Varchar(100) | Required    |
| phone      | Varchar(20)  | Required    |
| note       | Text         | Optional    |
| created_at | Timestamptz  | Required    |
| updated_at | Timestamptz  | Required    |

### 6.4. Staff

| Field      | Type         | Constraint  |
| ---------- | ------------ | ----------- |
| id         | Integer      | Primary key |
| name       | Varchar(100) | Required    |
| phone      | Varchar(20)  | Required    |
| created_at | Timestamptz  | Required    |
| updated_at | Timestamptz  | Required    |

### 6.5. Appointments

| Field       | Type         | Constraint       |
| ----------- | ------------ | ---------------- |
| id          | Integer      | Primary key      |
| customer_id | Integer      | Foreign key      |
| staff_id    | Integer      | Foreign key      |
| title       | Varchar(150) | Required         |
| start_time  | Timestamptz  | Required         |
| end_time    | Timestamptz  | Required         |
| status      | Enum         | Default: pending |
| note        | Text         | Optional         |
| created_at  | Timestamptz  | Required         |
| updated_at  | Timestamptz  | Required         |

### 6.6. Relationships

- One customer can have many appointments.
- One staff member can have many appointments.
- Each appointment belongs to one customer.
- Each appointment belongs to one staff member.
- Foreign keys must restrict deletion.

### 6.7. Indexes

Create indexes for:

- appointments.customer_id
- appointments.staff_id
- appointments.start_time
- appointments.status

Refer to ERD.md for the database diagram.

## 7. Business Rules

### 7.1. Appointment Validation

- BR-001: The selected customer must exist.
- BR-002: The selected staff member must exist.
- BR-003: End time must be greater than start time.
- BR-004: New appointments cannot start in the past.

### 7.2. Appointment Conflict Detection

- BR-005: Appointments for the same staff member
  must not overlap.
- BR-006: Cancelled appointments do not block
  available time slots.
- BR-007: Adjacent appointments are allowed.
- BR-008: Exclude the current appointment when
  checking conflicts during an update.

Two appointments overlap when:

    newStart < existingEnd
    AND
    newEnd > existingStart

Conflicts must return:

- HTTP status: 409.
- Error code: APPOINTMENT_CONFLICT.

### 7.3. Appointment Lifecycle

- BR-009: Completed and cancelled appointments
  cannot be edited.
- BR-010: Customers with appointment history
  cannot be deleted.
- BR-011: Deleting an appointment means cancellation,
  not physical deletion.
- BR-012: Only valid status transitions are allowed.
- BR-013: An appointment cannot be completed
  before its start time.
- BR-014: Staff with appointment history cannot be deleted.
  Both contact deletion restrictions include cancelled appointments and return HTTP 409.

### 7.4. Appointment Status

Available statuses:

- pending
- confirmed
- completed
- cancelled

Allowed transitions:

| Current   | Allowed next status  |
| --------- | -------------------- |
| pending   | confirmed, cancelled |
| confirmed | completed, cancelled |
| completed | None                 |
| cancelled | None                 |

Invalid transitions return HTTP 409.

### 7.5. Database-Level Integrity

- Enforce end_time > start_time.
- Use PostgreSQL btree_gist extension.
- Use an exclusion constraint for overlapping
  non-cancelled staff appointments.
- Use tstzrange(start_time, end_time, '[)').
- Map database overlap violations to HTTP 409.
- Prevent conflicts from concurrent requests.

## 8. API Requirements

### 8.1. General Conventions

- API base path: /api/v1.
- Health endpoint: /health.
- Swagger UI: /api-docs.
- Request and response format: JSON.
- JSON properties use camelCase.
- Input timestamps use ISO 8601 with an offset.
- Output timestamps use UTC.

### 8.2. API Resources

- Authentication.
- Customers.
- Staff.
- Appointments.

Refer to openapi.yaml for the complete API contract.

### 8.3. Success Response

    {
      "success": true,
      "data": {},
      "message": "Optional message"
    }

### 8.4. Error Response

    {
      "success": false,
      "error": {
        "code": "ERROR_CODE",
        "message": "Error description"
      }
    }

### 8.5. Pagination

Paginated responses include:

    {
      "page": 1,
      "limit": 10,
      "total": 100,
      "totalPages": 10
    }

Pagination metadata is returned in the meta property.

### 8.6. HTTP Status Codes

| Code | Meaning               |
| ---- | --------------------- |
| 200  | Successful request    |
| 201  | Resource created      |
| 400  | Invalid request       |
| 401  | Unauthorized          |
| 403  | Forbidden             |
| 404  | Resource not found    |
| 409  | Business conflict     |
| 500  | Internal server error |

### 8.7. Validation

- New customer or staff name: 2-100 characters after trimming.
  Accept Unicode letters, combining marks, digits and spaces.
- New customer or staff phone: 8-15 digits, with no separators.
- Appointment title: 2-150 characters.
- Notes: maximum 1000 characters.
- Customer and staff references must exist.
- Appointment timestamps must be valid.

Validation must be performed on both
the frontend and backend.

### 8.8. Date Filtering

- Business timezone: Asia/Ho_Chi_Minh.
- Start boundary is inclusive.
- End boundary is exclusive.
- Calendar queries return appointments
  overlapping the requested interval.

## 9. User Interface Requirements

### 9.1. Design Direction

- Modern SaaS dashboard.
- Clean and consistent layout.
- English user interface.
- Inter font family.
- Responsive design.

### 9.2. Design Tokens

| Token         | Value   |
| ------------- | ------- |
| Primary       | #4F46E5 |
| Background    | #F8FAFC |
| Surface       | #FFFFFF |
| Text          | #0F172A |
| Border        | #E2E8F0 |
| Sidebar width | 240px   |
| Header height | 64px    |

### 9.3. Status Colors

| Status    | Color |
| --------- | ----- |
| pending   | Amber |
| confirmed | Blue  |
| completed | Green |
| cancelled | Red   |

Status indicators must include text labels
and must not rely on color alone.

### 9.4. Application Routes

| Route          | Page             |
| -------------- | ---------------- |
| /login         | Login            |
| /calendar      | Calendar         |
| /appointments  | Appointments     |
| /customers     | Customers        |
| /customers/:id | Customer Details |
| /staff         | Staff            |

The default authenticated route is /calendar.

Unknown routes display a 404 page.

### 9.5. Shared UI Requirements

- Loading indicators.
- Empty states.
- Error messages.
- Accessible form labels.
- Confirmation dialogs.
- Toast notifications.
- Responsive navigation.

## 10. Acceptance Criteria

### 10.1. Authentication

- AC-01: A registered user can log in.
- AC-02: Protected API requests without valid
  authentication return HTTP 401.

### 10.2. Customer Management

- AC-03: Customers can be created and updated.
- AC-04: Customers can be searched by name or phone.
- AC-05: Customers with appointment history
  cannot be deleted and return HTTP 409.

### 10.3. Appointment Management

- AC-06: Valid appointments can be created.
- AC-07: Invalid time ranges return HTTP 400.
- AC-08: Missing customer or staff returns HTTP 404.
- AC-09: New appointments cannot start in the past.
- AC-10: Adjacent appointments are allowed.
- AC-11: Overlapping appointments for the same
  staff member return HTTP 409.
- AC-12: Overlapping appointments for different
  staff members are allowed.
- AC-13: Cancelled appointments release time slots.
- AC-14: Updating an appointment does not conflict
  with its own existing time range.
- AC-15: Updates conflicting with other appointments
  return HTTP 409.
- AC-16: Invalid status transitions return HTTP 409.
- AC-17: Completed and cancelled appointments
  cannot be edited.
- AC-18: Concurrent overlapping booking requests
  produce one success and one HTTP 409.
- AC-19: Appointments cannot be completed
  before their start time.

### 10.4. Calendar

- AC-20: Monthly calendar displays appointments.
- AC-21: Daily list displays selected-day appointments.
- AC-22: Staff and status filters work correctly.
- AC-23: Selecting a date pre-fills the form.
- AC-24: Selecting an event opens its details.

### 10.5. Deployment

- AC-25: Frontend production build succeeds.
- AC-26: Backend production build succeeds.
- AC-27: Database migrations succeed.
- AC-28: Swagger UI is accessible online.
- AC-29: Deployed frontend communicates with
  the deployed backend and database.
- AC-30: The hosted demo opens on a physical phone outside the development
  machine's network. Both demo accounts can log in, and the three
  acceptance scenarios pass against the hosted services.

## 11. Project Deliverables

- GitHub source code repository.
- Deployed frontend application.
- Deployed backend REST API.
- PostgreSQL database.
- Online Swagger API documentation.
- Project documentation.
- PowerPoint presentation with 15 slides.
- Word document of approximately 5 pages,
  including project description and presentation script.
