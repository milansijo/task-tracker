# Mini Task Tracker

Read [prd.md](prd.md) for board behavior, acceptance criteria, and submission requirements.

## Project layout

- `index.html` contains the form, filters, three columns, and task card template.
- `style.css` contains the board layout, drop feedback, and responsive styles.
- `app.js` contains validation, task state, interactions, rendering, and browser persistence.

Use plain HTML, CSS, JavaScript, and built-in browser APIs.

## Implementation

- Use a single task array and derive the Pending, In progress, and Done columns and the pending count from it. Keep the status, title, and priority filters in memory.
- Keep the existing `localStorage` key and task fields. Use the optional boolean `inProgress` alongside `done`. At most one flag is true. A task is Pending when `done` is false and `inProgress` is false or absent. Write the next array before reflecting a successful change and preserve the last saved board on errors.
- Accept optional `priority` values of `none`, `low`, `medium`, or `high`. Treat an absent priority as `none` and save card edits through the shared update.
- Route native drag and drop in All, the Move to menu, and checkbox changes through the same update. Keep the menu and checkbox available in every view for keyboard and touch use.
- Use stable IDs to move or delete tasks, including duplicate titles. Undo restores the most recent deletion for the current page session.
- Use native form controls, associated labels, descriptive task actions, and visible keyboard focus. Render task titles as text with `textContent`.
- Derive date labels from local calendar dates. Compute tomorrow by advancing the local calendar day so the date works across month boundaries and daylight-saving changes.

## Run and verify

From the project root, use a local static server. If Python 3 is available, run:

```powershell
python -m http.server 8000 --bind 127.0.0.1
```

If needed, use the Python executable reported by Codex's `load_workspace_dependencies` tool. Open `http://127.0.0.1:8000/` and use the same URL and browser profile when checking refresh. Run the PRD smoke test in a real browser and inspect the console. The candidate repeats the browser checks personally and records the actual prompts and corrections.
