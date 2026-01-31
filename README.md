# VectorCam Interview Exercise

This repository contains a simplified but intentionally imperfect review & annotation dashboard built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, and **shadcn/ui** components.  
The goal of the exercise is to evaluate a candidate’s ability to reason about existing code, improve its structure, and design new features under realistic constraints.

---

## Running the project

1. Ensure you are using **Node.js 20.17.0**
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```
4. Navigate to **http://localhost:3000**  
   The interview task lives under the **/interview** route.

---

## Architecture (Phase 1 – Refactor)

Application state and API interaction live in **RecordsContext**, which owns:
- records
- loading
- error
- history
- refresh
- updateRecord
- clearHistory

**RecordList** acts as the main container component. It:
- holds local UI state (selected record, active filter)
- composes focused child components:
  - RecordFilter
  - RecordSummary
  - HistoryLog
- applies filtering before rendering the list

The detail dialog calls:

```
updateRecord(id, updates, previousStatus)
```

Passing `previousStatus` explicitly avoids relying on stale state when appending history entries during async updates.

Summary counts are derived from context state inside **RecordSummary**.  
History entries are displayed **newest-first** in **HistoryLog**.

For large histories in production, the log would be **paginated or virtualised** and **persisted server-side** rather than stored purely in memory.

---

## What’s implemented (Submission summary)

This submission completes the **Phase 1 refactor** and the **core Phase 2 feature set** described in the prompt.  
The focus was on clarifying responsibilities, fixing state-flow bugs, and implementing review workflows that are simple today but conceptually scalable.

---

### Phase 1 – Refactor & Architecture

- **RecordsContext**
  - Cleaned up with consistent naming and clear responsibilities
  - Fixed a history bug by explicitly passing `previousStatus` from the dialog into `updateRecord`
  - Centralised API interaction and mutation logic so UI components remain declarative

- **RecordList**
  - Converted into a true container component
  - Delegated responsibilities to focused child components:
    - RecordFilter for status selection
    - RecordSummary for derived counts
    - HistoryLog for the audit trail
  - The active filter is applied before rendering so “X showing” always reflects reality
  - Global state lives in context; filters and summary counts are derived state

---

### Phase 2 – Features

- **Detail dialog**
  - Performs a PATCH request to the mock API on save
  - Validation requires a non-empty note when setting status to **Flagged** or **Needs Revision**
  - Save is blocked with inline feedback if validation fails
  - On success:
    - record list updates
    - summary counts update
    - history entry is appended
    - lightweight “Saved.” confirmation is shown
    - dialog closes after a short delay

- **Filter**
  - Uses the existing RecordFilter component
  - Clear default of **All**
  - List remains correct after updates (e.g., approving a pending record removes it from the pending view)

- **Summary**
  - Displays counts for all four statuses:
    - Pending
    - Approved
    - Flagged
    - Needs Revision
  - Updates reactively as records change

- **History**
  - Displays status changes newest-first
  - Each entry includes:
    - record id
    - timestamp
    - previous → new status
    - note (if present)
  - Clearing the log clears only in-memory entries
  - README documents how large histories would be handled in production

---

## Tests

- Existing **RecordCard** tests continue to pass
- New dialog-focused tests cover:
  - Flagged / Needs Revision without a note blocks save and shows validation
  - Approved save calls `updateRecord` with correct arguments
  - Flagged save with a note persists correctly
- Test setup mocks `scrollIntoView` for Radix UI components in jsdom

---

## Context

VectorCam is used by entomologists and public health program managers to review and annotate specimen data collected in the field.  
This exercise focuses on the **web dashboard** portion of the system, not the mobile capture pipeline.

A mock API at **/api/mock/records** serves an in-memory list of records and supports **GET** and **PATCH** operations.  
Data resets whenever the server restarts.

---

## Phase 1 – Analyse & Refactor (Original prompt)

The code in the interview module is intentionally messy. It mixes concerns, uses inconsistent naming, and places logic in awkward locations.  
The task is to reason about the code, untangle it, and create a clean, maintainable architecture.

Key pieces include:
- RecordsContext.tsx – data fetching, updates, and history
- RecordList.tsx – container integrating filter, summary, history, and dialog
- UI components such as RecordCard and RecordDetailDialog
- Pages for the landing route and the /interview route

---

## Phase 2 – Extend & Design (Original prompt)

The prompt asks for implementing review actions, filtering, summary counts, and history tracking using the existing dialog and mock API, with optional extensions such as pagination and optimistic concurrency.

---

## UI / UX

Small, incremental UI improvements were made for clarity and feedback without changing data flow.  
The focus was on readability, validation feedback, and predictable interactions.

---

## Implementation notes

- Mock API: `src/app/api/mock/records/route.ts`
- Main review UI: `src/app/interview/`
- Shared UI components: `src/components/ui/`
- Pagination and optimistic concurrency are intentionally not implemented unless explicitly requested

---

**Goal:** demonstrate clear reasoning, good software design, and thoughtful tradeoffs — not over-engineering.
