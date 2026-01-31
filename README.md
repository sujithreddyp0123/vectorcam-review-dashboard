# VectorCam Interview Exercise

This repository contains a simplified but intentionally imperfect review & annotation dashboard built with Next.js (App Router), TypeScript, Tailwind CSS, and shadcn/ui components. The goal of the exercise is to evaluate a candidate’s ability to reason about existing code, improve its structure, and design new features under realistic constraints.

## Running the project

1. Ensure you are using Node.js 20.17.0.
2. Install dependencies:
   npm install
3. Start the development server:
   npm run dev
4. Navigate to http://localhost:3000. The interview task lives under the /interview route.

## Architecture (Phase 1 – Refactor)

Application state and API interaction live in RecordsContext, which owns records, loading, error, history, refresh, updateRecord, and clearHistory. RecordList acts as the main container component. It holds local UI state (selected record and active filter), composes focused child components (RecordFilter, RecordSummary, HistoryLog), and applies filtering before rendering the list.

The detail dialog calls updateRecord(id, updates, previousStatus). Passing previousStatus explicitly avoids relying on stale state when appending history entries during async updates.

Summary counts are derived from context state inside RecordSummary. History entries are displayed newest-first in HistoryLog. For large histories in production, this log would be paginated or virtualised and persisted server-side rather than stored purely in memory.

## What’s implemented (Submission summary)

This submission completes the Phase 1 refactor and the core Phase 2 feature set described in the prompt. The focus was on clarifying responsibilities, fixing state-flow bugs, and implementing review workflows that are simple today but conceptually scalable.

Phase 1 – Refactor & Architecture:
RecordsContext was cleaned up with consistent naming and clear responsibilities. A history bug was fixed by explicitly passing previousStatus from the dialog into updateRecord, avoiding reliance on stale state during async updates. API interaction and mutation logic were centralised so UI components remain declarative.

RecordList was converted into a true container component. Responsibilities were delegated to focused child components: RecordFilter for status selection, RecordSummary for derived counts, and HistoryLog for the audit trail. The active filter is applied before rendering so “X showing” always reflects reality. Global state lives in context, while filters and summary counts are derived state. History is kept in memory for the exercise; in production it would be paginated or virtualised and persisted server-side.

Phase 2 – Features:
The detail dialog performs a PATCH request to the mock API on save. Validation requires a non-empty note when setting status to Flagged or Needs Revision, with inline feedback and blocked save when missing. On successful save, the record list updates, summary counts update, a history entry is appended, a lightweight “Saved.” confirmation is shown, and the dialog closes after a short delay.

Filtering uses the existing RecordFilter component with a clear default of “All”. The list remains correct after updates, for example approving a pending record removes it from the pending view.

RecordSummary displays counts for all four statuses (Pending, Approved, Flagged, Needs Revision) and updates reactively as records change.

HistoryLog shows status changes newest-first. Each entry includes record id, timestamp, previous to new status, and note if present. Clearing the log clears only in-memory entries. The README documents that large histories would be handled in production via pagination or virtualisation with persistence.

Tests:
Existing RecordCard tests continue to pass. New dialog-focused tests cover: flagged or needs revision without a note blocks save and shows validation; approved save calls updateRecord with correct arguments; flagged save with a note persists correctly. Test setup mocks scrollIntoView for Radix UI components in jsdom.

## Context

VectorCam is used by entomologists and public health program managers to review and annotate specimen data collected in the field. This exercise focuses on the web dashboard portion of the system, not the mobile capture pipeline. A mock API at /api/mock/records serves an in-memory list of records and supports GET and PATCH operations. Data resets whenever the server restarts.

## Phase 1 – Analyse & Refactor (Original prompt)

The code in the interview module is intentionally messy. It mixes concerns, uses inconsistent naming, and places logic in awkward locations. The task is to reason about the code, untangle it, and create a clean, maintainable architecture.

Key pieces include RecordsContext.tsx for fetching and updating records and tracking history, RecordList.tsx as the list container integrating filter, summary, history, and dialog, supporting UI components such as RecordCard and RecordDetailDialog, and pages for the landing route and the /interview route.

## Phase 2 – Extend & Design (Original prompt)

The prompt asks for implementing review actions, filtering, summary counts, and history tracking using the existing dialog and mock API, with optional extensions such as pagination and optimistic concurrency.

## UI / UX

Small, incremental UI improvements were made for clarity and feedback without changing data flow. The focus was on readability, validation feedback, and keeping interactions predictable.

## Implementation notes

The mock API lives in src/app/api/mock/records/route.ts. The main review UI lives under src/app/interview/*. Shared UI components live in src/components/ui/*. Pagination and optimistic concurrency are intentionally not implemented unless explicitly requested.

Remember, the goal of this exercise is to demonstrate clear reasoning, good software design, and thoughtful tradeoffs, not over-engineering.
