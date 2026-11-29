# Mini Task Tracker

A single-page Kanban board for tracking tasks through **Pending**, **In progress**, and **Done**. It uses plain HTML, CSS, and JavaScript and saves tasks in the browser.

## Run locally

From the project folder, start a static server with Python 3.

```sh
python -m http.server 8000 --bind 127.0.0.1
```

Use `python3` if that is the command for your Python installation. Open [the local board](http://127.0.0.1:8000/).

## Use the board

- **Add a task.** Enter a title and due date. Choose Low, Medium, High, or No priority. You can change the priority on the card later.
- **Move a task.** Drag cards between columns in the desktop **All** view. The **Move to** menu works with a mouse, keyboard, or touch in any view. The checkbox marks a task done or returns it to Pending.
- **Filter tasks.** Combine the status tabs, title search, and priority filter.
- **Delete a task.** Use **Delete** on its card. **Undo** restores the most recent deletion during the current page session.

The header date and due-date labels follow your device's local calendar. The browser saves task titles, dates, priorities, and statuses in `localStorage`. Open the same URL in the same browser profile to see your saved board after a refresh.

## Quick walkthrough

1. Add two sample tasks with different priorities and due dates.
2. Move one to **In progress**, then find it using the status tab and priority filter.
3. Refresh and confirm the task keeps its column and priority.
4. Delete the sample task and use **Undo** to restore it.

See the [PRD](prd.md#browser-smoke-test) for the full browser checklist.

## AI prompts

The prompts used to plan, build, and test the tracker are recorded in [prompts.md](prompts.md) and this project was built using codex.

## Project files

- [index.html](index.html) defines the form, filters, columns, and card template.
- [style.css](style.css) styles the responsive board and loads the bundled Bodoni Moda and Manrope fonts.
- [app.js](app.js) manages task changes, filtering, rendering, and browser storage.
- [assets/](assets/) contains the font files and their licenses.
