const form = document.querySelector("form");
const list = document.querySelector("[data-task-list]");

async function loadTasks() {
  try {
    const result = await window.Farmiq.api("/api/tasks");
    render(result.data || []);
  } catch (_) {
    render(JSON.parse(localStorage.getItem("farmiqTasks") || "[]"));
  }
}

function render(tasks) {
  if (!list) return;
  list.innerHTML = tasks.length ? tasks.map((task) => `
    <article class="card" data-id="${task._id || task.id || ""}">
      <h3>${escapeHtml(task.title)}</h3>
      <p>${escapeHtml(task.description || "")}</p>
      <p><strong>${escapeHtml(task.status || "pending")}</strong> · ${escapeHtml(task.priority || "medium")}</p>
      <button type="button" data-complete="${task._id || task.id || ""}" class="btn">Mark complete</button>
      <button type="button" data-delete="${task._id || task.id || ""}" class="btn secondary">Delete</button>
    </article>`).join("") : "<p>No tasks yet.</p>";
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" }[char]));
}

form?.addEventListener("submit", async (event) => {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(form).entries());
  if (!data.title?.trim()) return;
  try {
    await window.Farmiq.api("/api/tasks", { method: "POST", body: JSON.stringify(data) });
  } catch (_) {
    const tasks = JSON.parse(localStorage.getItem("farmiqTasks") || "[]");
    tasks.unshift({ ...data, id: crypto.randomUUID(), status: data.status || "pending" });
    localStorage.setItem("farmiqTasks", JSON.stringify(tasks));
  }
  form.reset();
  loadTasks();
});

list?.addEventListener("click", async (event) => {
  const completeId = event.target.dataset.complete;
  const deleteId = event.target.dataset.delete;
  if (completeId) {
    try { await window.Farmiq.api(`/api/tasks/${completeId}`, { method: "PATCH", body: JSON.stringify({ status: "completed" }) }); } catch (_) {}
  }
  if (deleteId) {
    try { await window.Farmiq.api(`/api/tasks/${deleteId}`, { method: "DELETE" }); } catch (_) {}
  }
  if (completeId || deleteId) loadTasks();
});

loadTasks();