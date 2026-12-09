# Tasks — `frontend-preview` (`metro-web`)

- **Purpose:** Record the visible implementation and its remaining verification boundary.
- **Status convention:** “Present (source inspection)” means the corresponding UI is visible in the checked-in source; it does not mean independently tested or integrated.

| Task ID | Description | Requirement(s) | Area / files | Depends on | Verifiable completion condition | Status |
| --- | --- | --- | --- | --- | --- | --- |
| `WEB-PRE-T01` | Provide the shared shell, routes, and passenger/staff preview navigation. | `WEB-PRE-07` | `src/app/app.ts`, `app.html`, `app.routes.ts` | — | Routes and role-specific preview links are present. | Present (source inspection) |
| `WEB-PRE-T02` | Present the passenger overview and searchable, selectable sample network. | `WEB-PRE-01`, `WEB-PRE-02` | `src/app/pages/dashboard.*`, `network.*` | `WEB-PRE-T01` | Overview links to network; filtering and line selection update displayed sample details. | Present (source inspection) |
| `WEB-PRE-T03` | Present ticket and notification/subscription previews with local-only controls. | `WEB-PRE-03`, `WEB-PRE-04` | `src/app/pages/tickets.*`, `updates.*` | `WEB-PRE-T01` | Screens show preview content and clearly avoid claiming changes are saved or tickets issued. | Present (source inspection) |
| `WEB-PRE-T04` | Present operational and history screens with preview-only actions. | `WEB-PRE-05` | `src/app/pages/staff.*`, `history.*` | `WEB-PRE-T01` | Operational sections and history period are selectable; actions are identified as not connected. | Present (source inspection) |
| `WEB-PRE-T05` | Present login and registration form layouts without backend requests. | `WEB-PRE-06` | `src/app/pages/auth.*` | `WEB-PRE-T01` | Route data selects form mode; required fields and preview-only submit notice are present. | Present (source inspection) |
| `WEB-PRE-T06` | Verify responsive, accessible, and runtime behavior of the current preview. | `WEB-PRE-08`, all preview requirements | Existing unit tests and browser/build checks | `WEB-PRE-T01`–`T05` | Record actual commands, outputs, and any limitations in `validation.md`. | Not run for this documentation task |

## Deferred integration tasks

Backend API integration, real authentication, authorization, persistent mutations, and live-data error handling remain future work. They are intentionally not tasks completed by this preview record.
