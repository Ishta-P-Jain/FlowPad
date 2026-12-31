# FlowPad

### Learn. Capture. Understand. Continue.

FlowPad is an AI-powered, local-first browser extension designed to provide students with a seamless and distraction-free learning workspace directly inside their browser.

## Project Status

🚧 Currently in development.

### Phase 0 — extension foundation

A minimal WXT + React + TypeScript proof of concept lives in [`apps/extension`](apps/extension/README.md). See its setup guide for local installation, the automated checks, and the fullscreen/cross-tab acceptance tests. The existing `dashboard/` directory contains the separate landing page.

## Overview

Students frequently switch between educational videos, documentation, websites and separate note-taking applications while learning. Traditional note-taking tools often interrupt the learning experience, particularly when watching videos in full-screen mode or navigating between browser tabs.

FlowPad aims to solve this problem by introducing a persistent, draggable and resizable learning workspace that allows students to capture notes, organize information, generate AI-powered summaries and ask contextual questions without leaving their learning environment.

The project focuses on simplicity, accessibility, privacy, affordability and long-term extensibility.

## Project Objectives

- Enable note-taking alongside online learning without requiring separate applications or split-screen arrangements.
- Support floating workspaces within compatible webpages and full-screen YouTube sessions.
- Maintain workspace continuity across browser tabs.
- Provide a rich, Notion-inspired note-taking experience.
- Prevent avoidable data loss through automatic saving and draft recovery.
- Offer contextual AI summaries and educational question answering.
- Provide customizable appearance and eye comfort settings.
- Keep core functionality available offline and free of recurring infrastructure costs.
- Build a modular and maintainable architecture that supports future development.

## Planned Features

### Floating Learning Workspace

- Draggable and resizable floating panel.
- Full-screen YouTube support where browser capabilities permit.
- Follow-across-tabs and current-tab-only modes.
- Minimize and restore functionality.
- Persistent workspace position and size.

### Rich Text Note Editor

- Text formatting, headings, lists and checklists.
- Code blocks and mathematical equations.
- Tables, links and embedded images.
- Screenshot capture and clipboard image support.
- Notion-inspired slash commands.
- Folder-based note organization.
- Favorites, tags and note search.

### Automatic Saving and Recovery

- Automatic local saving.
- Manual saving using Ctrl + S.
- Draft recovery after browser restart.
- Restoration of the last active workspace.
- Trash and backup functionality.
- Offline access to saved notes.

### AI-Powered Summarization

- Summaries of available YouTube transcripts.
- Webpage and article summarization.
- Summarization of selected text and personal notes.
- Quick summaries, detailed explanations and revision notes.
- Direct insertion of generated summaries into notes.

### Context-Aware AI Assistant

- Ask questions about current learning material.
- Receive simplified explanations and practical examples.
- Understand programming and academic concepts.
- Reference available source material and timestamps.
- Save useful AI responses directly into notes.

### Appearance and Eye Comfort

- Light and dark themes.
- System theme synchronization.
- Adjustable warm screen tint.
- Optional brightness reduction.
- Customizable reading preferences.
- Distraction-free focus mode.

### Learning Continuity

- Timestamp-linked video notes.
- Source URL tracking.
- Restore the previous learning session.
- Continue editing from the last saved state.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React, TypeScript |
| Browser Extension | WXT, Manifest V3 |
| Styling | Tailwind CSS, shadcn/ui |
| Rich Text Editor | Tiptap |
| State Management | Zustand |
| Local Database | IndexedDB, Dexie.js |
| Browser Storage | Chrome Storage API |
| Backend | Hono, TypeScript |
| Artificial Intelligence | Gemini API, extensible AI provider interface |
| Content Extraction | Mozilla Readability, permitted transcript sources |
| Validation | Zod |
| Testing | Vitest, Playwright |
| Deployment | Cloudflare Workers, Vercel |
| Version Control | Git, GitHub |
| CI/CD | GitHub Actions |

## Architecture

FlowPad follows a local-first architecture consisting of a browser extension, local persistence layer and lightweight serverless AI gateway.

The browser extension manages the floating workspace, rich text editor, user preferences and browser interactions.

IndexedDB stores notes, folders, drafts and attachments locally, allowing the core application to operate offline.

The serverless backend handles external AI requests while protecting shared API credentials. An extensible provider interface enables future integration with additional AI models.

## Privacy and Security

FlowPad is designed with privacy as a core principle.

- Notes and attachments are stored locally by default.
- External AI processing requires user-initiated requests.
- Shared API credentials are protected on the backend.
- Browser permissions are minimized.
- Extracted webpage content is treated as untrusted input.
- Users retain control over their notes and backups.

## Project Structure

- `apps/extension` — Browser extension and learning workspace.
- `apps/api` — Serverless AI backend.
- `apps/website` — Planned product landing page.
- `packages/shared` — Shared types, schemas and constants.
- `docs` — Product specifications, architecture and roadmap.
- `.github/workflows` — Automated testing and build workflows.


## Future Scope

- Cross-device synchronization.
- Offline AI inference.
- Semantic search across notes.
- AI-generated flashcards and quizzes.
- OCR-based screenshot processing.
- Collaborative learning workspaces.
- Support for additional browsers.
- Optional desktop companion application.

## Limitations

FlowPad operates within browser extension security boundaries. Floating workspace support may vary across websites and full-screen implementations.

AI functionality depends on external provider availability and free-tier usage limits. Transcript-based features depend on legitimately accessible source content.

Core note-taking and local storage are designed to remain independent of external AI services.

## Repository

https://github.com/Ishta-P-Jain/FlowPad

## Developer

Ishta P Jain

## Vision

FlowPad aims to become a student's personal learning companion — a workspace that allows knowledge to be captured, understood, organized and revisited without interrupting the natural flow of learning.
