# Rules for Claude

Read APP-TEMPLATE.md (how we build apps) and NOTES.md (this app's decisions and to-do list) before starting work.

## Git
- Only use read-only git commands unless authorised otherwise.
- Ask before every commit, tag, push, branch or merge. Approval for one doesn't cover the next.
- One commit per feature. Tag every release.
- Never push until the user has tested the change and said to push. `main` is the live app.

## Building
- Structure the project as its requirements need, starting from the layout in APP-TEMPLATE.md.
- Plain HTML, CSS and JavaScript. No framework and no build step.
- The app must work offline, except for features that need live information.
- Keep libraries in vendor/ with their licences. Don't load code from other sites.
- Use a Python venv, installing one if needed, when it's a safer way to test, build or run.

## Users' data
- Updates must never lose saved data. Convert old records, never wipe them.
- What users make stays on their device. Never upload it without asking the user first.
- Never put passwords, keys or personal files in the repository. It's public.

## Before saying it's done
- Run the tests and try the change in the running app. Say what wasn't tested.
- Follow the release checklist in APP-TEMPLATE.md for every release.
- Keep NOTES.md up to date.

## This app only
- Two players may be on different versions for a while. Keep the messages in js/session.js compatible, or say clearly that both must update.
- Only the sender may see the secret word before the reveal. Never put it in `state`, which goes to both devices.
