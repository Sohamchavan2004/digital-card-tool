# CardCraft Studio — Digital Card Generator & Management Platform

A multi-tenant Digital Business Card Generator, Template Customizer, Lead Capture, and Analytics platform built with PHP, MySQL, and Vanilla JavaScript/CSS.

---

## Features

- **Admin Console (`/admin`)**
  - **Clients**: Card-grid and table views with search, active/archived filtering, and isolated per-client workspaces.
  - **Client Workspace**: Overview KPIs, Live Activity & Actions tracking, Leads & Form Submissions, Restricted Design Customizer, Preview & Share (QR code + version history), Client Profile, Form Fields, and Permissions & Access.
  - **Templates**: Live scaled template previews, interactive preview modal, master template editor, JSON import/export, duplication, and version history.
  - **Settings**: Platform branding, upload MIME/size limits, and analytics retention configuration.
- **Client Portal (`/client`)**
  - Isolated client login where clients manage only their own cards, leads, analytics, and permitted customizations.
- **Restricted Template Customizer (`assets/js/editor.js`)**
  - Edit predefined card colors, text/content, images, PDFs, bottom dock labels, and section/element visibility without breaking template structure or layout.
- **JSON-Driven Card Renderer (`assets/js/rendering-engine.js`)**
  - Shared rendering engine for both the editor preview and public cards (`/card/{slug}`), supporting multi-view bottom-dock navigation, executive switchers, brochure carousels + detail modals, timelines, contact directories, and CRM enquiry forms (with direct WhatsApp & Email dispatch).

---

## Tech Stack

- **Backend**: PHP 8+ with PDO (`mysql`)
- **Database**: MySQL / MariaDB (`digital_card_tool`)
- **Frontend**: Vanilla JavaScript, HTML5, CSS3 (zero external JS frameworks)
- **Web Server**: Apache with `mod_rewrite` (`.htaccess`)

---

## Local Setup (XAMPP)

1. Place the project in `htdocs/digital-card-tool`.
2. Start **Apache** and **MySQL** in the XAMPP Control Panel.
3. Configure database connection (optional — defaults to local XAMPP MySQL):
   - `DCT_DB_HOST` (default `127.0.0.1`)
   - `DCT_DB_PORT` (default `3306`)
   - `DCT_DB_NAME` (default `digital_card_tool`)
   - `DCT_DB_USER` (default `root`)
   - `DCT_DB_PASS` (default empty)
4. Initialize the schema and seed data via CLI:
   ```bash
   php database/seed.php
   ```
   *(The app also auto-creates the database and runs `ensure_database_schema` / `ensure_seeded` on first connection if needed.)*
5. Open in your browser:
   - **Login**: `http://localhost/digital-card-tool/login`
   - **Admin Console**: `http://localhost/digital-card-tool/admin`
   - **Client Portal**: `http://localhost/digital-card-tool/client`
   - **Sample Public Card**: `http://localhost/digital-card-tool/card/stelanore-care`

---

## Project Structure

```text
digital-card-tool/
├── admin.php                 # Admin Console entry point
├── client.php                # Client Portal entry point
├── login.php                 # Authentication page
├── public-card.php           # Public digital card entry (/card/{slug})
├── index.php                 # Root router / redirect
├── .htaccess                 # Clean URL rewrites & directory protection
├── api/
│   ├── analytics.php         # Visitor & click analytics endpoints
│   ├── auth.php              # Login / logout / session endpoints
│   ├── cards.php             # Card CRUD, draft save, publish & versioning
│   ├── clients.php           # Client management & permissions
│   ├── leads.php             # Form submissions & lead management
│   ├── media.php             # Image & PDF upload handler
│   ├── public.php            # Public card data, vCard (.vcf) & tracking
│   ├── settings.php          # Platform settings API
│   └── templates.php         # Master template CRUD, import/export & versions
├── assets/
│   ├── css/
│   │   ├── card-renderer.css # Public card & editor preview styles
│   │   ├── editor.css        # Visual customizer layout styles
│   │   └── saas.css          # Admin & client console UI styles
│   └── js/
│       ├── admin.js          # Admin console SPA logic
│       ├── client.js         # Client portal logic
│       ├── editor.js         # Restricted template customizer
│       ├── qr.js             # QR code generator
│       └── rendering-engine.js # Shared JSON-driven card renderer
├── config/
│   ├── app.php               # App bootstrap, auth & JSON helpers
│   └── database.php          # PDO connection & auto-DB creation
└── database/
    ├── schema.sql            # MySQL table definitions
    └── seed.php              # Schema bootstrap & initial seed data
```
