
const weatherForm = document.getElementById("weatherForm");
const cityInput = document.getElementById("cityInput");
const weatherCards = document.getElementById("weatherCards");
const message = document.getElementById("message");
const searchButton = document.getElementById("searchButton");

function getWeatherDetails(code) {
    const weatherTypes = {
        0: ["Clear Sky", "☀️"],
        1: ["Mainly Clear", "🌤️"],
        2: ["Partly Cloudy", "⛅"],
        3: ["Overcast", "☁️"],
        45: ["Foggy", "🌫️"],
        48: ["Rime Fog", "🌫️"],
        51: ["Light Drizzle", "🌦️"],
        53: ["Moderate Drizzle", "🌦️"],
        55: ["Heavy Drizzle", "🌧️"],
        61: ["Light Rain", "🌧️"],
        63: ["Moderate Rain", "🌧️"],
        65: ["Heavy Rain", "🌧️"],
        71: ["Light Snow", "🌨️"],
        73: ["Moderate Snow", "❄️"],
        75: ["Heavy Snow", "❄️"],
        80: ["Rain Showers", "🌦️"],
        81: ["Heavy Showers", "🌧️"],
        82: ["Violent Showers", "⛈️"],
        95: ["Thunderstorm", "⛈️"]
    };

    return weatherTypes[code] || ["Unknown Conditions", "🌡️"];
}

async function getCityCoordinates(city) {
    const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;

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
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,wind_speed_10m,weather_code&timezone=auto`;

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("Unable to fetch weather information.");
    }

    return await response.json();
}

function displayWeather(city, data) {
    const current = data.current;
    const [description, icon] = getWeatherDetails(current.weather_code);

    const card = document.createElement("div");
    card.className = "weather-card";

    const cityName = document.createElement("h3");
    cityName.textContent = `${city.name}, ${city.country || ""}`;

    const weatherIcon = document.createElement("div");
    weatherIcon.className = "weather-icon";
    weatherIcon.textContent = icon;

    const temperature = document.createElement("div");
    temperature.className = "temperature";
    temperature.textContent = `${current.temperature_2m}°C`;

    const details = document.createElement("div");

    const weatherDescription = document.createElement("p");
    weatherDescription.textContent = description;

    const feelsLike = document.createElement("p");
    feelsLike.textContent = `Feels Like: ${current.apparent_temperature}°C`;

    const humidity = document.createElement("p");
    humidity.textContent = `Humidity: ${current.relative_humidity_2m}%`;

    const wind = document.createElement("p");
    wind.textContent = `Wind Speed: ${current.wind_speed_10m} km/h`;

    details.append(weatherDescription, feelsLike, humidity, wind);
    card.append(cityName, weatherIcon, temperature, details);

    weatherCards.replaceChildren(card);
}

async function fetchWeather(cityName) {
    try {
        searchButton.disabled = true;
        searchButton.textContent = "Loading...";
        message.textContent = "Fetching weather data...";
        weatherCards.innerHTML = "";

        const city = await getCityCoordinates(cityName);
        const weatherData = await getWeather(city.latitude, city.longitude);

        displayWeather(city, weatherData);

        message.textContent = "Weather information loaded successfully.";

    } catch (error) {
        message.textContent = error.message;
        weatherCards.innerHTML = "";

    } finally {
        searchButton.disabled = false;
        searchButton.textContent = "Search";
    }
}

weatherForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const city = cityInput.value.trim();

    if (city) {
        fetchWeather(city);
    }
});
