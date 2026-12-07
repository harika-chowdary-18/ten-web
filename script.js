// Get HTML elements
const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const categoryInput = document.getElementById("categoryInput");
const priorityInput = document.getElementById("priorityInput");
const dueDateInput = document.getElementById("dueDateInput");

const searchInput = document.getElementById("searchInput");
const statusFilter = document.getElementById("statusFilter");
const categoryFilter = document.getElementById("categoryFilter");
const priorityFilter = document.getElementById("priorityFilter");
const sortBy = document.getElementById("sortBy");

const taskList = document.getElementById("taskList");
const emptyMessage = document.getElementById("emptyMessage");
const clearCompletedBtn = document.getElementById("clearCompletedBtn");
const fetchSampleBtn = document.getElementById("fetchSampleBtn");
const skeletonLoader = document.getElementById("skeletonLoader");
const toastContainer = document.getElementById("toastContainer");

let editingTaskId = null;

// Load existing tasks
let tasks = JSON.parse(localStorage.getItem("tasks")) || [];

// Keep older tasks compatible with the dashboard
tasks = tasks.map((task, index) => ({
    id: task.id || `${Date.now()}-${index}`,
    text: task.text,
    completed: Boolean(task.completed),
    category: task.category || "Personal",
    priority: task.priority || "Medium",
    dueDate: task.dueDate || "",
    createdAt: task.createdAt || Date.now() - index
}));

// Modular Toast Notification Helper
function showToast(message, type = "info") {
    const toast = document.createElement("div");
    toast.className = `toast ${type}`;

    const textSpan = document.createElement("span");
    textSpan.textContent = message;

    const closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.className = "toast-close";
    closeBtn.setAttribute("aria-label", "Dismiss notification");
    closeBtn.textContent = "×";

    const progress = document.createElement("div");
    progress.className = "toast-progress";

    toast.appendChild(textSpan);
    toast.appendChild(closeBtn);
    toast.appendChild(progress);
    toastContainer.appendChild(toast);

    const dismiss = () => {
        if (toast.classList.contains("toast-exit")) return;
        toast.classList.add("toast-exit");
        toast.addEventListener("animationend", () => toast.remove(), { once: true });
    };

    const timerId = setTimeout(dismiss, 3000);
    closeBtn.addEventListener("click", () => {
        clearTimeout(timerId);
        dismiss();
    });
}

// Save tasks
function saveTasks() {
    localStorage.setItem("tasks", JSON.stringify(tasks));
}

// Check if pending task has passed its due date
function isOverdue(task) {
    if (!task.dueDate || task.completed) {
        return false;
    }
    const today = new Date().toISOString().split("T")[0];
    return task.dueDate < today;
}

// Update dashboard statistics
function updateStatistics() {
    document.getElementById("totalTasks").textContent = tasks.length;

    document.getElementById("completedTasks").textContent =
        tasks.filter(task => task.completed).length;

    document.getElementById("pendingTasks").textContent =
        tasks.filter(task => !task.completed).length;

    document.getElementById("highPriorityTasks").textContent =
        tasks.filter(task => task.priority === "High").length;

    clearCompletedBtn.style.display =
        tasks.some(task => task.completed) ? "inline-flex" : "none";
}

// Sort filtered tasks
function getSortedTasks(items) {
    const priorityOrder = { High: 3, Medium: 2, Low: 1 };
    const mode = sortBy.value;

    return [...items].sort((a, b) => {
        if (mode === "priority") {
            return priorityOrder[b.priority] - priorityOrder[a.priority];
        }
        if (mode === "dueDate") {
            if (!a.dueDate && !b.dueDate) return 0;
            if (!a.dueDate) return 1;
            if (!b.dueDate) return -1;
            return a.dueDate.localeCompare(b.dueDate);
        }
        return b.createdAt - a.createdAt;
    });
}

// Display filtered and sorted tasks
function displayTasks() {
    const searchText = searchInput.value.toLowerCase().trim();
    const selectedStatus = statusFilter.value;
    const selectedCategory = categoryFilter.value;
    const selectedPriority = priorityFilter.value;

    const filteredTasks = tasks.filter(task => {
        const matchesSearch = task.text.toLowerCase().includes(searchText);

        const matchesStatus =
            selectedStatus === "all" ||
            (selectedStatus === "completed" && task.completed) ||
            (selectedStatus === "pending" && !task.completed) ||
            (selectedStatus === "overdue" && isOverdue(task));

        const matchesCategory =
            selectedCategory === "all" ||
            task.category === selectedCategory;

        const matchesPriority =
            selectedPriority === "all" ||
            task.priority === selectedPriority;

        return matchesSearch &&
               matchesStatus &&
               matchesCategory &&
               matchesPriority;
    });

    const sortedTasks = getSortedTasks(filteredTasks);
    taskList.innerHTML = "";

    sortedTasks.forEach((task, index) => {
        const li = document.createElement("li");
        li.className = "task-item";
        li.style.animationDelay = `${Math.min(index * 30, 240)}ms`;

        if (task.completed) {
            li.classList.add("completed");
        }

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = task.completed;
        checkbox.dataset.action = "complete";
        checkbox.dataset.id = task.id;
        checkbox.setAttribute("aria-label", "Mark task as completed");

        const info = document.createElement("div");
        info.className = "task-info";

        if (editingTaskId === task.id) {
            const editInput = document.createElement("input");
            editInput.type = "text";
            editInput.className = "edit-input";
            editInput.value = task.text;
            editInput.id = `edit-input-${task.id}`;
            info.appendChild(editInput);
        } else {
            const name = document.createElement("span");
            name.className = "task-name";
            name.textContent = task.text;

            const meta = document.createElement("p");
            meta.className = "task-meta";
            meta.textContent = task.category;

            if (task.dueDate) {
                const dueSpan = document.createElement("span");
                dueSpan.textContent = isOverdue(task)
                    ? ` • Overdue (${task.dueDate})`
                    : ` • Due: ${task.dueDate}`;
                if (isOverdue(task)) {
                    dueSpan.className = "overdue-text";
                }
                meta.appendChild(dueSpan);
            }

            info.appendChild(name);
            info.appendChild(meta);
        }

        const priority = document.createElement("span");
        priority.className = `priority ${task.priority}`;
        priority.textContent = task.priority;

        const actions = document.createElement("div");
        actions.className = "task-actions";

        const editButton = document.createElement("button");
        editButton.type = "button";
        editButton.className = "edit-button";
        editButton.textContent = editingTaskId === task.id ? "Save" : "Edit";
        editButton.dataset.action = editingTaskId === task.id ? "save" : "edit";
        editButton.dataset.id = task.id;

        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.className = "delete-button";
        deleteButton.textContent = "Delete";
        deleteButton.dataset.action = "delete";
        deleteButton.dataset.id = task.id;

        actions.appendChild(editButton);
        actions.appendChild(deleteButton);

        li.appendChild(checkbox);
        li.appendChild(info);
        li.appendChild(priority);
        li.appendChild(actions);

        taskList.appendChild(li);
    });

    emptyMessage.style.display =
        sortedTasks.length === 0 ? "block" : "none";

    updateStatistics();
}

// Add a new task
taskForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const text = taskInput.value.trim();
    if (!text) {
        return;
    }

    const newTask = {
        id: `${Date.now()}-${Math.random()}`,
        text: text,
        completed: false,
        category: categoryInput.value,
        priority: priorityInput.value,
        dueDate: dueDateInput.value,
        createdAt: Date.now()
    };

    tasks.push(newTask);

    saveTasks();
    taskForm.reset();
    displayTasks();
    showToast("Task added to dashboard.", "success");
});

// Handle complete, edit, save, and delete actions
taskList.addEventListener("click", function(event) {
    const action = event.target.dataset.action;
    const id = event.target.dataset.id;

    if (!action || !id) {
        return;
    }

    if (action === "delete") {
        const row = event.target.closest(".task-item");
        const removeTask = () => {
            tasks = tasks.filter(task => task.id !== id);
            if (editingTaskId === id) editingTaskId = null;
            saveTasks();
            displayTasks();
            showToast("Task deleted.", "danger");
        };

        if (row) {
            row.classList.add("removing");
            setTimeout(removeTask, 210);
        } else {
            removeTask();
        }
        return;
    }

    if (action === "complete") {
        const selectedTask = tasks.find(task => task.id === id);
        if (selectedTask) {
            selectedTask.completed = event.target.checked;
            showToast(
                selectedTask.completed ? "Task marked completed!" : "Task reopened.",
                selectedTask.completed ? "success" : "info"
            );
        }
    }

    if (action === "edit") {
        editingTaskId = id;
    }

    if (action === "save") {
        const editInput = document.getElementById(`edit-input-${id}`);
        const selectedTask = tasks.find(task => task.id === id);
        if (selectedTask && editInput && editInput.value.trim()) {
            selectedTask.text = editInput.value.trim();
            showToast("Task updated.", "success");
        }
        editingTaskId = null;
    }

    saveTasks();
    displayTasks();
});

// Clear all completed tasks
clearCompletedBtn.addEventListener("click", function() {
    const removedCount = tasks.filter(task => task.completed).length;
    tasks = tasks.filter(task => !task.completed);
    saveTasks();
    displayTasks();
    showToast(`Cleared ${removedCount} completed task(s).`, "warning");
});

// Async fetch sample tasks with skeleton & button spinner loading states
fetchSampleBtn.addEventListener("click", async function() {
    fetchSampleBtn.disabled = true;
    fetchSampleBtn.classList.add("is-loading");
    skeletonLoader.hidden = false;
    emptyMessage.style.display = "none";

    try {
        const response = await fetch("https://dummyjson.com/todos?limit=3");
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }

        const data = await response.json();
        const imported = data.todos.map((item, idx) => ({
            id: `${Date.now()}-api-${idx}-${Math.random()}`,
            text: item.todo,
            completed: Boolean(item.completed),
            category: "Work",
            priority: "Medium",
            dueDate: "",
            createdAt: Date.now() + idx
        }));

        tasks = [...imported, ...tasks];
        saveTasks();
        displayTasks();
        showToast(`Imported ${imported.length} tasks from API.`, "success");
    } catch (error) {
        console.error("Failed to fetch tasks:", error);
        displayTasks();
        showToast("Could not fetch API tasks right now.", "danger");
    } finally {
        skeletonLoader.hidden = true;
        fetchSampleBtn.classList.remove("is-loading");
        fetchSampleBtn.disabled = false;
    }
});

// Real-time search, filters, and sort
searchInput.addEventListener("input", displayTasks);
statusFilter.addEventListener("change", displayTasks);
categoryFilter.addEventListener("change", displayTasks);
priorityFilter.addEventListener("change", displayTasks);
sortBy.addEventListener("change", displayTasks);

// Initial dashboard display
saveTasks();
displayTasks();