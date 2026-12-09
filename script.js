
const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const categoryInput = document.getElementById("categoryInput");
const priorityInput = document.getElementById("priorityInput");

const taskList = document.getElementById("taskList");
const searchInput = document.getElementById("searchInput");
const statusFilter = document.getElementById("statusFilter");
const categoryFilter = document.getElementById("categoryFilter");
const priorityFilter = document.getElementById("priorityFilter");

const totalTasks = document.getElementById("totalTasks");
const completedTasks = document.getElementById("completedTasks");
const pendingTasks = document.getElementById("pendingTasks");
const highPriorityTasks = document.getElementById("highPriorityTasks");

function loadTasks() {
    try {
        const savedTasks = JSON.parse(localStorage.getItem("tasks"));

        if (!Array.isArray(savedTasks)) {
            return [];
        }

        return savedTasks
            .filter(task => task && typeof task === "object")
            .map((task, index) => ({
                id: task.id || `old-task-${index}`,
                name: String(task.name || task.title || "Untitled Task"),
                category: ["Personal", "Education", "Work", "Other"].includes(task.category)
                    ? task.category
                    : "Other",
                priority: ["Low", "Medium", "High"].includes(task.priority)
                    ? task.priority
                    : "Medium",
                completed: Boolean(task.completed)
            }));

    } catch (error) {
        console.error("Could not read saved tasks:", error);
        return [];
    }
}

let tasks = loadTasks();

function saveTasks() {
    localStorage.setItem("tasks", JSON.stringify(tasks));
}

function updateStatistics() {
    totalTasks.textContent = tasks.length;

    completedTasks.textContent =
        tasks.filter(task => task.completed).length;

    pendingTasks.textContent =
        tasks.filter(task => !task.completed).length;

    highPriorityTasks.textContent =
        tasks.filter(task => task.priority === "High").length;
}

function displayTasks() {
    taskList.innerHTML = "";

    const searchValue = searchInput.value.toLowerCase().trim();
    const selectedStatus = statusFilter.value;
    const selectedCategory = categoryFilter.value;
    const selectedPriority = priorityFilter.value;

    const filteredTasks = tasks.filter(task => {
        const matchesSearch =
            String(task.name || "").toLowerCase().includes(searchValue);

        const matchesStatus =
            selectedStatus === "All" ||
            (selectedStatus === "Completed" && task.completed) ||
            (selectedStatus === "Pending" && !task.completed);

        const matchesCategory =
            selectedCategory === "All" ||
            task.category === selectedCategory;

        const matchesPriority =
            selectedPriority === "All" ||
            task.priority === selectedPriority;

        return matchesSearch &&
            matchesStatus &&
            matchesCategory &&
            matchesPriority;
    });

    if (filteredTasks.length === 0) {
        const emptyMessage = document.createElement("p");
        emptyMessage.className = "empty-message";
        emptyMessage.textContent = "No tasks found.";
        taskList.appendChild(emptyMessage);
        return;
    }

    filteredTasks.forEach(task => {
        const card = document.createElement("div");
        card.className = "task-card";

        if (task.completed) {
            card.classList.add("completed");
        }

        const details = document.createElement("div");
        details.className = "task-details";

        const name = document.createElement("p");
        name.className = "task-name";
        name.textContent = task.name;

        const meta = document.createElement("p");
        meta.className = "task-meta";
        meta.textContent =
            `Category: ${task.category} | Priority: ${task.priority}`;

        details.appendChild(name);
        details.appendChild(meta);

        const actions = document.createElement("div");
        actions.className = "task-actions";

        const completeButton = document.createElement("button");
        completeButton.className = "complete-btn";
        completeButton.textContent =
            task.completed ? "Undo" : "Complete";

        completeButton.addEventListener("click", () => {
            toggleTask(task.id);
        });

        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-btn";
        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", () => {
            deleteTask(task.id);
        });

        actions.appendChild(completeButton);
        actions.appendChild(deleteButton);

        card.appendChild(details);
        card.appendChild(actions);

        taskList.appendChild(card);
    });
}

taskForm.addEventListener("submit", event => {
    event.preventDefault();

    const taskName = taskInput.value.trim();

    if (!taskName) {
        return;
    }

    const newTask = {
        id: Date.now().toString() + Math.random().toString(16).slice(2),
        name: taskName,
        category: categoryInput.value,
        priority: priorityInput.value,
        completed: false
    };

    tasks.push(newTask);

    saveTasks();
    updateStatistics();
    displayTasks();

    taskForm.reset();
});

function toggleTask(id) {
    tasks = tasks.map(task => {
        if (task.id === id) {
            return {
                ...task,
                completed: !task.completed
            };
        }

        return task;
    });

    saveTasks();
    updateStatistics();
    displayTasks();
}

function deleteTask(id) {
    tasks = tasks.filter(task => task.id !== id);

    saveTasks();
    updateStatistics();
    displayTasks();
}

searchInput.addEventListener("input", displayTasks);
statusFilter.addEventListener("change", displayTasks);
categoryFilter.addEventListener("change", displayTasks);
priorityFilter.addEventListener("change", displayTasks);

updateStatistics();
displayTasks();


const weatherForm = document.getElementById("weatherForm");
const cityInput = document.getElementById("cityInput");
const weatherBtn = document.getElementById("weatherBtn");
const weatherMessage = document.getElementById("weatherMessage");
const weatherCard = document.getElementById("weatherCard");

function getWeatherDescription(code) {
    const weatherConditions = {
        0: "Clear sky",
        1: "Mainly clear",
        2: "Partly cloudy",
        3: "Overcast",
        45: "Fog",
        48: "Depositing rime fog",
        51: "Light drizzle",
        53: "Moderate drizzle",
        55: "Dense drizzle",
        61: "Slight rain",
        63: "Moderate rain",
        65: "Heavy rain",
        71: "Slight snowfall",
        73: "Moderate snowfall",
        75: "Heavy snowfall",
        80: "Slight rain showers",
        81: "Moderate rain showers",
        82: "Violent rain showers",
        95: "Thunderstorm",
        96: "Thunderstorm with hail",
        99: "Heavy thunderstorm with hail"
    };

    return weatherConditions[code] || "Unknown weather condition";
}

async function getCityCoordinates(city) {
    const url =
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("Unable to search for the city.");
    }

    const data = await response.json();

    if (!data.results || data.results.length === 0) {
        throw new Error("City not found. Please enter a valid city name.");
    }

    return data.results[0];
}

async function getWeather(latitude, longitude) {
    const url =
        `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m&timezone=auto`;

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("Unable to fetch weather information.");
    }

    const data = await response.json();

    if (!data.current) {
        throw new Error("Weather information is unavailable.");
    }

    return data.current;
}

function createWeatherDetail(label, value) {
    const detail = document.createElement("div");
    detail.className = "weather-detail";

    const title = document.createElement("p");
    title.textContent = label;

    const result = document.createElement("p");
    result.textContent = value;

    detail.appendChild(title);
    detail.appendChild(result);

    return detail;
}

function displayWeather(city, weather) {
    weatherCard.innerHTML = "";

    const heading = document.createElement("h3");
    heading.textContent = `${city.name}, ${city.country}`;

    const condition = document.createElement("p");
    condition.textContent = getWeatherDescription(weather.weather_code);

    const temperature = document.createElement("p");
    temperature.className = "weather-temperature";
    temperature.textContent = `${weather.temperature_2m} °C`;

    const feelsLike = document.createElement("p");
    feelsLike.textContent =
        `Feels like: ${weather.apparent_temperature} °C`;

    const details = document.createElement("div");
    details.className = "weather-details";

    details.appendChild(
        createWeatherDetail("Humidity", `${weather.relative_humidity_2m}%`)
    );

    details.appendChild(
        createWeatherDetail("Wind Speed", `${weather.wind_speed_10m} km/h`)
    );

    details.appendChild(
        createWeatherDetail("Precipitation", `${weather.precipitation} mm`)
    );

    weatherCard.appendChild(heading);
    weatherCard.appendChild(condition);
    weatherCard.appendChild(temperature);
    weatherCard.appendChild(feelsLike);
    weatherCard.appendChild(details);
}

async function fetchWeather(cityName) {
    weatherMessage.textContent = "Loading weather information...";
    weatherCard.innerHTML = "";
    weatherBtn.disabled = true;

    try {
        const city = await getCityCoordinates(cityName);

        const weather = await getWeather(
            city.latitude,
            city.longitude
        );

        displayWeather(city, weather);

        weatherMessage.textContent =
            `Weather information for ${city.name} loaded successfully.`;

    } catch (error) {
        weatherMessage.textContent = error.message;
        weatherCard.innerHTML = "";
        console.error("Weather API Error:", error);

    } finally {
        weatherBtn.disabled = false;
    }
}

weatherForm.addEventListener("submit", event => {
    event.preventDefault();

    const cityName = cityInput.value.trim();

    if (!cityName) {
        weatherMessage.textContent = "Please enter a city name.";
        return;
    }

    fetchWeather(cityName);
});
