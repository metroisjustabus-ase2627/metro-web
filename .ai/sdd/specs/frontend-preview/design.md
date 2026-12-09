# Design — `frontend-preview` (`metro-web`)

- **Status:** Retrospective description of the current implementation.
- **Traces to:** `WEB-PRE-01`–`WEB-PRE-08`, `.ai/steering/tech-stack.md`, `.ai/steering/conventions.md`, and `D-UI-01`.

## 1. Structure

- Angular 22 single-page application with standalone components and Angular Router.
- `src/app/app.ts` and `app.html` provide the shared shell, navigation, and the local Passenger/Staff preview switch.
- `src/app/app.routes.ts` maps the overview, network, tickets, updates, staff, history, login, and registration URLs to page components.
- `src/app/pages/` contains the page templates, styles, and component state.

## 2. State and interaction

- Sample lines, tickets, updates, subscriptions, and operational information are held in page component code.
- Angular Signals hold local selections and transient preview state, including the selected line, search query, selected operational section, read updates, and channel switches.
- Login and registration share `AuthPage`; route data selects the form mode. The form submission only sets a visible preview notice.
- Purchase, staff-operation, and report actions show preview notices instead of sending requests.
- No HTTP client, API service, authentication service, persistence layer, or authorization guard is part of this preview flow.

## 3. Presentation

- Each screen has a focused page component with scoped SCSS.
- The shared navigation changes between passenger and staff preview links when the local role signal changes.
- The styles include responsive layout rules; no browser/device matrix or accessibility audit is claimed by this document.

## 4. Data and security boundary

All shown data is illustrative and local to the running page. The role switch is not an identity claim, access-control mechanism, or server permission. Hiding or changing a navigation link does not authorize an operation. The backend remains the source of truth when integration is later undertaken.

## 5. Integration seam

When backend work is authorized, replace preview data and local action handlers with typed API services and explicit loading, empty, success, and error states. Introduce session handling and route guards only with the agreed authentication contract. That work is outside this retrospective design and has not been implemented here.
