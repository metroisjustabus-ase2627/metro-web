# Requirements — `frontend-preview` (`metro-web`)

- **Purpose:** Describe the Angular front-end preview that already exists in this repository.
- **Status:** Retrospective documentation of the current UI; not a claim that the backend-backed system requirements are complete.
- **Sources:** `docs/spec/requirements.md` v2, `docs/spec/metro-is-just-a-bus.md`, `.ai/steering/`, and the user's decision to keep the current front end disconnected from the backend.

## 1. Scope and boundary

The application presents passenger and operational-staff screens using illustrative, in-memory sample data. Local controls may change the current view or preview state. The UI does not call `metro-core`, authenticate users, persist changes, issue tickets, or perform staff operations.

The official functional requirements listed below provide product context. The `WEB-PRE-*` requirements describe only the current preview behavior and are team decisions; they do not claim fulfillment of the linked system requirements.

## 2. Sources

| ID | Source |
| --- | --- |
| `SRC-01`–`SRC-03` | `docs/spec/requirements.md`: network, schedules, and disruptions |
| `SRC-04`–`SRC-09` | `docs/spec/requirements.md`: tickets, validation, occupancy, accounts, operations, and history |
| `ADR-003` | `docs/adr/ADR-003-canonical-roles-and-authorization.md`: canonical `Passenger` and `Staff` roles |
| `D-UI-01` | User decision: build the front end now and connect it to the backend later |

## 3. Preview requirements

| ID | Statement | Source / origin | Current evidence |
| --- | --- | --- | --- |
| `WEB-PRE-01` | The application shall provide a passenger overview with illustrative departures, service information, and navigation to network and update screens. | `SRC-01`–`SRC-03`; D (preview scope) | `src/app/pages/dashboard.page.html` |
| `WEB-PRE-02` | The network screen shall let a visitor filter illustrative lines, select a line, and inspect its sample stops, times, frequency, and status. | `SRC-01`–`SRC-03`; D (sample-data behavior) | `src/app/pages/network.page.ts`, `network.page.html` |
| `WEB-PRE-03` | The tickets screen shall present illustrative ticket and pass information; purchase controls shall identify their preview-only status and shall not issue tickets. | `SRC-04`; D (`D-UI-01`) | `src/app/pages/tickets.page.ts`, `tickets.page.html` |
| `WEB-PRE-04` | The updates screen shall present sample updates and subscriptions, with local preview controls for read state, subscription removal, and channel preferences. These changes shall not be represented as saved. | `SRC-07`; D (`D-UI-01`) | `src/app/pages/updates.page.ts`, `updates.page.html` |
| `WEB-PRE-05` | The staff and history screens shall present illustrative operational information and local section/period controls; operational actions and exports shall remain previews. | `SRC-08`, `SRC-09`; D (`D-UI-01`) | `src/app/pages/staff.page.*`, `history.page.*` |
| `WEB-PRE-06` | The login and registration routes shall provide the corresponding form layouts and required email/password fields. Submitting shall explain that no request was sent or saved. | `SRC-07`; D (`D-UI-01`) | `src/app/pages/auth.page.ts`, `auth.page.html` |
| `WEB-PRE-07` | The shell shall expose Passenger and Staff preview navigation. The role switch shall be labelled as a preview control and shall not imply authentication or authorization. | `SRC-08`, `ADR-003`; D (preview-only role switch) | `src/app/app.ts`, `app.html`, `README.md` |
| `WEB-PRE-08` | The layouts shall adapt at the existing narrow-screen breakpoint and use labelled controls where implemented. | D (UI presentation decision) | Component styles and templates; visual/accessibility testing is not recorded here. |

## 4. Current preview scenarios

These characterize existing UI behavior; they are not the PL6 authentication acceptance scenarios and do not constitute a PL7 implementation.

```gherkin
Scenario: Filter and inspect an illustrative network line
  Given the visitor opens the network screen
  When the visitor filters the list and selects a displayed line
  Then the matching sample line and its stop details are shown

Scenario: Use an updates control in preview
  Given the visitor opens the updates screen
  When the visitor marks a sample update as read
  Then its read state changes in the current page preview
  And no account preference or notification is saved

Scenario: Submit the disconnected login preview
  Given the visitor opens the login screen and completes required fields
  When the visitor submits the form
  Then the page explains that no account request was sent or saved
```

## 5. Explicit exclusions and unresolved work

- Real API calls, authentication/session state, route authorization, and persistent account data.
- Real network, schedule, disruption, ticket, occupancy, notification, and history data.
- Actual ticket purchase, staff editing, subscription persistence, report export, and password recovery.
- `Q-UI-01`: Should the visual role switch remain after real authentication and authorization are integrated? It is a preview-only control now.
- `Q-UI-02`: Which loading, empty, and error states should each screen show when connected to its API? This needs the approved API contract.
