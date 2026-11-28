"use strict";

const storageKey = "mini-task-tracker.tasks";
const form = document.querySelector("#task-form");
const titleInput = document.querySelector("#task-title");
const dateInput = document.querySelector("#task-date");
const priorityInput = document.querySelector("#task-priority");
const todayLabel = document.querySelector("#today");
const board = document.querySelector("#task-board");
const columns = [...board.querySelectorAll("[data-column]")];
const taskTemplate = document.querySelector("#task-template");
const storageMessage = document.querySelector("#storage-message");
const filterButtons = [...document.querySelectorAll("[data-filter]")];
const taskSearch = document.querySelector("#task-search");
const priorityFilter = document.querySelector("#priority-filter");
const searchStatus = document.querySelector("#search-status");
const pendingCount = document.querySelector("#pending-count");
const dragHint = document.querySelector("#drag-hint");
const undoNotice = document.querySelector("#undo-notice");
const undoButton = document.querySelector("#undo-button");
const priorities = ["none", "low", "medium", "high"];
const dueLabels = { overdue: "Overdue", today: "Due today", tomorrow: "Due tomorrow" };
const emptyMessages = {
  pending: "No pending tasks.",
  "in-progress": "No tasks in progress.",
  done: "No completed tasks yet.",
};
const headerDateFormat = new Intl.DateTimeFormat(undefined, {
  weekday: "long", month: "long", day: "numeric",
});
const taskDateFormat = new Intl.DateTimeFormat(undefined, {
  dateStyle: "medium", timeZone: "UTC",
});

let storageReadable = true;
let tasks = loadTasks();
let activeFilter = "all";
let lastDeletion;
let draggedTask;

function showStorageMessage(message) {
  storageMessage.textContent = message;
  storageMessage.hidden = !message;
}

function isSavedTask(task) {
  if (!task || typeof task.id !== "string" || !task.id ||
      typeof task.title !== "string" || !task.title.trim() ||
      (task.priority !== undefined && !priorities.includes(task.priority)) ||
      (task.inProgress !== undefined && typeof task.inProgress !== "boolean") ||
      (task.done && task.inProgress) ||
      typeof task.done !== "boolean" || typeof task.dueDate !== "string" ||
      !/^\d{4}-\d{2}-\d{2}$/.test(task.dueDate)) {
    return false;
  }
  const date = new Date(task.dueDate + "T00:00:00Z");
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === task.dueDate;
}

function loadTasks() {
  try {
    const savedTasks = JSON.parse(localStorage.getItem(storageKey) ?? "[]");
    if (!Array.isArray(savedTasks) || !savedTasks.every(isSavedTask) ||
        new Set(savedTasks.map(task => task.id)).size !== savedTasks.length) {
      throw new Error("Invalid saved task data");
    }
    return savedTasks;
  } catch {
    storageReadable = false;
    showStorageMessage("Saved tasks couldn't be read. Reload to try again.");
    return [];
  }
}

function saveTasks(nextTasks) {
  if (!storageReadable) return false;

  try {
    localStorage.setItem(storageKey, JSON.stringify(nextTasks));
  } catch {
    showStorageMessage("The change couldn't be saved. Please try again.");
    return false;
  }

  tasks = nextTasks;
  showStorageMessage("");
  return true;
}

function localDateKey(date) {
  const year = String(date.getFullYear()).padStart(4, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return [year, month, day].join("-");
}

function dueStatus(dueDate, today, tomorrow) {
  if (dueDate < today) return "overdue";
  if (dueDate === today) return "today";
  if (dueDate === tomorrow) return "tomorrow";
  return "";
}

function titleQuery() {
  return taskSearch.value.trim().toLowerCase();
}

function clearDrag() {
  draggedTask = undefined;
  board.querySelector(".is-dragging")?.classList.remove("is-dragging");
  for (const column of columns) column.classList.remove("is-drop-target");
}

function taskColumn(task) {
  if (task.done) return "done";
  return task.inProgress ? "in-progress" : "pending";
}

function updateTask(task, changes, focusSelector) {
  const nextTasks = tasks.map(item => item.id === task.id ? { ...item, ...changes } : item);
  if (!saveTasks(nextTasks)) return false;
  renderTasks(task.id, focusSelector);
  return true;
}

function moveTask(task, destination, focusSelector) {
  return updateTask(task, {
    done: destination === "done",
    inProgress: destination === "in-progress",
  }, focusSelector);
}

function createTaskCard(task, today, tomorrow) {
  const card = taskTemplate.content.firstElementChild.cloneNode(true);
  const checkbox = card.querySelector(".task-checkbox");
  const date = card.querySelector(".task-date");
  const badge = card.querySelector(".date-status");
  const prioritySelect = card.querySelector(".card-priority");
  const moveSelect = card.querySelector(".task-move");
  const deleteButton = card.querySelector(".delete-button");
  card.draggable = activeFilter === "all" && storageReadable;
  card.classList.toggle("is-done", task.done);
  card.querySelector(".task-title").textContent = task.title;
  checkbox.checked = task.done;
  checkbox.setAttribute("aria-label", "Complete " + task.title);
  const priority = task.priority ?? "none";
  prioritySelect.value = priority;
  prioritySelect.dataset.priority = priority;
  prioritySelect.setAttribute("aria-label", "Priority for " + task.title);
  moveSelect.setAttribute("aria-label", "Move " + task.title);
  moveSelect.querySelector('option[value="' + taskColumn(task) + '"]').disabled = true;
  deleteButton.setAttribute("aria-label", "Delete " + task.title);
  date.dateTime = task.dueDate;
  date.textContent = taskDateFormat.format(new Date(task.dueDate + "T00:00:00Z"));

  const status = task.done ? "" : dueStatus(task.dueDate, today, tomorrow);
  if (status) {
    badge.textContent = dueLabels[status];
    badge.dataset.status = status;
    badge.hidden = false;
  }

  checkbox.addEventListener("change", () => {
    if (!moveTask(task, checkbox.checked ? "done" : "pending")) checkbox.checked = task.done;
  });

  prioritySelect.addEventListener("change", () => {
    if (!updateTask(task, { priority: prioritySelect.value }, ".card-priority")) {
      prioritySelect.value = priority;
    }
  });

  moveSelect.addEventListener("change", () => {
    if (!moveTask(task, moveSelect.value, ".task-move")) moveSelect.value = "";
  });

  deleteButton.addEventListener("click", () => {
    const index = tasks.indexOf(task);
    if (!saveTasks(tasks.filter(item => item.id !== task.id))) return;
    lastDeletion = { task, index };
    undoNotice.hidden = false;
    renderTasks();
    undoButton.focus();
  });

  card.addEventListener("dragstart", event => {
    if (!card.draggable || event.target !== card) return;
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("text/plain", task.id);
    draggedTask = task;
    card.classList.add("is-dragging");
  });
  card.addEventListener("dragend", clearDrag);

  return card;
}

function renderTasks(focusTaskId, focusSelector = ".task-checkbox") {
  clearDrag();
  const now = new Date();
  const today = localDateKey(now);
  const nextDay = new Date(now);
  nextDay.setDate(nextDay.getDate() + 1);
  const tomorrow = localDateKey(nextDay);
  todayLabel.dateTime = today;
  todayLabel.textContent = headerDateFormat.format(now);

  const query = titleQuery();
  const selectedPriority = priorityFilter.value;
  const hasFilters = query !== "" || selectedPriority !== "all";
  const matchingTasks = hasFilters ? tasks.filter(task =>
    (!query || task.title.toLowerCase().includes(query)) &&
    (selectedPriority === "all" || (task.priority ?? "none") === selectedPriority)
  ) : tasks;
  const tasksByColumn = { pending: [], "in-progress": [], done: [] };
  for (const task of matchingTasks) tasksByColumn[taskColumn(task)].push(task);
  const count = tasks.filter(task => taskColumn(task) === "pending").length + " pending";
  if (pendingCount.textContent !== count) pendingCount.textContent = count;
  pendingCount.hidden = !storageReadable;
  board.dataset.view = activeFilter;
  dragHint.hidden = activeFilter !== "all" || matchingTasks.length === 0;

  const matchCount = activeFilter === "all" ? matchingTasks.length : tasksByColumn[activeFilter].length;
  const searchMessage = hasFilters && storageReadable ? matchCount + " matching " + (matchCount === 1 ? "task." : "tasks.") : "";
  if (searchStatus.textContent !== searchMessage) searchStatus.textContent = searchMessage;

  let activeButton;
  for (const button of filterButtons) {
    const selected = button.dataset.filter === activeFilter;
    button.setAttribute("aria-pressed", String(selected));
    if (selected) activeButton = button;
  }

  let focusedControl;
  for (const column of columns) {
    const status = column.dataset.column;
    column.hidden = activeFilter !== "all" && activeFilter !== status;
    const cards = column.hidden ? [] : tasksByColumn[status].map(task => {
      const card = createTaskCard(task, today, tomorrow);
      if (task.id === focusTaskId) focusedControl = card.querySelector(focusSelector);
      return card;
    });
    column.querySelector(".task-list").replaceChildren(...cards);
    const emptyState = column.querySelector(".empty-state");
    emptyState.textContent = hasFilters ? "No matching tasks." : emptyMessages[status];
    emptyState.hidden = cards.length > 0 || !storageReadable;
  }
  if (focusTaskId) {
    const fallback = focusSelector === ".card-priority" ? priorityFilter : activeButton;
    (focusedControl ?? fallback).focus();
  }
}

for (const column of columns) {
  const destination = column.dataset.column;
  column.addEventListener("dragover", event => {
    if (!draggedTask || taskColumn(draggedTask) === destination) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
    column.classList.add("is-drop-target");
  });
  column.addEventListener("dragleave", event => {
    if (!column.contains(event.relatedTarget)) column.classList.remove("is-drop-target");
  });
  column.addEventListener("drop", event => {
    if (!draggedTask || taskColumn(draggedTask) === destination) return;
    event.preventDefault();
    const task = draggedTask;
    clearDrag();
    moveTask(task, destination);
  });
}

for (const button of filterButtons) {
  button.addEventListener("click", () => {
    activeFilter = button.dataset.filter;
    renderTasks();
  });
}

taskSearch.addEventListener("input", () => renderTasks());
priorityFilter.addEventListener("change", () => renderTasks());

undoButton.addEventListener("click", () => {
  const { task, index } = lastDeletion;
  const nextTasks = tasks.slice();
  nextTasks.splice(index, 0, task);
  if (!saveTasks(nextTasks)) return;
  lastDeletion = undefined;
  undoNotice.hidden = true;
  renderTasks(task.id);
});

titleInput.addEventListener("input", () => titleInput.setCustomValidity(""));

form.addEventListener("submit", event => {
  event.preventDefault();
  const title = titleInput.value.trim();
  if (!title) {
    titleInput.setCustomValidity("Enter a task title.");
    titleInput.reportValidity();
    return;
  }

  const task = {
    id: crypto.randomUUID(),
    title,
    dueDate: dateInput.value,
    priority: priorityInput.value,
    done: false,
  };
  if (saveTasks([...tasks, task])) {
    form.reset();
    if (!title.toLowerCase().includes(titleQuery())) taskSearch.value = "";
    if (priorityFilter.value !== "all" && priorityFilter.value !== task.priority) {
      priorityFilter.value = "all";
    }
    if (activeFilter !== "all") activeFilter = "pending";
    renderTasks();
    titleInput.focus();
  }
});

renderTasks();
