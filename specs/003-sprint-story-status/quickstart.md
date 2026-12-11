# Quickstart & Validation Guide: Sprint Story Status Display

**Feature**: `003-sprint-story-status`

## Prerequisites
- Node.js >= 16.14.0 and npm >= 8.3.1
- Workspace dependencies installed (`npm install` at repo root)

## 1. Automated Unit / Component Tests
Run the `packages/shared` test suite to verify `SprintBoard` story status rendering and edge cases:

```bash
npm run test-pkg:shared
```

**Expected outcomes**:
- Taskless stories and issues with a valid workflow status render a blank status block in the corresponding column.
- Taskless items with missing or unrecognized statuses leave all 7 columns empty.
- Stories with one or more tasks render only `SprintTaskCard` elements and no blank story block.

## 2. Build Verification
Verify TypeScript compilation and bundle build for `packages/shared` and `packages/web-app`:

```bash
npm run build-pkgs:web-app
```

**Expected outcome**: Build completes with zero TypeScript or CSS module errors.

## 3. Visual / End-to-End Verification
Start the web app locally (`npm run dev` or `npm start`) and open `/sprint` (or `/project/{project}/sprint/--curr--`):
1. Locate a planned story or issue with no tasks (e.g., `I-108`) that has a workflow status set: verify a blank white block appears in the matching status column while other columns remain empty.
2. Locate a planned story with tasks (e.g., `S-173`): verify its task cards render with their dark blue header and title, and no blank story block appears.
3. Click on a blank story block: verify no navigation or modal occurs (read-only visual indicator).
