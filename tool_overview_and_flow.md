# CardCraft Studio — Functionality Flow & Architecture Overview

CardCraft Studio is a multi-tenant Digital Business Card platform built on **PHP + MySQL** and a **modular Vanilla JS** frontend. It separates **Platform Administration**, **Client Self-Service**, and **Public Card Viewing & Lead Capture**, using a **template-locked customization model** (*customizable content and branding, locked design and structure*).

---

## 1. End-to-End Functionality Flow

```mermaid
flowchart TD
    Auth["Login (login.php / api/auth.php)"] -->|Role: admin| Admin["Admin Console (admin.php)"]
    Auth -->|Role: client| Client["Client Portal (client.php)"]

    Admin --> ClientsDash["Clients Dashboard (Cards / Table / Stepper Wizard)"]
    Admin --> Templates["Templates Gallery (Stelanore, Cubit, Candid Digital)"]
    ClientsDash -->|Open Workspace| Workspace["Client Workspace (admin.php?client=ID)"]

    Workspace --> W_Overview["Overview (KPIs, Traffic, Top Actions, Checklist)"]
    Workspace --> W_Activity["Activity & Actions (Live Timeline, Filters, CSV)"]
    Workspace --> W_Leads["Leads & Forms (Submitted + Abandoned, Drawer, CSV)"]
    Workspace --> W_Design["Design Customizer (2-Panel Template Customizer)"]
    Workspace --> W_Preview["Preview & Share (Device Frames, QR, Versions)"]
    Workspace --> W_Profile["Client Profile (Details, Logo, Archive)"]
    Workspace --> W_Forms["Form Fields Builder (Fields, Threshold, Preview)"]
    Workspace --> W_Perms["Permissions & Access (Switches, Presets, Logins)"]

    Client --> C_Dash["Dashboard (Stats, Cards, Quick Actions, QR)"]
    Client --> C_Design["My Digital Card (Permission-Gated Customizer)"]
    Client --> C_Preview["Preview & Share (Mobile/Desktop, QR, Share)"]
    Client --> C_Leads["Leads & Submissions (All/Submitted/Abandoned)"]
    Client --> C_Settings["Account Settings (Profile & Assigned Permissions)"]

    W_Design -->|PUT draft + POST publish| Public["Public Card (/card/<slug> -> public-card.php)"]
    C_Design -->|PUT draft + POST publish| Public
    Public -->|Views, Clicks, QR ?qr=1| Analytics["Analytics & Form Tracking (api/public.php)"]
    Public -->|Submitted / Abandoned Forms| W_Leads
```

---

## 2. Core Modules & Pages

### A. Authentication (`login.php`, `api/auth.php`)
- Session-based authentication with `bcrypt` password verification and CSRF token protection.
- Redirects **Admin** users (`admin@gmail.com`) to [admin.php](file:///c:/xampp/htdocs/digital-card-tool/admin.php) and **Client** users (`client@stelanore.com`) to [client.php](file:///c:/xampp/htdocs/digital-card-tool/client.php).

### B. Admin Console ([admin.php](file:///c:/xampp/htdocs/digital-card-tool/admin.php), [assets/js/admin.js](file:///c:/xampp/htdocs/digital-card-tool/assets/js/admin.js))
1. **Clients Dashboard (`?nav=clients`)**:
   - Displays live KPIs (Active Clients, Total Cards, Total Visitors, Total Leads).
   - Supports **Active / All / Archived** segmented filters, search, sorting, and **Cards / Table** views.
   - Provides a guided **+ Add Client** stepper modal (`Business Details` → `Pick Template` → `Create Card`).
   - Card/Row actions: `Open Workspace`, `Open Public Card`, `Duplicate Client`, `Archive / Restore Client`, and `Delete Client` (with explicit confirmation via [api/clients.php](file:///c:/xampp/htdocs/digital-card-tool/api/clients.php)).
2. **Templates Gallery (`?nav=templates`, [api/templates.php](file:///c:/xampp/htdocs/digital-card-tool/api/templates.php))**:
   - Houses **3 locked master templates** synced by `sync_three_reference_templates()` in [database/seed.php](file:///c:/xampp/htdocs/digital-card-tool/database/seed.php):
     - **Stelanore** (`stelanore`) — Beauty & Wellness multi-view card with executive switcher, heritage stats, brochures, and enquiry form.
     - **Cubit** (`cubit`) — Architecture & Real Estate card with terracotta/ivory styling, horizontal projects carousel, numbered services accordion, studio philosophy, and consultation booking.
     - **Candid Digital** (`candid`) — Dark SaaS card with emerald accents, tools/services views, and enquiry form.
   - Supports live Mobile/Desktop template preview modal and `Use Template` to launch client creation.

### C. Client Workspace (`admin.php?client=<id>&page=<tab>`)
1. **Overview**: KPI cards with deltas and sparklines, Visitor Traffic (`7 / 30 days`), Top Actions breakdown, Recent Leads drawer, Quick Actions grid, and Setup Checklist.
2. **Activity & Actions**: Filterable session timeline (date range, event types, device, search), 5-card KPI strip, live pause/resume toggle, and CSV export.
3. **Leads & Forms**: Unified **All / Submitted / Abandoned** tabs, inline status updates (`New`, `Contacted`, `Qualified`, `Lost`), bulk actions, right-side detail drawer with WhatsApp/Call/Email actions, and permission-gated CSV export.
4. **Design (Template Customizer)**:
   - **Left Panel**: Dynamic schema-driven controls for `Template`, `Colours`, `Text`, `Images`, `PDFs`, and `Visibility` ([config/template_schemas.php](file:///c:/xampp/htdocs/digital-card-tool/config/template_schemas.php), [assets/js/editor.js](file:///c:/xampp/htdocs/digital-card-tool/assets/js/editor.js)).
   - **Right Panel**: Real-time Live Preview (`Mobile` / `Tablet` / `Desktop`) with **click-to-edit** element highlighting.
   - **Backend Lock**: [api/cards.php](file:///c:/xampp/htdocs/digital-card-tool/api/cards.php) runs `sanitize_card_draft_against_template()` on every `PUT` so locked layout, fonts, spacing, and structure cannot be bypassed.
5. **Preview & Share**: Mobile/Tablet/Desktop frames, stateful `Publish` button, QR code generator (`?qr=1` scan tracking + PNG/SVG/PDF download), WhatsApp/Email share, and version history (`View` / `Restore`).
6. **Client Profile**: Business/contact fields, logo uploader ([api/media.php](file:///c:/xampp/htdocs/digital-card-tool/api/media.php)), internal admin notes, and Archive danger zone.
7. **Form Fields**: Two-pane enquiry form builder with live preview, dropdown chip editor, notification email, and abandonment inactivity threshold.
8. **Permissions & Access**: Role presets (`View only`, `Editor`, `Editor + Publisher`, `Full access`), granular permission switches, and Client Portal login management.

### D. Client Portal ([client.php](file:///c:/xampp/htdocs/digital-card-tool/client.php), [assets/js/client.js](file:///c:/xampp/htdocs/digital-card-tool/assets/js/client.js))
- Scoped strictly to the logged-in client's own `client_id` and assigned permissions:
  - **Dashboard** (`Overview`, quick actions, instant QR share)
  - **My Digital Card** (permission-gated Template Customizer)
  - **Preview & Share** (Mobile/Desktop preview, share links, QR download)
  - **Leads & Submissions** (All/Submitted/Abandoned + detail drawer + permission-gated CSV export)
  - **Account Settings** (Read-only business profile & assigned permissions)

### E. Public Digital Card ([public-card.php](file:///c:/xampp/htdocs/digital-card-tool/public-card.php), [assets/js/rendering-engine.js](file:///c:/xampp/htdocs/digital-card-tool/assets/js/rendering-engine.js), [assets/js/template-renderers.js](file:///c:/xampp/htdocs/digital-card-tool/assets/js/template-renderers.js))
- Served at `/card/<slug>`, rendering `published_json` cleanly across Mobile, Tablet, and Desktop.
- Tracks `card_view`, `qr_visit` (`?qr=1`), element clicks, submitted enquiries, and abandoned form sessions via `api/public.php`.

---

## 3. Target Screenshot Inventory (`current ui`)

Once Chrome remote debugging is enabled, all **17 page screenshots** will be captured and saved to `current ui/`:
- `01_login.png` — Login Page
- `02_admin_clients.png` — Admin Clients Dashboard
- `03_admin_templates.png` — Admin Templates Gallery
- `04_workspace_overview.png` — Workspace: Overview
- `05_workspace_activity.png` — Workspace: Activity & Actions
- `06_workspace_leads.png` — Workspace: Leads & Forms
- `07_workspace_design.png` — Workspace: Design Customizer
- `08_workspace_preview.png` — Workspace: Preview & Share
- `09_workspace_profile.png` — Workspace: Client Profile
- `10_workspace_forms.png` — Workspace: Form Fields
- `11_workspace_permissions.png` — Workspace: Permissions & Access
- `12_client_dashboard.png` — Client Portal: Dashboard
- `13_client_design.png` — Client Portal: My Digital Card
- `14_client_preview.png` — Client Portal: Preview & Share
- `15_client_leads.png` — Client Portal: Leads & Submissions
- `16_client_settings.png` — Client Portal: Account Settings
- `17_public_card.png` — Public Digital Card (`/card/stelanore-care`)
