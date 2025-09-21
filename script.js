// Get elements
const taskInput = document.getElementById("taskInput");
const addBtn = document.getElementById("addBtn");
const addBtnMobile = document.getElementById("addBtnMobile");
const taskList = document.getElementById("taskList");
const clearAllBtn = document.getElementById("clearAllBtn");
const emptyMessage = document.getElementById("emptyMessage");
const prioritySelect = document.getElementById("prioritySelect");
const taskImage = document.getElementById("taskImage");
const imageModal = document.getElementById("imageModal");
const modalImage = document.getElementById("modalImage");
const closeModal = document.getElementById("closeModal");

// New elements for search, filter, and stats
const searchInput = document.getElementById("searchInput");
const filterButtons = document.querySelectorAll(".filter-btn");
const darkModeToggle = document.getElementById("darkModeToggle");
const sunIcon = document.getElementById("sunIcon");
const moonIcon = document.getElementById("moonIcon");

// Stats elements
const totalTasksEl = document.getElementById("totalTasks");
const completedTasksEl = document.getElementById("completedTasks");
const pendingTasksEl = document.getElementById("pendingTasks");
const completionRateEl = document.getElementById("completionRate");

// State variables
let currentFilter = "all";
let searchQuery = "";
let isDarkMode = localStorage.getItem("darkMode") === "true";

// Load tasks on page load
document.addEventListener("DOMContentLoaded", () => {
  loadTasks();
  initializeDarkMode();
  updateStats();
});

// Add task events
addBtn.addEventListener("click", addTask);
addBtnMobile.addEventListener("click", addTask);
taskInput.addEventListener("keypress", (e) => {
  if (e.key === "Enter") addTask();
});

// Search functionality
searchInput.addEventListener("input", (e) => {
  searchQuery = e.target.value.toLowerCase();
  filterAndDisplayTasks();
});

// Filter functionality
filterButtons.forEach(button => {
  button.addEventListener("click", (e) => {
    // Remove active class from all buttons
    filterButtons.forEach(btn => {
      btn.classList.remove("active", "bg-blue-500", "text-white");
      btn.classList.add("bg-gray-200", "text-gray-700", "hover:bg-gray-300");
    });
    
    // Add active class to clicked button
    e.target.classList.add("active", "bg-blue-500", "text-white");
    e.target.classList.remove("bg-gray-200", "text-gray-700", "hover:bg-gray-300");
    
    // Set current filter
    currentFilter = e.target.id.replace("filter", "").toLowerCase();
    filterAndDisplayTasks();
  });
});

// Dark mode toggle
darkModeToggle.addEventListener("click", toggleDarkMode);

// Clear all tasks
clearAllBtn.addEventListener("click", () => {
  if (confirm("Are you sure you want to clear all tasks?")) {
    localStorage.removeItem("tasks");
    taskList.innerHTML = "";
    checkEmptyState();
    updateStats();
  }
});

function checkEmptyState() {
  const tasks = JSON.parse(localStorage.getItem("tasks")) || [];
  const filteredTasks = getFilteredTasks(tasks);
  emptyMessage.style.display = filteredTasks.length === 0 ? "block" : "none";
}

// Dark mode functions
function initializeDarkMode() {
  if (isDarkMode) {
    document.documentElement.classList.add("dark");
    sunIcon.classList.add("hidden");
    moonIcon.classList.remove("hidden");
  } else {
    document.documentElement.classList.remove("dark");
    sunIcon.classList.remove("hidden");
    moonIcon.classList.add("hidden");
  }
}

function toggleDarkMode() {
  isDarkMode = !isDarkMode;
  localStorage.setItem("darkMode", isDarkMode);
  initializeDarkMode();
}

// Search and filter functions
function getFilteredTasks(tasks) {
  return tasks.filter(task => {
    // Search filter
    const matchesSearch = task.text.toLowerCase().includes(searchQuery);
    
    // Status filter
    let matchesStatus = true;
    if (currentFilter === "completed") {
      matchesStatus = task.completed;
    } else if (currentFilter === "pending") {
      matchesStatus = !task.completed;
    }
    
    // Priority filter
    let matchesPriority = true;
    if (["high", "medium", "low"].includes(currentFilter)) {
      matchesPriority = task.priority === currentFilter;
    }
    
    return matchesSearch && matchesStatus && matchesPriority;
  });
}

function filterAndDisplayTasks() {
  const tasks = JSON.parse(localStorage.getItem("tasks")) || [];
  const filteredTasks = getFilteredTasks(tasks);
  
  // Clear current display
  taskList.innerHTML = "";
  
  // Display filtered tasks
  filteredTasks.forEach(displayTask);
  
  // Update empty state
  checkEmptyState();
  updateStats();
}

// Stats functions
function updateStats() {
  const tasks = JSON.parse(localStorage.getItem("tasks")) || [];
  const completed = tasks.filter(task => task.completed).length;
  const pending = tasks.length - completed;
  const completionRate = tasks.length > 0 ? Math.round((completed / tasks.length) * 100) : 0;
  
  totalTasksEl.textContent = tasks.length;
  completedTasksEl.textContent = completed;
  pendingTasksEl.textContent = pending;
  completionRateEl.textContent = `${completionRate}%`;
}

// Task constructor
function createTask(text, completed = false, priority = "medium", image = null) {
  return { id: Date.now(), text, completed, priority, image };
}

// Add task
function addTask() {
  const taskText = taskInput.value.trim();
  const priority = prioritySelect.value;
  const file = taskImage.files[0];

  if (!taskText) return alert("Please enter a task!");

  if (file) {
    const reader = new FileReader();
    reader.onload = function (e) {
      const task = createTask(taskText, false, priority, e.target.result);
      saveTask(task);
      filterAndDisplayTasks();
      resetInputs();
    };
    reader.readAsDataURL(file);
  } else {
    const task = createTask(taskText, false, priority, null);
    saveTask(task);
    filterAndDisplayTasks();
    resetInputs();
  }
}

function resetInputs() {
  taskInput.value = "";
  prioritySelect.value = "medium";
  taskImage.value = "";
  filterAndDisplayTasks();
}

// Save task to LocalStorage
function saveTask(task) {
  const tasks = JSON.parse(localStorage.getItem("tasks")) || [];
  tasks.push(task);
  localStorage.setItem("tasks", JSON.stringify(tasks));
}

// Display task in UI
function displayTask(task) {
  const li = document.createElement("li");
  li.setAttribute("data-id", task.id);
  li.className =
    "bg-white dark:bg-gray-700 p-4 rounded-lg shadow-md border border-gray-100 dark:border-gray-600 hover:shadow-lg transition-all duration-200 cursor-move";
  li.draggable = true;

  const priorityColors = {
    low: "bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200 border-green-200 dark:border-green-700",
    medium: "bg-yellow-100 dark:bg-yellow-900 text-yellow-800 dark:text-yellow-200 border-yellow-200 dark:border-yellow-700",
    high: "bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200 border-red-200 dark:border-red-700",
  };

  li.innerHTML = `
    <div class="flex flex-col space-y-3">
      <!-- Drag handle -->
      <div class="flex items-center justify-between">
        <div class="flex items-center gap-2 text-gray-400 dark:text-gray-500">
          <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
            <path d="M7 2a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM7 8a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM7 14a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM13 2a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM13 8a2 2 0 1 0 0 4 2 2 0 0 0 0-4zM13 14a2 2 0 1 0 0 4 2 2 0 0 0 0-4z"></path>
          </svg>
          <span class="text-xs">Drag to reorder</span>
        </div>
      </div>
      
      <!-- Main content row -->
      <div class="flex items-start gap-3">
        ${task.image ? `<img src="${task.image}" class="w-16 h-16 object-cover rounded-lg cursor-pointer flex-shrink-0 border border-gray-200 dark:border-gray-600">` : ""}
        <div class="flex-1 min-w-0">
          <div class="flex items-start gap-3 mb-2">
            <input type="checkbox" ${task.completed ? "checked" : ""} class="w-5 h-5 mt-0.5 flex-shrink-0">
            <span class="${task.completed ? "line-through text-gray-400 dark:text-gray-500" : "text-gray-800 dark:text-gray-200"} text-sm leading-relaxed break-words">${task.text}</span>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <span class="text-xs px-3 py-1 rounded-full border ${priorityColors[task.priority]} font-medium">
              ${task.priority.charAt(0).toUpperCase() + task.priority.slice(1)} Priority
            </span>
          </div>
        </div>
      </div>
      
      <!-- Action buttons row -->
      <div class="flex gap-2 pt-2 border-t border-gray-100 dark:border-gray-600">
        <button class="editBtn bg-yellow-500 hover:bg-yellow-600 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors flex-1 sm:flex-none">
          Edit
        </button>
        <button class="deleteBtn bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors flex-1 sm:flex-none">
          Delete
        </button>
      </div>
    </div>
  `;

  // Event listeners
  li.querySelector("input[type='checkbox']").addEventListener("change", () => toggleComplete(task.id, li));
  li.querySelector(".editBtn").addEventListener("click", () => editTask(task.id, li));
  li.querySelector(".deleteBtn").addEventListener("click", () => deleteTask(task.id, li));

  // Drag and drop event listeners
  li.addEventListener("dragstart", handleDragStart);
  li.addEventListener("dragover", handleDragOver);
  li.addEventListener("drop", handleDrop);
  li.addEventListener("dragend", handleDragEnd);

  // Image preview click
  if (task.image) {
    li.querySelector("img").addEventListener("click", () => {
      modalImage.src = task.image;
      imageModal.classList.remove("hidden");
    });
  }

  taskList.appendChild(li);
  checkEmptyState();
}

// Close modal
closeModal.addEventListener("click", () => {
  imageModal.classList.add("hidden");
});

// Close modal on click outside image
imageModal.addEventListener("click", (e) => {
  if (e.target === imageModal) imageModal.classList.add("hidden");
});

// Load tasks from LocalStorage
function loadTasks() {
  filterAndDisplayTasks();
}

// Toggle complete
function toggleComplete(id, li) {
  let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
  tasks = tasks.map((task) => {
    if (task.id === id) task.completed = !task.completed;
    return task;
  });
  localStorage.setItem("tasks", JSON.stringify(tasks));

  const span = li.querySelector("span");
  const isCompleted = tasks.find(task => task.id === id)?.completed;
  
  if (isCompleted) {
    span.classList.add("line-through", "text-gray-400", "dark:text-gray-500");
  } else {
    span.classList.remove("line-through", "text-gray-400", "dark:text-gray-500");
  }
  
  updateStats();
}

// Drag and drop functions
let draggedElement = null;

function handleDragStart(e) {
  draggedElement = this;
  this.style.opacity = "0.5";
  e.dataTransfer.effectAllowed = "move";
  e.dataTransfer.setData("text/html", this.outerHTML);
}

function handleDragOver(e) {
  e.preventDefault();
  e.dataTransfer.dropEffect = "move";
  return false;
}

function handleDrop(e) {
  e.preventDefault();
  
  if (draggedElement !== this) {
    const tasks = JSON.parse(localStorage.getItem("tasks")) || [];
    const draggedId = parseInt(draggedElement.getAttribute("data-id"));
    const targetId = parseInt(this.getAttribute("data-id"));
    
    const draggedIndex = tasks.findIndex(task => task.id === draggedId);
    const targetIndex = tasks.findIndex(task => task.id === targetId);
    
    if (draggedIndex !== -1 && targetIndex !== -1) {
      // Remove dragged task from its current position
      const draggedTask = tasks.splice(draggedIndex, 1)[0];
      
      // Insert it at the new position
      tasks.splice(targetIndex, 0, draggedTask);
      
      // Save to localStorage
      localStorage.setItem("tasks", JSON.stringify(tasks));
      
      // Refresh display
      filterAndDisplayTasks();
    }
  }
  
  return false;
}

function handleDragEnd(e) {
  this.style.opacity = "1";
  draggedElement = null;
}

// Edit task
function editTask(id, li) {
  const span = li.querySelector("span");
  const newText = prompt("Edit your task:", span.textContent);
  if (!newText) return;

  let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
  tasks = tasks.map((task) => {
    if (task.id === id) task.text = newText;
    return task;
  });
  localStorage.setItem("tasks", JSON.stringify(tasks));
  
  filterAndDisplayTasks();
}

// Delete task
function deleteTask(id, li) {
  let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
  tasks = tasks.filter((task) => task.id !== id);
  localStorage.setItem("tasks", JSON.stringify(tasks));
  
  filterAndDisplayTasks();
}
