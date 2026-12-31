# FlowPad extension — Phase 0

An intentionally small proof of concept for the Chrome floating workspace. The
existing `dashboard/` landing page is separate and unchanged.

## Setup

Use Node.js 24 LTS (Node 22.13+ supported by the declared project requirement) and
pnpm 11.25.0. No API keys, backend, account, or database service are needed.

From the repository root:

```bash
cd apps/extension
pnpm install --frozen-lockfile
pnpm build
```

1. Open Chrome and navigate to `chrome://extensions`.
2. Enable Developer mode, click **Load unpacked**, and select
   `apps/extension/.output/chrome-mv3` (not the source folder).
3. Open or refresh a normal HTTP(S) webpage. Pin the FlowPad extension and click
   its toolbar icon to show or hide the pad across supported tabs.
4. Alternatively, run `pnpm dev` to use WXT's development browser.

After changing the source, rebuild, reload the extension and refresh the test
tabs. Do not uninstall the extension if you want to retain its local draft.

## What is implemented

- React + TypeScript WXT Manifest V3 entrypoints.
- Lavender panel in an isolated Shadow DOM; drag its header or use arrow keys
  while the drag handle is focused.
- One shared text draft across supported tabs, saved locally after every edit.
- Ctrl/Cmd+S or Save triggers an immediate write; the saved state is displayed
  only after the write completes.
- Fullscreen change handler moves the same React host into a compatible
  fullscreen container and returns it to the page on exit.
- Toolbar and close button toggle the shared workspace.
- No network calls or AI features.

## Manual Phase 0 acceptance tests

| Test | Expected behavior |
| --- | --- |
| Click toolbar icon | Floating pad opens on a supported page. |
| Type a sentence, wait for Saved locally, switch to another website | The shared draft appears there. |
| Edit in tab B, return to tab A | The updated draft appears. |
| Drag header, resize browser window | Pad moves and stays within the viewport. |
| Open YouTube, play a video, enter player fullscreen | Pad appears inside the fullscreen player container when the browser exposes a compatible element. |
| Type in fullscreen, exit fullscreen | Draft stays available; player does not receive normal typing shortcuts. |
| Refresh, close Chrome, reopen | Last successfully persisted text is restored. |
| Toggle extension off, then back on | Draft remains saved. |
| Turn off networking after a page is loaded | Note editing and local saving continue. |
| Open a restricted page (chrome://extensions, Web Store) | No page overlay is expected. |

## Automated tests

```bash
pnpm typecheck
pnpm test
pnpm build
pnpm exec playwright install chromium
pnpm test:e2e
```

Vitest checks draft validation, coordinate clamping and fullscreen anchor choice.
The Playwright test uses an unpacked extension, a local fixture with a fullscreen
container, two tabs and a persistent browser profile. It verifies typing,
cross-tab sync, reload, fullscreen entry/exit, show/hide and restart recovery.
It does not test the real YouTube player or the native toolbar click. An optional
`CHROMIUM_PATH` environment variable selects a compatible Chromium binary.

## Architecture and limitations

`entrypoints/background.ts` handles the toolbar click and toggles one storage
flag. Each top-level HTTP(S) content script watches that flag and mounts the
React pad on demand. `features/workspace/FloatingPad.tsx` owns the editor state;
Chrome extension storage change events synchronize the one draft. Storage is
extension-local even when the user changes websites.

The prototype requests storage and all HTTP(S) content-script access so it can
follow across websites. It does not read page content. Shadow DOM isolates styles,
but is not a security boundary against hostile pages. Only use non-sensitive
test content for this prototype.

This is not a production notes database: concurrent edits use last-write-wins,
and a crash before a write completes can lose the pending edit. Position is
not persisted yet. Fullscreen on video-only, iframe, or protected elements is
not supported; the pad is hidden during such fullscreen sessions. Actual YouTube
behavior still needs manual validation.

Current-tab-only mode, resizing/minimizing the full workspace, Tiptap, IndexedDB,
folders, backups, appearance settings and AI all belong to later milestones.
