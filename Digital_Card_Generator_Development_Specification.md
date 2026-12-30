# Digital Card Generator & Management Platform

## Detailed Development Specification

**Platform scope:** Single-purpose digital business card generator\
**User interfaces:** Admin Panel and Client Panel\
**Editor type:** Hybrid section-based and free-position editor\
**Design architecture:** JSON-driven templates and rendering engine

------------------------------------------------------------------------

# 1. Project Overview

Develop a centralized **Digital Card Generator & Management Platform**
that allows an administrator to create and manage digital cards for
multiple clients using reusable templates.

The platform must provide a visual editor with two editing modes:

1.  **Section-based editing:** Add, remove, rearrange and customize
    sections and elements.
2.  **Free-position editing:** Move, resize and position elements freely
    within supported sections or canvas areas.

The platform is specifically intended for digital business cards, not as
a general-purpose website builder.

Each digital card must be generated dynamically using a JSON-based
design configuration. This makes templates reusable, editable,
exportable and importable without rebuilding each card.

## Main Objectives

-   Manage multiple clients from one admin panel.
-   Create multiple digital cards for each client.
-   Create and maintain reusable templates.
-   Provide a hybrid visual editor.
-   Add, remove, hide, reorder and customize individual elements.
-   Support responsive mobile and desktop card designs.
-   Generate public URLs for published cards.
-   Track visitor activity, element clicks and interactions.
-   Capture form submissions and abandoned form sessions.
-   Provide client-level and card-level activity information.
-   Export and import template designs using JSON.
-   Maintain draft, published and version history.
-   Provide a restricted client login with access only to that client's
    information.

------------------------------------------------------------------------

# 2. Platform Structure and Navigation

The platform must have two separate interfaces:

-   **Admin Panel:** Complete control over all clients, templates and
    platform settings.
-   **Client Panel:** Limited access to the logged-in client's own
    digital card, activity, leads, design and preview.

## 2.1 Admin Panel Navigation

The admin sidebar must contain only three primary items:

1.  **Clients** -- Manage clients and their digital cards.
2.  **Templates** -- Create new designs, edit existing designs and
    maintain reusable templates.
3.  **Settings** -- Configure platform-wide settings.

Do not create separate admin sidebar modules for Dashboard, Leads,
Analytics or Card Builder. These functions must be accessible through
the relevant client workspace.

The Clients page should be the default landing page after admin login.

## 2.2 Client Panel Navigation

The client panel should contain only client-specific options:

1.  **Overview** -- Card and performance summary.
2.  **Activity & Actions** -- Visitor activity and interactions.
3.  **Leads & Form Submissions** -- Submitted enquiries and abandoned
    forms.
4.  **Design** -- Customize the client's digital card, subject to
    permissions.
5.  **Preview** -- View and share the published card.

Clients must never see other clients, master template management, admin
settings, platform-wide analytics or other clients' leads.

------------------------------------------------------------------------

# 3. Admin Panel

## 3.1 Clients

The Clients section is the primary admin landing page.

Display all clients in a searchable table or card layout.

### Suggested Columns

  Column          Description
  --------------- -------------------------
  Client          Client or business name
  Digital Cards   Number of cards
  Visitors        Total visitors
  Leads           Total submissions
  Status          Active or inactive
  Created         Creation date
  Actions         View, edit, archive

### Primary Actions

-   Add Client
-   View Client
-   Edit Client
-   Create Digital Card
-   View Client Workspace
-   View Analytics
-   Archive Client

### Add Client Workflow

1.  Enter client or business name.
2.  Add contact information.
3.  Upload logo and profile assets.
4.  Select a template, if available.
5.  Create the digital card or save the client and assign a template
    later.

The client name should be the only mandatory field at initial creation.
Other information can be completed later.

### Client Information

-   Client/business name.
-   Business category.
-   Logo.
-   Contact person.
-   Email address.
-   Phone number.
-   Website.
-   Address.
-   Internal notes.
-   Client status.

## 3.2 Individual Client Workspace

When the admin opens a client, display a dedicated workspace with the
following sections:

1.  Activity & Actions
2.  Leads & Form Submissions
3.  Design
4.  Preview

The workspace should also display a compact client summary, including:

-   Client name and logo.
-   Client status.
-   Number of digital cards.
-   Total visitors.
-   Total leads.
-   Most recent activity.

### A. Activity & Actions

Display visitor interactions with the client's digital card.

Track:

-   Card views.
-   WhatsApp clicks.
-   Phone clicks.
-   Email clicks.
-   Website clicks.
-   Social media clicks.
-   CTA button clicks.
-   QR code visits.
-   Form views.
-   Form starts.
-   Form submissions.
-   Form abandonment.

Provide filters for:

-   Date range.
-   Digital card.
-   Event type.
-   Device.
-   Visitor/session.

Provide an individual visitor activity timeline.

Example:

``` text
10:00 AM - Digital card opened
10:00 AM - Viewed company information
10:01 AM - WhatsApp clicked
10:02 AM - Contact form opened
10:03 AM - Form started
10:04 AM - Form submitted
```

The admin should understand visitor activity without navigating to a
separate analytics module.

### B. Leads & Form Submissions

This page must contain two separate views:

-   Submitted Leads
-   Abandoned Forms

#### Submitted Leads

Display:

-   Name.
-   Email.
-   Phone.
-   Form name.
-   Submission date.
-   Lead status.
-   Actions.

Lead actions:

-   View complete submission.
-   View visitor interaction history, where available.
-   Add internal notes.
-   Update lead status.
-   Search and filter.
-   Export records.

Suggested lead statuses:

-   New
-   Contacted
-   Qualified
-   Converted
-   Lost
-   Spam

#### Abandoned Forms

Display visitors who started filling out a form but did not submit it.

Display:

-   Visitor/session ID.
-   Form name.
-   Started at.
-   Last activity.
-   Fields interacted with.
-   Abandonment time.
-   Status.

Clicking a record should open its details and available interaction
history.

Do not automatically capture every typed value. Collect only approved
fields and apply appropriate privacy, consent and retention controls.

### C. Design

The Design section opens the hybrid visual card editor.

It must support:

-   Section-based editing.
-   Free-position editing.
-   Add/remove sections.
-   Add/remove elements.
-   Drag and drop.
-   Resize and reposition.
-   Enable/disable elements.
-   Edit text, images, buttons and links.
-   Change fonts, colors and spacing.
-   Mobile and desktop customization.
-   Save draft.
-   Preview.
-   Publish, subject to permissions.

Changes to one client's card must not affect other clients or the master
template.

### D. Preview

Provide a dedicated preview page showing:

-   Live card appearance.
-   Mobile preview.
-   Desktop preview.
-   Public card URL.
-   QR code.
-   Copy link.
-   Open published card.
-   Publishing status.

Preview must use the same rendering engine as the published digital
card.

------------------------------------------------------------------------

# 4. Templates -- Admin Only

The Templates section is independent of individual client workspaces.

Its purpose is to create reusable digital card designs and manage
existing designs.

## 4.1 Template Listing

Display:

-   Template thumbnail.
-   Template name.
-   Category.
-   Version.
-   Last modified.
-   Number of cards using the template.
-   Status.

Available actions:

-   Create New Template.
-   Edit Template.
-   Duplicate Template.
-   Preview Template.
-   Export JSON.
-   Import JSON.
-   Archive Template.

## 4.2 Create New Template

Workflow:

1.  Enter template name.
2.  Select template category.
3.  Choose to start with a blank design or an existing template.
4.  Open the visual card builder.
5.  Customize sections and elements.
6.  Save the template.
7.  Preview the template.

## 4.3 Edit Existing Templates

The admin should be able to open and modify any existing template.

Maintain template version history.

Example:

``` text
Modern Business Template
    |
    |-- Version 1.0
    |-- Version 1.1
    |-- Version 1.2
    |
    |-- Current Version: 1.2
```

Editing a master template must not automatically modify existing client
cards.

Provide options to:

-   Save as a new template version.
-   Apply selected changes to an existing client card.
-   Create a new template variation.

## 4.4 Template Categories

Initial categories can include:

-   Professional.
-   Corporate.
-   Personal Branding.
-   Healthcare.
-   Real Estate.
-   Beauty & Wellness.
-   Business Services.

Categories should be configurable rather than hardcoded.

## 4.5 JSON Import and Export

The admin should be able to:

-   Export a template as JSON.
-   Export JSON with required assets.
-   Import a JSON template.
-   Validate imported configurations.
-   Preview imported templates.
-   Save imported templates in the library.

------------------------------------------------------------------------

# 5. Settings -- Admin Only

Settings should contain platform-wide configurations.

  Setting           Functionality
  ----------------- -------------------------------------------
  General           Platform name, logo and branding
  User Management   Admin and client accounts
  Permissions       Client access controls
  Media             Upload limits and supported file types
  Analytics         Tracking and retention settings
  Forms             Default form settings and spam protection
  Notifications     Email and lead notifications
  Publishing        URL and slug configuration
  Security          Authentication and access settings

Keep advanced settings grouped rather than showing everything on one
page.

------------------------------------------------------------------------

# 6. Client Login and Restricted Client Portal

The client login must be a separate experience from the admin panel.

A client should only see information and actions belonging to their own
account.

## 6.1 Client Permissions

  Feature                    Admin   Client
  -------------------------- ------- --------------
  View own card              Yes     Yes
  View activity              Yes     Yes
  View leads                 Yes     Yes
  Edit card content          Yes     If permitted
  Change text                Yes     If permitted
  Upload images              Yes     If permitted
  Change colors              Yes     If permitted
  Add elements               Yes     If permitted
  Delete sections            Yes     If permitted
  Change master template     Yes     No
  Manage templates           Yes     No
  Export master template     Yes     No
  Manage platform settings   Yes     No
  Publish card               Yes     Configurable

The admin should be able to configure permissions per client.

For example, one client may only be allowed to edit text and images,
while another may have full design editing access.

Permissions must be enforced by backend authorization checks, not just
by hiding interface elements.

## 6.2 Client Overview

Display:

-   Business name and logo.
-   Digital card.
-   Publishing status.
-   Total visitors.
-   Total clicks.
-   Total leads.
-   Recent activities.
-   Quick access to Design and Preview.

## 6.3 Client Leads

Clients should be able to:

-   View their submitted leads.
-   View lead details.
-   Update lead status.
-   Add notes.
-   Export their leads, if permitted.

Clients must not be able to access other clients' information.

## 6.4 Client Design Permissions

The admin controls which editing features the client can access.

If client publishing permission is disabled, changes must remain in
draft until the admin approves and publishes them.

------------------------------------------------------------------------

# 7. Hybrid Visual Card Builder

The editor must support both section-based and free-position editing
modes.

These should be two modes of the same editor, not two separate
applications.

## 7.1 Editor Interface

Use a three-panel layout.

### Left Panel -- Elements and Layers

-   Add elements.
-   Add sections.
-   View element hierarchy.
-   Reorder elements.
-   Duplicate elements.
-   Hide/show elements.
-   Delete elements.
-   Switch between sections and layers.

### Center Panel -- Live Canvas

-   Display the digital card.
-   Preview actual content.
-   Select elements.
-   Drag and reposition elements.
-   Resize supported elements.
-   Display selection boundaries.
-   Support mobile and desktop preview.

### Right Panel -- Properties

-   Content editing.
-   Typography.
-   Colors.
-   Background.
-   Dimensions.
-   Spacing.
-   Alignment.
-   Border and radius.
-   Visibility.
-   Tracking configuration.
-   Responsive settings.

### Top Toolbar

-   Template/card name.
-   Undo and redo.
-   Save status.
-   Preview.
-   Mobile/desktop switch.
-   Editing mode switch.
-   Publish button.

## 7.2 Section-Based Editing Mode

This should be the default mode.

Users should be able to build a card by adding sections and placing
elements inside them.

Example hierarchy:

``` text
Digital Card
|
|-- Header Section
|   |-- Company Logo
|   |-- Menu / Social Links
|
|-- Hero Section
|   |-- Profile Image
|   |-- Company Name
|   |-- Designation
|   |-- Contact Buttons
|
|-- About Section
|   |-- Heading
|   |-- Description
|
|-- Services Section
|   |-- Service Card 1
|   |-- Service Card 2
|
|-- Gallery Section
|   |-- Image Gallery
|
|-- Contact Section
|   |-- Contact Information
|   |-- Enquiry Form
|
|-- Footer Section
    |-- Social Links
```

Required functionality:

1.  Add new section.
2.  Delete section.
3.  Duplicate section.
4.  Change section background.
5.  Change section dimensions.
6.  Rearrange sections through drag and drop.
7.  Add elements inside sections.
8.  Rearrange elements within a section.
9.  Enable or disable individual sections.
10. Customize responsive settings.

## 7.3 Free-Position Editing Mode

This mode allows more detailed design customization.

Users should be able to:

-   Drag elements anywhere within a supported canvas.
-   Resize elements using handles.
-   Adjust horizontal and vertical positioning.
-   Bring elements forward or send them backward.
-   Align elements.
-   Duplicate elements.
-   Lock elements to prevent accidental movement.
-   Configure margins and padding.
-   Set element width and height.
-   Configure positioning behaviour for mobile.

Provide alignment guides and snapping.

### Responsive Behaviour

Free positioning must not lock the entire card to fixed pixel
coordinates.

Use relative positioning, percentage-based dimensions, constraints and
responsive overrides where possible.

Provide separate mobile adjustments where necessary.

## 7.4 Switching Between Modes

-   Section mode remains the primary structure.
-   Free-position mode operates within selected sections or supported
    canvas regions.
-   Switching modes must not automatically destroy the original layout.
-   Show confirmation when conversion may affect positioning.
-   Save a snapshot before structural conversions.
-   Allow undo after conversion.

## 7.5 Element Library

  Category   Elements
  ---------- ----------------------------------------
  Basic      Heading, text, divider, spacer
  Images     Logo, profile image, gallery
  Contact    Phone, email, WhatsApp
  Social     Instagram, Facebook, LinkedIn, YouTube
  Actions    CTA button, website, download contact
  Business   Address, map, business hours
  Media      Video, image slider
  Forms      Contact form, enquiry form
  Advanced   QR code, custom HTML component

### Common Element Controls

-   Enable/disable visibility.
-   Edit content.
-   Duplicate element.
-   Delete element.
-   Lock element.
-   Reorder element.
-   Adjust position.
-   Change dimensions.
-   Customize styling.
-   Configure responsive behaviour.
-   Configure tracking.

Distinguish between deleting an element and hiding it. Hidden elements
must remain in the JSON configuration.

------------------------------------------------------------------------

# 8. JSON-Driven Template Architecture

## 8.1 Configuration Separation

Use separate logical configurations:

  Configuration     Purpose
  ----------------- ---------------------------------------------
  `template.json`   Master layout and default components
  `card.json`       Client-specific content and customizations
  `settings.json`   Card-level publishing and tracking settings
  `schema.json`     Validation rules

These configurations may be stored in database JSON columns rather than
separate physical files.

## 8.2 Example Template JSON

``` json
{
  "schemaVersion": "1.0",
  "template": {
    "id": "template_001",
    "name": "Modern Business Card",
    "version": 1,
    "category": "business"
  },
  "layout": {
    "mode": "section",
    "responsive": true,
    "sections": [
      {
        "id": "section_001",
        "name": "Hero Section",
        "type": "container",
        "enabled": true,
        "layout": {
          "display": "flex",
          "direction": "column",
          "alignment": "center",
          "padding": "24px"
        },
        "elements": [
          {
            "id": "element_001",
            "type": "image",
            "name": "Company Logo",
            "enabled": true,
            "locked": false,
            "order": 1,
            "content": {
              "src": "/uploads/logo.png",
              "alt": "Company Logo"
            },
            "style": {
              "width": "120px",
              "height": "120px",
              "borderRadius": "50%"
            },
            "responsive": {
              "mobile": {
                "width": "100px",
                "height": "100px"
              }
            },
            "tracking": {
              "enabled": false
            }
          }
        ]
      }
    ]
  },
  "theme": {
    "primaryColor": "#1C75BC",
    "backgroundColor": "#FFFFFF",
    "fontFamily": "Roboto"
  }
}
```

## 8.3 Free-Position JSON Example

``` json
{
  "mode": "free",
  "canvas": {
    "width": 375,
    "height": 600
  },
  "elements": [
    {
      "id": "element_002",
      "type": "heading",
      "enabled": true,
      "position": {
        "x": 20,
        "y": 40,
        "width": 335,
        "height": 50
      },
      "responsive": {
        "mobile": {
          "x": 15,
          "y": 35,
          "width": 345
        }
      }
    }
  ]
}
```

## 8.4 JSON Architecture Requirements

-   Every template must have a unique ID.
-   Every section and element must have a unique ID.
-   All element types must follow a predefined component schema.
-   Visibility must be controlled through `enabled`.
-   Content and styling must be separate.
-   Responsive properties must be supported.
-   Unknown components must be handled safely.
-   Imported JSON must be validated before saving.
-   Template versions must be maintained.
-   Exported JSON must be portable.
-   Asset paths must be handled separately from template IDs.
-   Do not store executable JavaScript in JSON.

## 8.5 Import and Export

### Export

Include:

-   Template JSON.
-   Template metadata.
-   Referenced asset manifest.
-   Asset files, preferably in a ZIP package.
-   Schema version.

### Import

1.  Upload JSON or ZIP.
2.  Validate JSON structure.
3.  Validate schema version.
4.  Check supported components.
5.  Identify missing assets.
6.  Preview imported design.
7.  Resolve ID conflicts by generating new IDs where necessary.
8.  Save as a new template.

The same JSON format should be usable by another project that implements
the same rendering engine and component registry.

------------------------------------------------------------------------

# 9. Digital Card Rendering and Publishing

The public digital card must use the same rendering engine as the editor
preview.

## Requirements

-   Generate unique URL slugs.
-   Support custom slugs.
-   Responsive mobile-first rendering.
-   Fast page loading.
-   SEO title and description.
-   Open Graph image and metadata.
-   Favicon.
-   QR code generation.
-   Public/private publishing state.
-   Social sharing.
-   Download contact as VCF.
-   Optional password protection.
-   Custom unpublished/404 page.

Example URLs:

``` text
yourdomain.com/card/stelanore-care
yourdomain.com/card/john-consultancy
```

## Publishing Workflow

A card must have separate draft and published configurations.

When an administrator saves a draft, the public card must not change.

When publishing:

1.  Validate the configuration.
2.  Create a published version snapshot.
3.  Update the public version pointer.
4.  Clear relevant rendering cache.
5.  Make the new version available publicly.

Previous published versions must remain recoverable.

------------------------------------------------------------------------

# 10. Form Builder and Lead Capture

The platform should have a reusable form builder.

## 10.1 Form Elements

-   Full name.
-   Email.
-   Phone number.
-   Text input.
-   Textarea.
-   Dropdown.
-   Radio button.
-   Checkbox.
-   Date.
-   File upload, if enabled.
-   Custom fields.
-   Consent checkbox.

## 10.2 Form Settings

-   Form title.
-   Submit button text.
-   Required field configuration.
-   Validation rules.
-   Success message.
-   Error message.
-   Email notification settings.
-   Redirect after submission.
-   Spam protection.
-   Consent configuration.
-   Tracking settings.

## 10.3 Lead Management

Every successful submission should create a lead record.

Lead information:

-   Lead ID.
-   Client ID.
-   Card ID.
-   Form ID.
-   Submitted data.
-   Submission timestamp.
-   Visitor session ID, where available.
-   Source and campaign information.
-   Lead status.
-   Internal notes.

## 10.4 Form Abandonment Tracking

Recommended lifecycle:

``` text
Visitor opens card
       |
       v
Visitor opens form
       |
       v
Form session created
       |
       v
Visitor interacts with fields
       |
       +----> Submits successfully
       |             |
       |             v
       |         Lead created
       |
       +----> Leaves without submitting
                     |
                     v
               Mark abandoned
```

Track:

-   Form view.
-   Form start.
-   Field interaction.
-   Last interaction.
-   Submission.
-   Abandonment.
-   Return and completion.

Use a configurable inactivity threshold and page-exit detection rather
than marking every page navigation as abandonment.

Do not automatically capture every typed value. Collect only approved
fields and apply appropriate privacy, consent and retention controls.

------------------------------------------------------------------------

# 11. Analytics and Visitor Tracking

Analytics must work at both client and individual card levels.

## 11.1 Dashboard Metrics

Display:

-   Total visitors.
-   Unique visitors.
-   Total page views.
-   Total element clicks.
-   Total form submissions.
-   Abandoned forms.
-   Lead conversion rate.
-   Most clicked elements.
-   Most visited cards.
-   Visitor trends over time.

## 11.2 Event Tracking

Use a centralized event tracking system.

  Event                      Description
  -------------------------- ---------------------------------
  `card_view`                Card opened
  `section_view`             Section viewed
  `element_click`            Element clicked
  `phone_click`              Phone link clicked
  `whatsapp_click`           WhatsApp clicked
  `email_click`              Email link clicked
  `social_click`             Social link clicked
  `website_click`            Website clicked
  `form_view`                Form viewed
  `form_start`               Form interaction started
  `form_field_interaction`   Field interacted with
  `form_submit`              Form successfully submitted
  `form_abandon`             Form abandoned
  `vcf_download`             Contact downloaded
  `qr_visit`                 Visitor arrived through QR code

### Example Event

``` json
{
  "event_id": "event_001",
  "event_type": "whatsapp_click",
  "client_id": "client_001",
  "card_id": "card_001",
  "element_id": "element_003",
  "visitor_session_id": "session_001",
  "timestamp": "2026-12-05T10:30:00+05:30",
  "metadata": {
    "device": "mobile",
    "source": "direct"
  }
}
```

## 11.3 Click Details

Track:

-   Card opened.
-   Element clicked.
-   Click timestamp.
-   Visitor session.
-   Device category.
-   Browser category.
-   Referrer, where available.
-   Campaign source, where available.

Tracking a WhatsApp link click does not confirm that a WhatsApp message
was sent. Analytics must distinguish link clicks from completed external
actions.

## 11.4 Visitor Journey

Provide a visitor activity timeline with timestamps and event
descriptions.

For visitors without an identifiable lead, show an anonymous session ID.

## 11.5 Analytics Filters

-   Date range.
-   Client.
-   Digital card.
-   Event type.
-   Device.
-   Traffic source.
-   Campaign.
-   Form.

Provide CSV export.

## 11.6 Analytics Accuracy and Privacy

-   Prevent duplicate events.
-   Use session IDs rather than relying only on IP addresses.
-   Respect applicable consent requirements.
-   Avoid collecting unnecessary personal information.
-   Support event retention policies.
-   Avoid tracking hidden or disabled elements.
-   Use event IDs for deduplication.
-   Account for blocked scripts and network failures.
-   Distinguish estimated unique visitors from total visits.

------------------------------------------------------------------------

# 12. Database Architecture

Use a relational database for business data and JSON columns for
template/card configurations.

  Table                  Purpose
  ---------------------- -------------------------------------------
  `users`                Admin and client login accounts
  `user_roles`           Admin/client roles
  `clients`              Client business information
  `client_users`         Link client accounts to clients
  `client_permissions`   Individual client permissions
  `templates`            Master template records
  `template_versions`    JSON template versions
  `digital_cards`        Client digital cards
  `card_versions`        Draft and published configurations
  `media_assets`         Images, logos and uploaded files
  `element_library`      Reusable component configurations
  `forms`                Form configurations
  `form_fields`          Form field definitions
  `form_sessions`        Started, completed and abandoned sessions
  `leads`                Successful submissions
  `analytics_events`     Visitor event records
  `visitor_sessions`     Visitor session metadata
  `card_domains`         Custom domain mapping, if introduced
  `activity_logs`        Administrative and client changes

## Important Relationships

``` text
USERS
  |
  v
CLIENTS
  |
  +------ DIGITAL_CARDS
  |           |
  |           +------ CARD_VERSIONS
  |           +------ ANALYTICS_EVENTS
  |           +------ FORMS
  |           |        +------ FORM_FIELDS
  |           |        +------ FORM_SESSIONS
  |           |        +------ LEADS
  |           +------ MEDIA_ASSETS
  |
  +------ TEMPLATES
              |
              +------ TEMPLATE_VERSIONS
```

## Database Considerations

1.  Use foreign keys for relationships.
2.  Index `client_id`, `card_id`, `created_at`, `event_type` and
    `visitor_session_id` where appropriate.
3.  Use JSON columns for configurations, not for frequently filtered
    relational data.
4.  Store timestamps consistently in UTC and display them in the
    configured timezone.
5.  Use pagination for leads and analytics.
6.  Avoid loading all historical events into the dashboard.
7.  Use database transactions for publishing and form submissions.
8.  Keep analytics records separate from lead records.

------------------------------------------------------------------------

# 13. Technical Implementation

The initial implementation should use the existing PHP/MySQL development
environment.

  Layer                  Technology
  ---------------------- -------------------------------------
  Frontend               HTML, CSS, JavaScript
  Admin backend          PHP
  Database               MySQL / MariaDB
  Public card renderer   JavaScript, HTML and CSS
  Editor                 JavaScript-based visual editor
  Drag and drop          SortableJS or equivalent
  Resizing               Interact.js or equivalent
  JSON validation        JSON Schema
  Charts                 Chart.js
  Image storage          Local uploads or configured storage
  API                    PHP REST API
  Hosting                Existing PHP hosting / VPS

## 13.1 Core Rendering Engine

Create a centralized rendering engine that:

1.  Loads the published card configuration.
2.  Validates the configuration version.
3.  Reads sections and elements.
4.  Resolves component types.
5.  Loads content and styling.
6.  Applies responsive settings.
7.  Checks enabled/disabled status.
8.  Renders the final card.
9.  Attaches appropriate tracking handlers.

Do not create separate rendering functions for every template.

Use a component registry.

``` javascript
const componentRegistry = {
    heading: renderHeading,
    text: renderText,
    image: renderImage,
    button: renderButton,
    social: renderSocial,
    gallery: renderGallery,
    form: renderForm,
    map: renderMap
};
```

Unknown components should produce a safe fallback rather than breaking
the complete card.

## 13.2 Suggested Project Structure

``` text
assets/
  css/
    admin.css
    editor.css
    public-card.css

  js/
    admin.js
    client-manager.js
    template-manager.js
    card-builder.js
    section-editor.js
    free-position-editor.js
    element-manager.js
    properties-panel.js
    json-manager.js
    rendering-engine.js
    form-builder.js
    analytics.js

api/
  clients.php
  templates.php
  cards.php
  media.php
  forms.php
  leads.php
  analytics.php
  publish.php
```

This is a suggested logical structure and can be adapted to the existing
codebase.

------------------------------------------------------------------------

# 14. API Architecture

Use consistent REST-style endpoints.

  Method   Endpoint                      Purpose
  -------- ----------------------------- -----------------------
  GET      `/api/clients`                List clients
  POST     `/api/clients`                Create client
  GET      `/api/clients/{id}`           Client details
  GET      `/api/templates`              List templates
  POST     `/api/templates`              Create template
  POST     `/api/templates/import`       Import JSON
  GET      `/api/cards`                  List cards
  POST     `/api/cards`                  Create card
  PUT      `/api/cards/{id}`             Update draft
  POST     `/api/cards/{id}/publish`     Publish card
  GET      `/api/cards/{id}/analytics`   Card analytics
  GET      `/api/leads`                  Retrieve leads
  POST     `/api/events`                 Record visitor events
  POST     `/api/forms/{id}/submit`      Submit enquiry

All endpoints must enforce authentication and ownership/permission
checks.

Public card and tracking endpoints must have separate access rules.

------------------------------------------------------------------------

# 15. Security and Data Protection

Because the platform collects visitor and lead information, security
must be included from the beginning.

Requirements:

-   Secure admin authentication.
-   Password hashing.
-   Session security.
-   CSRF protection.
-   SQL injection prevention using prepared statements.
-   XSS prevention.
-   File upload validation.
-   MIME type and file size restrictions.
-   Rate limiting on public endpoints.
-   Spam protection on enquiry forms.
-   JSON schema validation.
-   Safe HTML rendering.
-   Role-based permissions.
-   Audit logs for important actions.
-   Secure handling of visitor and lead information.
-   Configurable data retention and deletion.

Never allow arbitrary imported JSON to execute PHP, JavaScript or
untrusted HTML.

------------------------------------------------------------------------

# 16. UI/UX Requirements

The admin panel should look and feel like a modern SaaS product.

## Design Guidelines

-   Clean, minimal interface.
-   Neutral backgrounds.
-   Consistent spacing and typography.
-   Avoid unnecessary gradients and decorative colors.
-   Use clear labels understandable to non-technical users.
-   Use icons alongside text labels.
-   Keep important actions easily accessible.
-   Use tables for data-heavy pages.
-   Use cards for high-level statistics.
-   Add confirmation dialogs for destructive operations.
-   Provide loading, empty, success and error states.

## Editor-Specific UX

-   Do not overcrowd the properties panel.
-   Show properties based on the selected element type.
-   Group settings into Content, Layout, Style, Responsive and Tracking.
-   Make element visibility easy to toggle.
-   Provide a clear selection indicator.
-   Show unsaved changes.
-   Autosave without interrupting the user.
-   Support undo and redo.
-   Make mobile preview easily accessible.
-   Warn before potentially destructive changes.

------------------------------------------------------------------------

# 17. Development Roadmap

Implement the project in phases. Test each phase before moving to the
next.

  Phase   Development                                  Priority
  ------- -------------------------------------------- ----------
  1       Admin authentication and sidebar             Critical
  2       Client management and client creation        Critical
  3       Template library and JSON architecture       Critical
  4       Digital card creation and rendering engine   Critical
  5       Hybrid visual editor                         Critical
  6       Client workspace and navigation              Critical
  7       Preview and publishing                       Critical
  8       Client login and permissions                 High
  9       Lead and form submission management          High
  10      Activity and click tracking                  High
  11      Abandoned form tracking                      High
  12      Analytics dashboard                          High
  13      Security, optimization and testing           Critical

## Phase 1 -- Foundation

-   Admin authentication.
-   Dashboard layout.
-   Client CRUD.
-   Digital card CRUD.
-   Database structure.

## Phase 2 -- Template Engine

-   Template library.
-   JSON schema.
-   JSON import/export.
-   Template duplication.
-   Template versioning.

## Phase 3 -- Public Rendering Engine

-   Dynamic JSON rendering.
-   Component registry.
-   Responsive rendering.
-   Public card URLs.
-   Draft and published states.

## Phase 4 -- Visual Editor

-   Three-panel editor interface.
-   Section-based editing.
-   Free-position editing.
-   Element library.
-   Properties panel.
-   Undo/redo.
-   Autosave.

## Phase 5 -- Card Publishing

-   Preview.
-   Mobile and desktop testing.
-   Publish workflow.
-   Version snapshots.
-   QR code and VCF.

## Phase 6 -- Forms and Leads

-   Form builder.
-   Form validation.
-   Lead storage.
-   Lead management.
-   Form session tracking.
-   Abandonment detection.

## Phase 7 -- Analytics

-   Event tracking.
-   Visitor sessions.
-   Click tracking.
-   Visitor journey.
-   Analytics dashboard.
-   Export reports.

## Phase 8 -- Final Testing and Optimization

-   Security testing.
-   JSON import/export testing.
-   Responsive testing.
-   Performance optimization.
-   Database optimization.
-   Error handling.

------------------------------------------------------------------------

# 18. Functional Acceptance Criteria

The following checklist defines the expected working functionality.

## Client and Card Management

-   [ ] Create multiple clients.
-   [ ] Create multiple cards for each client.
-   [ ] Assign templates to cards.
-   [ ] Duplicate and archive cards.

## Template System

-   [ ] Create and edit templates.
-   [ ] Export template JSON.
-   [ ] Import template JSON.
-   [ ] Maintain template versions.
-   [ ] Reuse templates without overwriting client cards.

## Visual Editor

-   [ ] Add, edit and delete sections.
-   [ ] Rearrange sections and elements.
-   [ ] Free-position and resize elements.
-   [ ] Enable and disable elements.
-   [ ] Switch editing modes safely.
-   [ ] Undo and redo changes.
-   [ ] Preview mobile and desktop.

## Publishing

-   [ ] Generate unique public URLs.
-   [ ] Save drafts without affecting published cards.
-   [ ] Publish version snapshots.
-   [ ] Restore previous published versions.

## Leads and Analytics

-   [ ] Capture form submissions.
-   [ ] Track abandoned form sessions.
-   [ ] Track individual element clicks.
-   [ ] View visitor activity timelines.
-   [ ] Filter analytics by card and date.
-   [ ] Export leads and reports.

## Security

-   [ ] Validate imported JSON.
-   [ ] Prevent unsafe HTML and script execution.
-   [ ] Secure public form endpoints.
-   [ ] Protect personal data.
-   [ ] Maintain administrative activity logs.
-   [ ] Enforce client data isolation.

------------------------------------------------------------------------

# 19. Final Expected Workflow

## Admin Workflow

1.  Admin logs into the dashboard.
2.  Opens Clients.
3.  Creates a new client.
4.  Selects a template.
5.  Opens the client workspace.
6.  Uses Design to customize the digital card.
7.  Uses Preview to verify the design.
8.  Publishes the digital card.
9.  Monitors Activity & Actions.
10. Reviews Leads & Form Submissions.

## Client Workflow

1.  Client logs in.
2.  Views their dashboard.
3.  Checks visitor activity.
4.  Reviews submitted and abandoned forms.
5.  Opens Design to customize their card, according to permissions.
6.  Previews their digital card.
7.  Requests publishing or publishes, depending on permissions.

------------------------------------------------------------------------

# 20. Important Development Rules

1.  Do not hardcode individual card designs.
2.  Do not create separate rendering logic for every template.
3.  Keep template configurations reusable and independent of clients.
4.  Keep client-specific information separate from master templates.
5.  All elements must be configurable through the editor.
6.  Support both section-based and free-position editing modes.
7.  Do not break existing designs when modifying the rendering engine.
8.  Maintain backward compatibility with older JSON versions where
    possible.
9.  Do not overwrite published designs when saving drafts.
10. Keep analytics and lead information separate.
11. Use reusable components rather than duplicating code.
12. Do not introduce unnecessary libraries or complicated
    infrastructure.
13. Test each phase before proceeding to the next.
14. Prioritize a working end-to-end card creation and publishing
    workflow.

------------------------------------------------------------------------

# 21. Final Architecture Recommendation

Prioritize these four components:

  Component                           Priority
  ----------------------------------- ----------
  JSON-based rendering engine         Critical
  Hybrid visual editor                Critical
  Reusable template system            Critical
  Publishing and version management   Critical
  Lead management and tracking        High
  Advanced analytics                  High

The most important architectural decision is to build the JSON structure
and rendering engine before developing the complete visual editor.

The editor should modify the JSON configuration, and the rendering
engine should use that same configuration to generate the public digital
card. This ensures that the editor preview and published card remain
consistent.

## First Complete Milestone

**Create Client → Select Template → Customize Card → Preview → Publish →
Open Public URL**

Once this works reliably, add client login, lead tracking, abandoned
form tracking and advanced analytics.

------------------------------------------------------------------------

# 22. Final Admin and Client Navigation Reference

## Admin Panel

``` text
ADMIN PANEL
|
|-- Clients
|    |
|    |-- Client Listing
|    |
|    |-- Add Client
|    |
|    |-- Individual Client Workspace
|         |
|         |-- Activity & Actions
|         |-- Leads & Form Submissions
|         |-- Design
|         |-- Preview
|
|-- Templates
|    |
|    |-- Template Listing
|    |-- Create New Template
|    |-- Edit Existing Template
|    |-- Duplicate Template
|    |-- Import / Export JSON
|    |-- Version History
|
|-- Settings
     |
     |-- General
     |-- User Management
     |-- Permissions
     |-- Media
     |-- Analytics
     |-- Forms
     |-- Notifications
     |-- Publishing
     |-- Security
```

## Client Panel

``` text
CLIENT PANEL
|
|-- Overview
|
|-- Activity & Actions
|
|-- Leads & Form Submissions
|
|-- Design
|
|-- Preview
```

**Final requirement:** The admin panel must remain simple, with only
Clients, Templates and Settings in the main navigation. All
client-specific operations must live inside the individual client
workspace. The client panel must expose only the logged-in client's own
information and permitted actions.
