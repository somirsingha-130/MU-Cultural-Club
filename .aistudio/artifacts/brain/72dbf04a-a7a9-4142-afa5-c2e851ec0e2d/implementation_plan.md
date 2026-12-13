# Identity Update: Somir Singha Across Portal, Sign-In & Notices

Update the club member identity across the Management Portal, Sign-In system, and Notice Service to display your real name (**Somir Singha**) and completely remove all **Cadet Lance Corporal** titles and role badges.

## User Review & Critical Decisions

> [!IMPORTANT] All key preferences from our clarification interview are confirmed below and will guide the implementation.

- **Confirmed Decision 1 — Name Spelling**: Display **Somir Singha** consistently everywhere your profile, audition entry, schedule export, or notice attribution appears.
- **Confirmed Decision 2 — Role Badge Removal**: Remove the **Cadet Lance Corporal** pill badge from the Management Portal header and show your name/avatar cleanly without an extra role badge.
- **Confirmed Decision 3 — Update Scope**: Apply the identity cleanup across the **Management Portal**, **Sign-In / Auth Store**, and **Notice Service** (plus cached browser state migration so stale values do not persist).

## 1. Overview & Core Concept

- **What It Does**: Replaces placeholder cadet rank metadata and the misspelled surname (`Somir Sinha`) with your real name (**Somir Singha**) across all interactive portals, member rosters, downloadable schedules, quick demo sign-in buttons, and notice attribution records.
- **Target Audience / Persona**: **Somir Singha**, coordinating cultural club auditions, schedules, and notices without an unwanted cadet rank label.
- **Key Value**: Ensures authentic personal branding across every member-facing surface and exported schedule document, even for returning browser sessions with existing local storage data.

## 2. User Experience & Visual Design

- **Key User Flows**:
  1. **Sign-In Modal**: Opening the Sign In modal displays the one-click demo button labeled **Somir Singha** (without `(Cadet)`). Signing in loads your updated account profile (`Somir Singha`).
  2. **Management Portal Header & Welcome Banner**: Opening the Management Portal greets `"Welcome back, Somir!"` and displays your `SS` avatar and `Main Site ->` button cleanly without the `"Cadet Lance Corporal"` pill badge beside the avatar.
  3. **Quick Controls, Rosters & Schedule Exports**:
     - The Quick Controls panel subtitle updates from `"Cadet & Lead executive operations"` to `"Executive & Lead coordination operations"`.
     - The Roster Modal and Auditions Lineup list **Somir Singha** cleanly with your wing (`Coordination & Auditions`) and standard student/member ID (`MU-EXEC-SS`), removing `(Cadet Lance Corporal)` and `MU-CADET-SS`.
     - Exporting the official schedule generates `"Managed by: Somir Singha"` in the document header and lists `Somir Singha` in the candidate table.
  4. **Notice Attribution**: Notice configuration defaults and update attribution use `Somir Singha` rather than `Somir Sinha (Cadet Lance Corporal)`.
- **Visual Identity & Theme**: Preserves the existing Metropolitan University Cultural Club indigo/slate Management Portal aesthetic (`--background`, `--primary`, indigo gradient welcome banner, and `SS` monogram avatar) with a cleaner, less cluttered top-right header area once the role pill is removed.
- **Interactive Feedback & Motion**: Immediate synchronization via existing custom browser events (`mucc_auth_state_changed`, `mucc_notice_updated`) and automatic migration of cached local storage records on load.

## 3. Key Product Decisions & Trade-Offs

- **Decision 1 — Automatic Local Storage Migration**:
  - *Chosen Approach*: Update the user lookup and notice initialization logic to detect and migrate any previously cached `user-somir-01` or notice attribution strings still containing `"Somir Sinha"`, `"Cadet Lance Corporal"`, or `"MU-CADET-SS"` in browser storage.
  - *Why*: Browsers that previously ran the app retain the old seeded data in `localStorage`. Without migration, returning sessions would continue displaying the old name and cadet badge text.
  - *Alternatives Considered*: Only updating initial seed constants, which would require manually clearing browser storage to see the changes.
- **Decision 2 — Clean Header Without Replacement Title Pill**:
  - *Chosen Approach*: Remove the role badge element from the Management Portal header completely rather than replacing it with another title string, per your preference.
  - *Why*: Keeps the top navigation uncluttered while still showing your `SS` avatar and personalized welcome greeting.

## 4. Technical Architecture & Data Strategy

- **Architecture & Data Flow Diagram**:

```text
┌──────────────────────────────────────────────────────────────────────┐
│                   Browser Local Storage & Seed Layer                 │
│  • Auth User Store (migrates user-somir-01 -> "Somir Singha")        │
│  • Notice Config Store (updates lastUpdatedBy -> "Somir Singha")     │
└───────────────────┬──────────────────────────────┬───────────────────┘
                    │                              │
                    ▼                              ▼
┌───────────────────────────────┐  ┌───────────────────────────────────┐
│        Sign-In Modal          │  │        Notice Settings Modal      │
│  • Demo login: "Somir Singha" │  │  • Attributes edits to            │
│  • Syncs updated UserAccount  │  │    "Somir Singha"                 │
└───────────────┬───────────────┘  └───────────────┬───────────────────┘
                │                                  │
                └──────────────┬───────────────────┘
                               ▼
┌──────────────────────────────────────────────────────────────────────┐
│                       Management Portal View                         │
│  • Header: Avatar "SS" + "Main Site" (no Cadet Lance Corporal badge) │
│  • Quick Controls: "Executive & Lead coordination operations"        │
│  • Auditions, Roster & Schedule Export: "Somir Singha"               │
└──────────────────────────────────────────────────────────────────────┘
```

- **Data Model & State**:
  - **UserAccount (`user-somir-01`)**: `name` becomes `"Somir Singha"`, `studentId` updates from `"MU-CADET-SS"` to `"MU-EXEC-SS"`, and `batch` updates from `"Cadet Lance Corporal"` to `"Executive Lead"` (internal profile field, not rendered as a header badge).
  - **NoticeConfig**: `lastUpdatedBy` updates to `"Somir Singha"`.
- **Interactive Component & State Mapping**:
  - Loading the application checks stored user and current-session records, normalizing `user-somir-01` if legacy cadet fields are present so the active session immediately reflects `Somir Singha`.
  - Opening the Sign-In modal triggers `handleQuickDemoSomir` with the updated label `"Somir Singha"`, logging into the migrated account and dispatching `mucc_auth_state_changed`.
  - Opening the Management Portal renders the header without the badge span, displays `"Somir Singha"` in the Auditions and Roster modals, and outputs `"Managed by: Somir Singha"` in the exported schedule file.
