# Amass System Architecture

**Version:** 1.0
**Last Updated:** December 27, 2025

---

## System Overview Diagram

```mermaid
graph TB
    subgraph "Frontend Applications"
        CRM[Customer CRM]
        CT[Container Tracking]
        RM[Role Management]
        QD[Quote Dashboard]
    end

    subgraph "API Gateway"
        AUTH[Authentication API]
        RATES[Rates API]
        SHIP[Shipments API]
        USERS[Users API]
    end

    subgraph "Core Services"
        NEWTON[Newton Rate Engine]
        QUOTE[Quote Service]
        TRACK[Tracking Service]
        NOTIFY[Notification Service]
    end

    subgraph "Data Layer"
        XANO[(Xano Database)]
        CACHE[(Redis Cache)]
    end

    subgraph "External Services"
        CARRIER[Carrier APIs]
        GOOGLE[Google OAuth]
        EMAIL[Email Service]
    end

    CRM --> AUTH
    CT --> AUTH
    RM --> AUTH
    QD --> AUTH

    AUTH --> XANO
    RATES --> NEWTON
    SHIP --> TRACK
    USERS --> XANO

    NEWTON --> CACHE
    NEWTON --> XANO
    QUOTE --> NEWTON
    TRACK --> CARRIER
    NOTIFY --> EMAIL

    AUTH --> GOOGLE
```

---

## Authentication Flow

```mermaid
sequenceDiagram
    participant U as User
    participant FE as Frontend
    participant AUTH as Auth API
    participant DB as Xano DB
    participant GOOGLE as Google OAuth

    alt Standard Login
        U->>FE: Enter email/password
        FE->>AUTH: POST /auth/login
        AUTH->>DB: Validate credentials
        DB-->>AUTH: User record
        AUTH-->>FE: JWT Token
        FE-->>U: Redirect to dashboard
    end

    alt Google OAuth
        U->>FE: Click "Sign in with Google"
        FE->>GOOGLE: Redirect to Google
        GOOGLE-->>FE: ID Token
        FE->>AUTH: POST /auth/google
        AUTH->>GOOGLE: Verify token
        GOOGLE-->>AUTH: User info
        AUTH->>DB: Find/Create user
        DB-->>AUTH: User record
        AUTH-->>FE: JWT Token
        FE-->>U: Redirect to dashboard
    end
```

---

## Quote Generation Flow

```mermaid
sequenceDiagram
    participant U as User
    participant QD as Quote Dashboard
    participant API as Rates API
    participant NE as Newton Engine
    participant DB as Database
    participant C as Carrier APIs

    U->>QD: Enter shipment details
    QD->>API: POST /rates/lcl
    API->>NE: Calculate rates
    NE->>DB: Get base rates
    DB-->>NE: Rate data
    NE->>C: Get carrier surcharges
    C-->>NE: Surcharge data
    NE->>NE: Apply margins
    NE-->>API: Calculated quote
    API->>DB: Save quote
    DB-->>API: Quote ID
    API-->>QD: Quote response
    QD-->>U: Display quote
```

---

## Container Tracking Flow

```mermaid
stateDiagram-v2
    [*] --> Booked
    Booked --> GateIn: Container at origin port
    GateIn --> Loaded: Loaded on vessel
    Loaded --> Departed: Vessel departed
    Departed --> InTransit: On the water
    InTransit --> Arrived: At destination port
    Arrived --> CustomsHold: Customs inspection
    CustomsHold --> Released: Cleared customs
    Arrived --> Released: No inspection needed
    Released --> Delivered: Final delivery
    Delivered --> [*]

    InTransit --> Delayed: Weather/Port congestion
    Delayed --> InTransit: Resumed
```

---

## Role-Based Access Control (RBAC)

```mermaid
graph LR
    subgraph "Roles"
        SA[Super Admin]
        OM[Operations Manager]
        SR[Sales Representative]
        CU[Customer]
        RO[Read Only]
    end

    subgraph "Permissions"
        P1[Dashboard Access]
        P2[View Quotes]
        P3[Create Quotes]
        P4[Edit Quotes]
        P5[Delete Quotes]
        P6[View Shipments]
        P7[Manage Users]
        P8[System Settings]
    end

    SA --> P1 & P2 & P3 & P4 & P5 & P6 & P7 & P8
    OM --> P1 & P2 & P3 & P4 & P6 & P7
    SR --> P1 & P2 & P3 & P4 & P6
    CU --> P1 & P2 & P6
    RO --> P1 & P2 & P6
```

---

## Data Model

```mermaid
erDiagram
    USER ||--o{ QUOTE : creates
    USER ||--o{ SHIPMENT : owns
    USER }|--|| ROLE : has
    CUSTOMER ||--o{ QUOTE : receives
    CUSTOMER ||--o{ SHIPMENT : ships
    QUOTE ||--o| SHIPMENT : converts_to
    SHIPMENT ||--o{ CONTAINER : contains
    CONTAINER ||--o{ TRACKING_EVENT : has
    ROLE ||--o{ PERMISSION : grants

    USER {
        int id PK
        string email
        string name
        int role_id FK
        timestamp created_at
    }

    CUSTOMER {
        int id PK
        string company_name
        string contact_email
        string phone
        int assigned_user_id FK
    }

    QUOTE {
        int id PK
        string quote_number
        int customer_id FK
        int user_id FK
        json cargo_details
        decimal total_amount
        string status
        timestamp valid_until
    }

    SHIPMENT {
        int id PK
        string booking_number
        int quote_id FK
        string origin_port
        string destination_port
        date etd
        date eta
        string status
    }

    CONTAINER {
        int id PK
        string container_number
        int shipment_id FK
        string size
        string type
        string seal_number
    }

    TRACKING_EVENT {
        int id PK
        int container_id FK
        string event_type
        string location
        timestamp event_time
        string description
    }

    ROLE {
        int id PK
        string name
        string description
    }

    PERMISSION {
        int id PK
        int role_id FK
        string resource
        string action
    }
```

---

## API Structure

```mermaid
graph TB
    subgraph "Public APIs (AGN)"
        AGN_RATES[/rates/lcl]
        AGN_TRACK[/tracking/container]
        AGN_BOOK[/bookings/create]
    end

    subgraph "Internal APIs (AMB)"
        AMB_NEWTON[/newton_full]
        AMB_QUOTE[/auto_quote]
        AMB_EMAIL[/lcl_email_quote]
    end

    subgraph "Auth APIs"
        AUTH_LOGIN[/auth/login]
        AUTH_SIGNUP[/auth/signup]
        AUTH_ME[/auth/me]
        AUTH_GOOGLE[/auth/google]
        AUTH_REFRESH[/auth/refresh]
    end

    subgraph "Admin APIs"
        ADMIN_USERS[/users/*]
        ADMIN_ROLES[/roles/*]
        ADMIN_KEYS[/api-keys/*]
    end
```

---

## Deployment Architecture

```mermaid
graph TB
    subgraph "CDN"
        CF[Cloudflare]
    end

    subgraph "Frontend Hosting"
        STATIC[Static HTML/JS]
    end

    subgraph "Xano Cloud"
        API[API Server]
        DB[(PostgreSQL)]
        FUNC[Functions]
        TASK[Scheduled Tasks]
    end

    subgraph "External"
        CARRIER[Carrier APIs]
        OAUTH[Google OAuth]
        SMTP[Email Service]
    end

    CF --> STATIC
    CF --> API
    API --> DB
    API --> FUNC
    TASK --> FUNC
    FUNC --> CARRIER
    API --> OAUTH
    FUNC --> SMTP
```

---

## Technology Stack

| Layer | Technology |
|-------|------------|
| Frontend | HTML5, Tailwind CSS, JavaScript |
| API | Xano (REST APIs) |
| Database | PostgreSQL (Xano managed) |
| Authentication | JWT + Google OAuth |
| CDN | Cloudflare |
| Rate Engine | Newton (Custom Xano Functions) |
| Integrations | Carrier APIs, Email Services |

---

## Related Documentation

- [Amass AMB API Documentation](./amass-amb-api-documentation.md)
- [AGN Public API Portal](../agn/README.md)
- [UI Components](./ui/README.md)
