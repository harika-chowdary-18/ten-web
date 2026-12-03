
// Get HTML elements
const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");

const categoryInput = document.getElementById("categoryInput");
const priorityInput = document.getElementById("priorityInput");

const searchInput = document.getElementById("searchInput");
const statusFilter = document.getElementById("statusFilter");
const categoryFilter = document.getElementById("categoryFilter");
const priorityFilter = document.getElementById("priorityFilter");

const taskList = document.getElementById("taskList");
const emptyMessage = document.getElementById("emptyMessage");

// Load existing tasks
let tasks = JSON.parse(localStorage.getItem("tasks")) || [];

// Keep older tasks compatible with the dashboard
tasks = tasks.map((task, index) => ({
    id: task.id || `${Date.now()}-${index}`,
    text: task.text,
    completed: Boolean(task.completed),
    category: task.category || "Personal",
    priority: task.priority || "Medium"
}));

// Save tasks
function saveTasks() {
    localStorage.setItem("tasks", JSON.stringify(tasks));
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
}

// Display filtered tasks
function displayTasks() {
    const searchText = searchInput.value.toLowerCase().trim();
    const selectedStatus = statusFilter.value;
    const selectedCategory = categoryFilter.value;
    const selectedPriority = priorityFilter.value;

    const filteredTasks = tasks.filter(task => {

        const matchesSearch =
            task.text.toLowerCase().includes(searchText);

        const matchesStatus =
            selectedStatus === "all" ||
            (selectedStatus === "completed" && task.completed) ||
            (selectedStatus === "pending" && !task.completed);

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

    taskList.innerHTML = "";

    filteredTasks.forEach(task => {
        const li = document.createElement("li");
        li.className = "task-item";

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

        const name = document.createElement("span");
        name.className = "task-name";
        name.textContent = task.text;

        const meta = document.createElement("p");
        meta.className = "task-meta";
        meta.textContent = task.category;

        info.appendChild(name);
        info.appendChild(meta);

        const priority = document.createElement("span");
        priority.className = `priority ${task.priority}`;
        priority.textContent = task.priority;

        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-button";
        deleteButton.textContent = "Delete";
        deleteButton.dataset.action = "delete";
        deleteButton.dataset.id = task.id;

        li.appendChild(checkbox);
        li.appendChild(info);
        li.appendChild(priority);
        li.appendChild(deleteButton);

        taskList.appendChild(li);
    });

    emptyMessage.style.display =
        filteredTasks.length === 0 ? "block" : "none";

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
        priority: priorityInput.value
    };

    tasks.push(newTask);

    saveTasks();
    taskForm.reset();

    displayTasks();
});

// Handle complete and delete actions
taskList.addEventListener("click", function(event) {
    const action = event.target.dataset.action;
    const id = event.target.dataset.id;

    if (!action || !id) {
        return;
    }

    if (action === "delete") {
        tasks = tasks.filter(task => task.id !== id);
    }

    if (action === "complete") {
        const selectedTask = tasks.find(task => task.id === id);

        if (selectedTask) {
            selectedTask.completed = event.target.checked;
        }
    }

    saveTasks();
    displayTasks();
});

// Real-time search
searchInput.addEventListener("input", displayTasks);

// Real-time filters
statusFilter.addEventListener("change", displayTasks);
categoryFilter.addEventListener("change", displayTasks);
priorityFilter.addEventListener("change", displayTasks);

// Initial dashboard display
saveTasks();
displayTasks();
