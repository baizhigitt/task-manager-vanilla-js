const form = document.getElementById("task-form");
const input = document.getElementById("task-input");
const prioritySelect = document.getElementById("priority-select");
const list = document.getElementById("task-list");
const statusFilter = document.getElementById("status-filter");
const priorityFilter = document.getElementById("priority-filter");
const countAll = document.getElementById("count-all");
const countActive = document.getElementById("count-active");
const countDone = document.getElementById("count-done");
const addBtn = form.querySelector("button");

let tasks = JSON.parse(localStorage.getItem("tasks")) || [];

function saveTasks() {
  localStorage.setItem("tasks", JSON.stringify(tasks));
}

function updateStats() {
  const all = tasks.length;
  const done = tasks.filter((t) => t.done).length;
  const active = all - done;

  countAll.textContent = `All:${all}`;
  countActive.textContent = `Active:${active}`;
  countDone.textContent = `Done:${done}`;
}

function updateAddButton() {
  addBtn.disabled = input.value.trim() === "";
}

function renderTasks() {
  updateStats();

  list.innerHTML = "";

  let filteredTasks = [...tasks];

  if (statusFilter.value !== "all") {
    filteredTasks = filteredTasks.filter((task) =>
      statusFilter.value === "done" ? task.done : !task.done
    );
  }

  if (priorityFilter.value !== "all") {
    filteredTasks = filteredTasks.filter(
      (task) => task.priority === priorityFilter.value
    );
  }

  if (filteredTasks.length === 0) {
    const isEmpty = tasks.length === 0;

    list.innerHTML = `
    <li class="empty">
    <span> ${isEmpty ? "📝" : "🫥"}</span>

  ${isEmpty ? "No tasks yet" : "No tasks found"}
    </li>
      `;
    return;
  }

  filteredTasks.forEach((task) => {
    const li = document.createElement("li");
    li.className = `task ${task.done ? "done" : ""}`;

    li.innerHTML = `
    <input type='checkbox' ${task.done ? "checked" : ""}/>
      <span>${task.title}</span>
      <small class="priority ${task.priority.toLowerCase()}" >${
      task.priority
    }</small>
      <button>Delete</button>
    `;

    const checkbox = li.querySelector("input");
    const deleteBtn = li.querySelector("button");

    checkbox.addEventListener("change", () => {
      task.done = checkbox.checked;
      saveTasks();
      renderTasks();
    });

    deleteBtn.addEventListener("click", () => {
      const ok = confirm("Delete this task ? ");
      if (!ok) return;

      li.classList.add("removing");

      setTimeout(() => {
        tasks = tasks.filter((t) => t.id !== task.id);
        saveTasks();
        renderTasks();
      }, 200);
    });

    list.appendChild(li);
  });
}

form.addEventListener("submit", (e) => {
  e.preventDefault();

  const title = input.value.trim();
  if (!title) return;

  const task = {
    id: Date.now(),
    title,
    priority: prioritySelect.value,
    done: false,
  };

  tasks.push(task);
  saveTasks();
  renderTasks();

  input.value = "";
  updateAddButton();
  input.focus();
});

input.addEventListener("input", updateAddButton);
statusFilter.addEventListener("change", renderTasks);
priorityFilter.addEventListener("change", renderTasks);

input.focus();
updateAddButton();
renderTasks();
