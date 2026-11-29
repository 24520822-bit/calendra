# Entity relationships
```mermaid
erDiagram
  CUSTOMERS ||--o{ APPOINTMENTS : books
  STAFF ||--o{ APPOINTMENTS : handles
  USERS {
    int id PK
    string name UK
  }
  CUSTOMERS {
    int id PK
    string name
    string phone
    string note
  }
  STAFF {
    int id PK
    string name
    string phone
  }
  APPOINTMENTS {
    int id PK
    int customer_id FK
    int staff_id FK
    string title
    datetime start_time
    datetime end_time
    string status
    string note
  }
```
All tables include created_at and updated_at. Users are independent demo login identities.
