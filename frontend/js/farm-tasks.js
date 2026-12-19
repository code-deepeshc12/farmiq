const form = document.querySelector("[data-task-form]");
const list = document.querySelector("[data-task-list]");
const searchInput = document.querySelector("[data-task-search]");
const statusFilter = document.querySelector("[data-status-filter]");
const categoryFilter = document.querySelector("[data-category-filter]");
const formMessage = document.querySelector("[data-task-message]");
const listMessage = document.querySelector("[data-task-list-message]");
let tasks = [];
let usingLocalTasks = false;

const statusLabels = {
  pending: "To do",
  "in-progress": "In progress",
  completed: "Completed",
  cancelled: "Cancelled",
};

const categoryLabels = {
  planting: "Planting",
  watering: "Watering",
  fertilizing: "Fertilizing",
  "pest-control": "Pest control",
  harvest: "Harvest",
  maintenance: "Maintenance",
  other: "Other",
};

const statusStyles = {
  pending: "bg-[#f5f0df] text-[#846a2e]",
  "in-progress": "bg-[#e5f1ea] text-[#376d4b]",
  completed: "bg-[#e9f2e9] text-[#4a7950]",
  cancelled: "bg-[#f0efec] text-[#77786f]",
};

const priorityStyles = {
  low: { badge: "bg-[#eff3ea] text-[#607658]", dot: "bg-[#91a47f]" },
  medium: { badge: "bg-[#f8f2e4] text-[#866c36]", dot: "bg-[#c6a755]" },
  high: { badge: "bg-[#fbefeb] text-[#92533f]", dot: "bg-[#c1785b]" },
};

function getTaskStatus(task) {
  return Object.hasOwn(statusLabels, task.status) ? task.status : "pending";
}

function getTaskId(task) {
  return String(task._id || task.id || "");
}

function showMessage(element, message, state = "info") {
  if (!element) return;
  element.textContent = message;
  element.dataset.state = state;
  element.hidden = !message;
}

function readLocalTasks() {
  const savedTasks = localStorage.getItem("farmiqTasks");
  if (!savedTasks) return [];

  const parsedTasks = JSON.parse(savedTasks);
  if (!Array.isArray(parsedTasks)) {
    throw new Error("Saved tasks are not in a readable format.");
  }
  return parsedTasks;
}

function saveLocalTasks(nextTasks) {
  localStorage.setItem("farmiqTasks", JSON.stringify(nextTasks));
}

function createTextElement(tagName, className, text) {
  const element = document.createElement(tagName);
  element.className = className;
  element.textContent = text;
  return element;
}

function startOfToday() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return today;
}

function parseTaskDate(value) {
  if (!value) return null;
  const date = new Date(`${String(value).slice(0, 10)}T00:00:00`);
  return Number.isNaN(date.getTime()) ? null : date;
}

function formatDueDate(task) {
  const dueDate = parseTaskDate(task.dueDate);
  if (!dueDate) return { text: "No due date", overdue: false };

  const difference = Math.round((dueDate - startOfToday()) / 86400000);
  const label = difference === 0
    ? "Due today"
    : difference === 1
      ? "Due tomorrow"
      : difference === -1
        ? "Due yesterday"
        : dueDate.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });

  return {
    text: label,
    overdue: difference < 0 && !["completed", "cancelled"].includes(getTaskStatus(task)),
  };
}

function isOverdue(task) {
  const dueDate = parseTaskDate(task.dueDate);
  return Boolean(
    dueDate &&
    dueDate < startOfToday() &&
    !["completed", "cancelled"].includes(getTaskStatus(task))
  );
}

function renderEmptyState(title, message) {
  const emptyState = document.createElement("div");
  emptyState.className = "col-span-full grid justify-items-center rounded-2xl border border-dashed border-[#dce5d8] bg-white/70 px-5 py-[37px] text-center";
  emptyState.append(
    createTextElement("span", "grid size-[39px] place-items-center rounded-[13px] border border-[#e1eadc] bg-[#f0f5ec] text-[22px] leading-none text-[#50724d]", "＋"),
    createTextElement("h3", "mb-[5px] mt-3 text-[14px] font-extrabold text-[#334639]", title),
    createTextElement("p", "m-0 max-w-[390px] text-[10px] leading-[1.6] text-[#7f897f]", message)
  );
  list.append(emptyState);
}

function addActionButton(container, task, action, label, className, accessibleLabel) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = `inline-flex min-h-7 items-center justify-center gap-[5px] rounded-lg border border-[#e2e8df] bg-white px-2 text-[8px] font-extrabold text-[#526553] transition hover:border-[#cad9c5] hover:bg-[#f4f8f1] hover:text-[#315d3d] disabled:cursor-wait disabled:opacity-55 ${className}`;
  button.dataset.taskAction = action;
  button.dataset.taskId = getTaskId(task);
  button.setAttribute("aria-label", accessibleLabel);
  button.textContent = label;
  container.append(button);
}

function renderTaskCard(task) {
  const status = getTaskStatus(task);
  const category = categoryLabels[task.category] || "Other";
  const priority = ["low", "medium", "high"].includes(task.priority) ? task.priority : "medium";
  const title = String(task.title || "Untitled task");
  const card = document.createElement("article");
  card.className = `task-card group min-w-0 rounded-[15px] border border-[#e5eae2] bg-white p-[17px] shadow-[0_8px_22px_rgba(27,55,37,0.045)] transition hover:-translate-y-0.5 hover:border-[#d5e0d0] hover:shadow-[0_12px_25px_rgba(27,55,37,0.075)] ${status === "completed" ? "bg-[#fbfcfa]" : ""}`;

  const header = document.createElement("div");
  header.className = "flex items-center justify-between gap-2.5";
  header.append(
    createTextElement("span", "inline-flex items-center gap-1.5 text-[8px] font-extrabold uppercase tracking-[.09em] text-[#7a8878] before:size-1.5 before:rounded-full before:bg-[#8aa17d] before:content-['']", category),
    createTextElement("span", `inline-flex items-center rounded-full px-2 py-[5px] text-[8px] font-extrabold ${statusStyles[status]}`, statusLabels[status])
  );

  card.append(
    header,
    createTextElement("h3", `mb-[5px] mt-3 text-[15px] font-extrabold leading-[1.35] tracking-[-.025em] text-[#2b3d30] [overflow-wrap:anywhere] ${status === "completed" ? "text-[#788579] line-through decoration-[#a7b3a5]" : ""}`, title),
    createTextElement("p", "m-0 whitespace-pre-wrap text-[10px] leading-[1.6] text-[#7b867d] [overflow-wrap:anywhere]", String(task.description || ""))
  );

  const footer = document.createElement("div");
  footer.className = "mt-[14px] flex flex-wrap items-center justify-between gap-[9px] border-t border-[#edf0eb] pt-[11px]";
  const metadata = document.createElement("div");
  metadata.className = "flex flex-wrap gap-[7px]";
  const priorityBadge = document.createElement("span");
  priorityBadge.className = `inline-flex min-h-[23px] items-center gap-[5px] rounded-[7px] px-[7px] py-1 text-[8px] font-bold ${priorityStyles[priority].badge}`;
  priorityBadge.append(
    createTextElement("span", `size-[5px] rounded-full ${priorityStyles[priority].dot}`, ""),
    document.createTextNode(`${priority[0].toUpperCase()}${priority.slice(1)} priority`)
  );
  metadata.append(priorityBadge);

  const due = formatDueDate(task);
  const dueElement = createTextElement("span", `inline-flex min-h-[23px] items-center rounded-[7px] px-[7px] py-1 text-[8px] font-bold ${due.overdue ? "bg-[#fbefeb] text-[#92533f]" : "bg-[#f6f8f4] text-[#6e7c6f]"}`, due.text);
  metadata.append(dueElement);

  const actions = document.createElement("div");
  actions.className = "ml-auto flex flex-wrap items-center gap-1.5";
  if (status === "pending") {
    addActionButton(actions, task, "start", "Start", "", `Start ${title}`);
  }
  if (status === "completed" || status === "cancelled") {
    addActionButton(actions, task, "reopen", "Reopen", "", `Reopen ${title}`);
  } else {
    addActionButton(actions, task, "complete", "Complete", "border-[#dbe8d6] bg-[#eff5eb] text-[#426a43]", `Mark ${title} complete`);
  }

  const deleteButton = document.createElement("button");
  deleteButton.type = "button";
  deleteButton.className = "grid size-[29px] place-items-center rounded-lg border border-[#e2e8df] bg-white p-0 text-[#8b7770] transition hover:border-[#ead2c8] hover:bg-[#fff5f1] hover:text-[#984e3a] disabled:cursor-wait disabled:opacity-55";
  deleteButton.dataset.taskAction = "delete";
  deleteButton.dataset.taskId = getTaskId(task);
  deleteButton.setAttribute("aria-label", `Delete ${title}`);
  deleteButton.innerHTML = '<svg class="size-[13px]" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16m-10 4v6m4-6v6M5 7l1 14h12l1-14M9 7V4h6v3"></path></svg>';
  actions.append(deleteButton);

  footer.append(metadata, actions);
  card.append(footer);
  return card;
}

function render() {
  if (!list) return;
  list.replaceChildren();

  const query = searchInput?.value.trim().toLocaleLowerCase() || "";
  const selectedStatus = statusFilter?.value || "all";
  const selectedCategory = categoryFilter?.value || "all";
  const visibleTasks = tasks
    .filter((task) => {
      const searchableText = `${task.title || ""} ${task.description || ""} ${categoryLabels[task.category] || ""}`;
      const matchesQuery = searchableText.toLocaleLowerCase().includes(query);
      const matchesStatus = selectedStatus === "all" || getTaskStatus(task) === selectedStatus;
      const matchesCategory = selectedCategory === "all" || task.category === selectedCategory;
      return matchesQuery && matchesStatus && matchesCategory;
    })
    .sort((first, second) => {
      const firstDone = ["completed", "cancelled"].includes(getTaskStatus(first));
      const secondDone = ["completed", "cancelled"].includes(getTaskStatus(second));
      if (firstDone !== secondDone) return firstDone ? 1 : -1;
      const firstDate = parseTaskDate(first.dueDate)?.getTime() ?? Number.POSITIVE_INFINITY;
      const secondDate = parseTaskDate(second.dueDate)?.getTime() ?? Number.POSITIVE_INFINITY;
      if (firstDate !== secondDate) return firstDate - secondDate;
      return String(second.createdAt || "").localeCompare(String(first.createdAt || ""));
    });

  const openCount = tasks.filter((task) => ["pending", "in-progress"].includes(getTaskStatus(task))).length;
  const progressCount = tasks.filter((task) => getTaskStatus(task) === "in-progress").length;
  const completedCount = tasks.filter((task) => getTaskStatus(task) === "completed").length;
  const overdueCount = tasks.filter(isOverdue).length;

  document.querySelector("[data-open-count]").textContent = String(openCount);
  document.querySelector("[data-progress-count]").textContent = String(progressCount);
  document.querySelector("[data-completed-count]").textContent = String(completedCount);
  document.querySelector("[data-overdue-count]").textContent = String(overdueCount);
  document.querySelector("[data-task-count]").textContent = selectedStatus === "all" && selectedCategory === "all" && !query
    ? `${tasks.length} ${tasks.length === 1 ? "task" : "tasks"}`
    : `${visibleTasks.length} of ${tasks.length} tasks`;

  if (tasks.length === 0) {
    renderEmptyState("A fresh page in the field book", "Add your first farm task and give today’s work a clear next step.");
    return;
  }
  if (visibleTasks.length === 0) {
    renderEmptyState("Nothing in this view just yet", "Try another search or change the status and work type filters.");
    return;
  }

  visibleTasks.forEach((task) => list.append(renderTaskCard(task)));
}

async function loadTasks() {
  try {
    const result = await window.Farmiq.api("/api/tasks");
    if (!Array.isArray(result.data)) {
      throw new Error("The server returned an invalid task list.");
    }
    tasks = result.data;
    usingLocalTasks = false;
    showMessage(listMessage, "");
    render();
    return true;
  } catch (error) {
    try {
      tasks = readLocalTasks();
      usingLocalTasks = true;
      const message = tasks.length
        ? `Showing ${tasks.length} task${tasks.length === 1 ? "" : "s"} saved on this device. Account sync is unavailable.`
        : `Your tasks could not be loaded from your account. ${error.message}`;
      showMessage(listMessage, message, "warning");
      render();
    } catch (storageError) {
      tasks = [];
      usingLocalTasks = true;
      showMessage(listMessage, `Tasks could not be loaded. ${storageError.message}`, "error");
      render();
    }
    return false;
  }
}

function createLocalId() {
  if (globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID();
  return `local-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

searchInput?.addEventListener("input", render);
statusFilter?.addEventListener("change", render);
categoryFilter?.addEventListener("change", render);

form?.addEventListener("submit", async (event) => {
  event.preventDefault();
  const submitButton = form.querySelector('[type="submit"]');
  const data = Object.fromEntries(new FormData(form).entries());
  data.title = String(data.title || "").trim();
  data.description = String(data.description || "").trim();
  if (!data.title) {
    showMessage(formMessage, "Add a short task title before saving.", "error");
    return;
  }
  if (!data.dueDate) delete data.dueDate;

  submitButton.disabled = true;
  submitButton.setAttribute("aria-busy", "true");
  showMessage(formMessage, "");

  try {
    await window.Farmiq.api("/api/tasks", {
      method: "POST",
      body: JSON.stringify(data),
    });
    form.reset();
    const refreshed = await loadTasks();
    showMessage(
      formMessage,
      refreshed ? "Task added to your field list." : "Task saved, but the list could not be refreshed from your account.",
      refreshed ? "success" : "warning"
    );
  } catch (error) {
    try {
      const localTasks = usingLocalTasks ? tasks.slice() : readLocalTasks();
      localTasks.unshift({
        ...data,
        id: createLocalId(),
        status: "pending",
        createdAt: new Date().toISOString(),
      });
      saveLocalTasks(localTasks);
      tasks = localTasks;
      usingLocalTasks = true;
      form.reset();
      render();
      showMessage(formMessage, `Account sync is unavailable. This task is saved on this device only. ${error.message}`, "warning");
      showMessage(listMessage, "You’re viewing device-saved tasks. They are not synced to your account.", "warning");
    } catch (storageError) {
      showMessage(formMessage, `Task could not be saved. ${storageError.message}`, "error");
    }
  } finally {
    submitButton.disabled = false;
    submitButton.removeAttribute("aria-busy");
  }
});

list?.addEventListener("click", async (event) => {
  const button = event.target.closest("button[data-task-action]");
  if (!button || button.disabled) return;

  const taskId = button.dataset.taskId;
  const action = button.dataset.taskAction;
  const task = tasks.find((item) => getTaskId(item) === taskId);
  if (!task || !taskId) {
    showMessage(listMessage, "This task is no longer available. Refresh the list and try again.", "error");
    return;
  }

  button.disabled = true;
  showMessage(listMessage, "");

  try {
    if (usingLocalTasks) {
      if (action === "delete") {
        tasks = tasks.filter((item) => getTaskId(item) !== taskId);
      } else {
        const nextStatus = {
          start: "in-progress",
          complete: "completed",
          reopen: "pending",
        }[action];
        if (!nextStatus) return;
        tasks = tasks.map((item) => getTaskId(item) === taskId ? { ...item, status: nextStatus } : item);
      }
      saveLocalTasks(tasks);
      render();
      showMessage(listMessage, action === "delete" ? "Task removed from this device." : "Task updated on this device.", "success");
      return;
    }

    if (action === "delete") {
      await window.Farmiq.api(`/api/tasks/${encodeURIComponent(taskId)}`, { method: "DELETE" });
    } else {
      const nextStatus = {
        start: "in-progress",
        complete: "completed",
        reopen: "pending",
      }[action];
      if (!nextStatus) return;
      await window.Farmiq.api(`/api/tasks/${encodeURIComponent(taskId)}`, {
        method: "PATCH",
        body: JSON.stringify({ status: nextStatus }),
      });
    }

    const refreshed = await loadTasks();
    showMessage(
      listMessage,
      refreshed ? (action === "delete" ? "Task deleted." : "Task status updated.") : "Your change was saved, but the task list could not be refreshed.",
      refreshed ? "success" : "warning"
    );
  } catch (error) {
    showMessage(listMessage, `Could not ${action === "delete" ? "delete" : "update"} this task. ${error.message}`, "error");
  } finally {
    button.disabled = false;
  }
});

showMessage(listMessage, "Loading your field list…");
loadTasks();
