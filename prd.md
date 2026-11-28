# Mini Task Tracker PRD

Build a single-page Kanban board that lets one person see what is due and move tasks among Pending, In progress, and Done. Save tasks in the browser so they are available after refresh. The internship brief provides a 2–3 hour timebox and evaluates the working app, the candidate's use of AI, and their ability to test and explain the result.

The assignment source is `Intern_AI_Task_Mini_Task_Tracker.pdf`.

## Board requirements

| Feature | Acceptance criteria |
| --- | --- |
| Add a task | The form requires a title and a due date. A whitespace-only title is rejected. A valid task appears in Pending after it is saved. Past dates and duplicate titles are allowed. |
| List tasks | All is the default view and shows every saved task across all three columns. Each card shows the title, due date, and controls to complete, move, or delete it. |
| Set a priority | A task can have Low, Medium, High, or No priority. Set it in the form or edit it directly on the card. |
| Mark a task done | A checkbox marks a task complete and applies a visible strikethrough. Unchecking makes the task pending again. |
| Move a task | In All on desktop, drag a card to another column to change its status. Highlight the valid drop target. A canceled drop or a drop in the same column leaves the task in place. Use the Move to menu from any filter with a mouse, keyboard, or touch. |
| Delete a task | Delete removes the selected task. Tasks with identical titles can be deleted independently. |
| Filter tasks | All shows the three columns. Pending, In progress, and Done show their respective column. Title filtering ignores case and surrounding whitespace. The priority filter combines with the current status and title filters. If a status filter would hide a new task, switch to Pending. Clear a title or priority filter that would hide the new task. |
| Persist tasks | Refreshing the same app URL in the same browser profile preserves task titles, dates, priorities, and their column. Deleted tasks stay deleted. |

## Board details

- **Due-date labels.** Pending and In progress tasks display Overdue, Due today, or Due tomorrow when applicable. Use the browser's local calendar date and keep the actual due date visible in every row.
- **Pending counter and empty states.** The counter shows the total pending across all tasks and updates after each change. Empty columns keep their heading and show an appropriate message.
- **Mobile layout.** The form and the three columns stack on narrow screens. Long titles wrap, and the task controls remain easy to reach. At 375 px, the page fits without horizontal scrolling.

**Undo Delete.** Offer Undo for the most recent deletion in the current page session. Restore the task with the same ID, title, due date, priority, and status. A restored task survives refresh.

## Implementation scope

Use plain HTML, CSS, and JavaScript with browser `localStorage`. Keep the existing `mini-task-tracker.tasks` storage key and task fields `id`, `title`, `dueDate`, and `done`. Use optional `inProgress` and `priority` fields. Older tasks without a saved priority appear as No priority. Keep dates in `YYYY-MM-DD` form. If saving fails, show an error and keep the last saved board and any unsubmitted form input.

## Browser smoke test

1. Add tasks due yesterday, today, and tomorrow, including two with the same title. Try a whitespace-only title and a missing date. Check the saved tasks and the due-date labels.
2. In All, drag a card from Pending to In progress. Refresh and verify it is still there. Use the Move to menu to put it in Done. Check the pending counter after each move.
3. Use the Pending filter and complete one of the same-title tasks with the keyboard. Delete the other and refresh. Verify the completed card is in Done and the deleted card stays gone.
4. Check an empty column and the layout at 375 px with a long title. Delete and restore a completed task, then refresh to confirm it remains completed.
5. Filter by part of a title in All, Pending, In progress, and Done. Check an unmatched search, then clear it and verify the cards reappear.
6. Add High and Low priority tasks. Combine a priority selection with the status and title filters, then edit a priority on a card and refresh to confirm it was saved.

## Evaluation submission

- Package the project as a ZIP or provide a GitHub link. Include a short instruction for opening the app.
- Capture two real browser screenshots. Show the All view with a few tasks and the Done filter in use.
- Include the actual AI prompt history as a text file or chat export.
- Write a reflection of 5–8 lines covering the AI tool used, an actual problem or correction and how it was handled, and what could improve with more time.
- The candidate personally runs the browser checks and prepares to explain how a drop or checkbox updates the task, saves it, and redraws the board. The assignment calls for independent work and prohibits sharing the solution with other candidates.
