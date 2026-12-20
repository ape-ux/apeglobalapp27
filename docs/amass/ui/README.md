# Amass UI Components Documentation

**Version:** 1.0
**Last Updated:** December 27, 2025
**Location:** `static/amass/`

---

## Overview

The Amass UI is a collection of responsive web dashboards built for the Amass Global Network freight management system. These interfaces provide role-based access to various operational functions.

---

## Design System

### Colors

| Variable | Value | Usage |
|----------|-------|-------|
| Primary | `#137fec` | Buttons, links, active states |
| Primary Dark | `#0e5fb8` | Hover states |
| Dark Background | `#1a1a2e` | Dark mode base |
| Dark Surface | `#16213e` | Dark mode cards |
| Success | `#10b981` | Success states, confirmations |
| Warning | `#f59e0b` | Warnings, pending states |
| Error | `#ef4444` | Errors, critical alerts |

### Typography

- **Font Family:** Manrope (Google Fonts)
- **Headings:** Semi-bold to Bold (600-700)
- **Body:** Regular (400)
- **Font Sizes:** Tailwind CSS scale (text-xs to text-4xl)

### Icons

- **Library:** Material Symbols (Outlined)
- **CDN:** `https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined`

---

## Components

### 1. Customer CRM (`customer-crm.html`)

**Purpose:** Manage customer relationships, view quote history, and track shipment activity.

**Features:**
- Customer profile sidebar with contact info
- Activity timeline
- Quote management with status tracking
- Shipment history
- Key metrics dashboard (Total Quotes, Active Shipments, Revenue)

**Layout:**
```
┌─────────────────────────────────────────────────────────┐
│ Header (Logo, Search, Profile)                          │
├──────────┬──────────────────────────────────────────────┤
│ Sidebar  │ Main Content                                 │
│ (Nav)    │ ┌─────────────────┬───────────────────────┐  │
│          │ │ Customer Info   │ Activity Timeline     │  │
│          │ ├─────────────────┴───────────────────────┤  │
│          │ │ Quotes Table                            │  │
│          │ ├─────────────────────────────────────────┤  │
│          │ │ Shipments History                       │  │
│          │ └─────────────────────────────────────────┘  │
└──────────┴──────────────────────────────────────────────┘
```

**Key Classes:**
- `.sidebar` - Navigation sidebar
- `.customer-header` - Customer profile header
- `.activity-item` - Timeline activity items
- `.metric-card` - Dashboard metric cards

---

### 2. Container Tracking (`container-tracking.html`)

**Purpose:** Real-time tracking of containers with status updates and vessel information.

**Features:**
- Container search with filters
- Status badges (In Transit, Customs Hold, Delivered, Delayed)
- Timeline stepper for shipment milestones
- Map placeholder for vessel visualization
- Container details panel

**Status Flow:**
```
Gate In → Loaded → Departure → In Transit → Arrival → Delivered
```

**Filter Tabs:**
- All Active
- In Transit
- Customs Hold
- Delayed

**Layout:**
```
┌─────────────────────────────────────────────────────────┐
│ Header                                                  │
├──────────┬──────────────────────────────────────────────┤
│ Sidebar  │ ┌─────────────────────────────────────────┐  │
│          │ │ Search & Filter Tabs                    │  │
│          │ ├──────────────────┬──────────────────────┤  │
│          │ │ Container List   │ Map View             │  │
│          │ │                  │                      │  │
│          │ ├──────────────────┴──────────────────────┤  │
│          │ │ Container Details (Timeline, Info)      │  │
│          │ └─────────────────────────────────────────┘  │
└──────────┴──────────────────────────────────────────────┘
```

---

### 3. Role Management (`role-management.html`)

**Purpose:** Configure user roles and permissions across the system.

**Features:**
- Role grid with status indicators
- Permissions matrix table
- Role editing modal
- User assignment per role

**Default Roles:**
| Role | Users | Status |
|------|-------|--------|
| Super Admin | 2 | Active |
| Operations Manager | 5 | Active |
| Sales Representative | 12 | Active |
| Customer | 156 | Active |
| Read Only | 8 | Active |

**Permission Categories:**
- Dashboard Access
- View Quotes
- Create Quotes
- Edit Quotes
- Delete Quotes
- View Shipments
- Manage Users
- System Settings

**Layout:**
```
┌─────────────────────────────────────────────────────────┐
│ Header                                                  │
├──────────┬──────────────────────────────────────────────┤
│ Sidebar  │ ┌─────────────────────────────────────────┐  │
│          │ │ Roles Grid (Cards)                      │  │
│          │ ├─────────────────────────────────────────┤  │
│          │ │ Permissions Matrix Table                │  │
│          │ └─────────────────────────────────────────┘  │
└──────────┴──────────────────────────────────────────────┘
```

---

## Dark Mode

All components support dark mode via Tailwind's class-based configuration:

```javascript
darkMode: "class"
```

Toggle dark mode by adding/removing the `dark` class on the `<html>` element:

```javascript
document.documentElement.classList.toggle('dark');
```

---

## Dependencies

| Library | Version | CDN |
|---------|---------|-----|
| Tailwind CSS | 3.x | `https://cdn.tailwindcss.com` |
| Material Symbols | Latest | Google Fonts |
| Manrope Font | Latest | Google Fonts |

---

## File Structure

```
static/amass/
├── customer-crm.html       # Customer CRM dashboard
├── container-tracking.html # Container tracking interface
├── role-management.html    # Role & permissions management
└── (future components)
```

---

## Integration Notes

### Authentication
All pages require authentication via the Amass Auth system. The auth token should be stored in localStorage and sent with each API request.

### API Endpoints
Pages connect to the following Xano API groups:
- `/api/auth/` - Authentication
- `/api/quotes/` - Quote management
- `/api/shipments/` - Shipment tracking
- `/api/users/` - User management

---

## Next Steps

- [ ] Add JavaScript interactivity
- [ ] Connect to live Xano APIs
- [ ] Implement authentication flow
- [ ] Add real-time tracking updates
- [ ] Create mobile-responsive views
