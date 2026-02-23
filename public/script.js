const ws = new WebSocket("ws://localhost:3000");

const taskList = document.getElementById("taskList");
const counter = document.getElementById("counter");

let currentFilter = "all";
let allTasks = [];

// =======================
// Загрузка задач
// =======================
async function loadTasks() {
  const res = await fetch("/tasks");
  allTasks = await res.json();
  renderTasks();
}

// =======================
// Отрисовка задач
// =======================
function renderTasks() {
  taskList.innerHTML = "";

  let filteredTasks = allTasks;

  if (currentFilter === "active") {
    filteredTasks = allTasks.filter(t => !t.completed);
  }

  if (currentFilter === "completed") {
    filteredTasks = allTasks.filter(t => t.completed);
  }

  filteredTasks.forEach(task => {
    const li = document.createElement("li");
    li.className = "task-item";
    li.dataset.id = task._id;

    const text = document.createElement("span");
    text.textContent = task.text;

    if (task.completed) {
      text.classList.add("completed");
    }

    // Кнопка выполнить
    const completeBtn = document.createElement("button");
    completeBtn.textContent = "✔";
    completeBtn.className = "complete-btn";
    completeBtn.onclick = () => toggleTask(task._id, task.completed);

    // Кнопка удалить
    const deleteBtn = document.createElement("button");
    deleteBtn.textContent = "❌";
    deleteBtn.className = "delete-btn";
    deleteBtn.onclick = () => deleteTask(task._id);

    const buttonGroup = document.createElement("div");
    buttonGroup.className = "button-group";
    buttonGroup.appendChild(completeBtn);
    buttonGroup.appendChild(deleteBtn);

    li.appendChild(text);
    li.appendChild(buttonGroup);

    taskList.appendChild(li);
  });

  updateCounter();
}

// =======================
// Добавление
// =======================
async function addTask() {
  const input = document.getElementById("taskInput");
  const text = input.value.trim();

  if (!text) return;

  await fetch("/tasks", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text })
  });

  input.value = "";
}

// =======================
// Отметить выполнено
// =======================
async function toggleTask(id, completed) {
  await fetch(`/tasks/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ completed: !completed })
  });
}

// =======================
// Удаление с анимацией
// =======================
async function deleteTask(id) {
  const element = document.querySelector(`[data-id="${id}"]`);

  if (element) {
    element.style.opacity = "0";
    element.style.transform = "translateX(20px)";
  }

  setTimeout(async () => {
    await fetch(`/tasks/${id}`, {
      method: "DELETE"
    });
  }, 200);
}

// =======================
// Очистить выполненные
// =======================
async function clearCompleted() {
  const completedTasks = allTasks.filter(t => t.completed);

  for (let task of completedTasks) {
    await deleteTask(task._id);
  }
}

// =======================
// Фильтр
// =======================
function setFilter(filter) {
  currentFilter = filter;
  renderTasks();
}

// =======================
// Счётчик
// =======================
function updateCounter() {
  const activeCount = allTasks.filter(t => !t.completed).length;
  counter.textContent = `Залишилось завдань: ${activeCount}`;
}


// =======================
// WebSocket обновление
// =======================
ws.onmessage = () => loadTasks();

// =======================
// ТЕМА (Dark / Light)
// =======================
document.addEventListener("DOMContentLoaded", () => {
  const themeToggle = document.getElementById("themeToggle");

  const savedTheme = localStorage.getItem("theme");

  if (savedTheme === "dark") {
    document.body.classList.add("dark");
    themeToggle.textContent = "☀️";
  } else {
    themeToggle.textContent = "🌙";
  }

  themeToggle.addEventListener("click", () => {
    document.body.classList.toggle("dark");

    if (document.body.classList.contains("dark")) {
      localStorage.setItem("theme", "dark");
      themeToggle.textContent = "☀️";
    } else {
      localStorage.setItem("theme", "light");
      themeToggle.textContent = "🌙";
    }
  });
});

// Первый запуск
loadTasks();
