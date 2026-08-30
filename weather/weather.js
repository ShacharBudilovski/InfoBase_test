console.log("InfoBase Weather loaded");


// ================================================================
// ELEMENTS

const cityInput =
    document.getElementById("city-input");

const searchButton =
    document.getElementById("search-button");

const suggestions =
    document.getElementById("suggestions");

const weatherSection =
    document.getElementById("weather-section");

const errorMessage =
    document.getElementById("error-message");


// ================================================================
// VARIABLES

let searchTimeout = null;


// ================================================================
// WEATHER CODES

function getWeatherInfo(code) {

    const weatherCodes = {

        0: {
            description: "Clear sky",
            icon: "☀️"
        },

        1: {
            description: "Mainly clear",
            icon: "🌤️"
        },

        2: {
            description: "Partly cloudy",
            icon: "⛅"
        },

        3: {
            description: "Overcast",
            icon: "☁️"
        },

        45: {
            description: "Fog",
            icon: "🌫️"
        },

        48: {
            description: "Depositing rime fog",
            icon: "🌫️"
        },

        51: {
            description: "Light drizzle",
            icon: "🌦️"
        },

        53: {
            description: "Moderate drizzle",
            icon: "🌦️"
        },

        55: {
            description: "Dense drizzle",
            icon: "🌧️"
        },

        61: {
            description: "Slight rain",
            icon: "🌦️"
        },

        63: {
            description: "Moderate rain",
            icon: "🌧️"
        },

        65: {
            description: "Heavy rain",
            icon: "🌧️"
        },

        71: {
            description: "Slight snow",
            icon: "🌨️"
        },

        73: {
            description: "Moderate snow",
            icon: "❄️"
        },

        75: {
            description: "Heavy snow",
            icon: "❄️"
        },

        80: {
            description: "Slight rain showers",
            icon: "🌦️"
        },

        81: {
            description: "Moderate rain showers",
            icon: "🌧️"
        },

        82: {
            description: "Violent rain showers",
            icon: "⛈️"
        },

        95: {
            description: "Thunderstorm",
            icon: "⛈️"
        },

        96: {
            description: "Thunderstorm with hail",
            icon: "⛈️"
        },

        99: {
            description: "Thunderstorm with heavy hail",
            icon: "⛈️"
        }

    };


    return (
        weatherCodes[code] ||
        {
            description: "Unknown",
            icon: "🌤️"
        }
    );

}


// ================================================================
// CITY AUTOCOMPLETE

cityInput.addEventListener("input", () => {

    const query =
        cityInput.value.trim();


    clearTimeout(searchTimeout);


    if (query.length < 2) {

        suggestions.innerHTML = "";

        suggestions.style.display = "none";

        return;
    }


    searchTimeout = setTimeout(() => {

        searchCities(query);

    }, 300);

});


// ================================================================
// CITY RELEVANCE SCORE

function getCityScore(city, query) {

    const search =
        query
            .trim()
            .toLowerCase();

    const name =
        (city.name || "")
            .toLowerCase();

    const asciiName =
        (city.name_ascii || "")
            .toLowerCase();

    const country =
        (city.country || "")
            .toLowerCase();

    const countryCode =
        (city.country_code || "")
            .toUpperCase();

    let score = 0;


    // ------------------------------------------------------------
    // EXACT CITY NAME

    if (name === search) {

        score += 1000;

    }


    // ------------------------------------------------------------
    // CITY NAME STARTS WITH SEARCH

    if (name.startsWith(search)) {

        score += 700;

    }


    // ------------------------------------------------------------
    // ASCII NAME STARTS WITH SEARCH

    if (
        asciiName &&
        asciiName.startsWith(search)
    ) {

        score += 600;

    }


    // ------------------------------------------------------------
    // CITY NAME CONTAINS SEARCH

    if (name.includes(search)) {

        score += 300;

    }


    // ------------------------------------------------------------
    // ASCII NAME CONTAINS SEARCH

    if (
        asciiName &&
        asciiName.includes(search)
    ) {

        score += 200;

    }


    // ------------------------------------------------------------
    // COUNTRY MATCH

    if (country === search) {

        score += 150;

    }


    // ------------------------------------------------------------
    // COUNTRY CODE MATCH

    if (countryCode === search.toUpperCase()) {

        score += 150;

    }


    // ------------------------------------------------------------
    // POPULATION

    // Larger cities are generally more useful
    // when several results have similar names.

    if (city.population) {

        const population =
            Number(city.population);

        if (population > 10000000) {

            score += 100;

        } else if (population > 1000000) {

            score += 80;

        } else if (population > 500000) {

            score += 60;

        } else if (population > 100000) {

            score += 40;

        } else if (population > 50000) {

            score += 20;

        }

    }


    // ------------------------------------------------------------
    // PREFERRED ISRAELI CITIES

    // Only a small bonus.
    // This prevents random Israeli places
    // from beating a clearly better match.

    if (countryCode === "IL") {

        score += 10;

    }


    return score;

}


// ================================================================
// SORT CITY RESULTS

function sortCityResults(results, query) {

    return results
        .map(city => ({

            city: city,

            score:
                getCityScore(
                    city,
                    query
                )

        }))

        .sort((a, b) => {

            return b.score - a.score;

        })

        .map(item => item.city);

}


// ================================================================
// SEARCH CITIES

async function searchCities(query) {

    try {

        const url =
            "https://geocoding-api.open-meteo.com/v1/search" +
            `?name=${encodeURIComponent(query)}` +
            "&count=20" +
            "&language=en" +
            "&format=json";


        const response =
            await fetch(url);


        if (!response.ok) {

            throw new Error(
                "City search failed"
            );

        }


        const data =
            await response.json();


        suggestions.innerHTML = "";


        if (
            !data.results ||
            data.results.length === 0
        ) {

            suggestions.style.display = "none";

            return;

        }


        // --------------------------------------------------------
        // SORT RESULTS BY RELEVANCE

        const sortedResults =
            sortCityResults(
                data.results,
                query
            );


        // --------------------------------------------------------
        // SHOW ONLY THE BEST RESULTS

        const bestResults =
            sortedResults.slice(0, 5);


        bestResults.forEach(city => {

            const option =
                document.createElement("div");


            option.classList.add(
                "suggestion"
            );


            const region =
                city.admin1
                    ? `, ${city.admin1}`
                    : "";


            const countryCode =
                city.country_code
                    ? ` (${city.country_code})`
                    : "";


            option.innerHTML = `

                <strong>
                    ${city.name}
                </strong>

                <span>
                    ${city.country}${countryCode}${region}
                </span>

            `;


            option.addEventListener(
                "click",
                () => {

                    cityInput.value =
                        city.name;


                    suggestions.innerHTML =
                        "";


                    suggestions.style.display =
                        "none";


                    getWeather(
                        city.latitude,
                        city.longitude,
                        city.name,
                        city.country
                    );

                }
            );


            suggestions.appendChild(
                option
            );

        });


        suggestions.style.display =
            "block";


    } catch (error) {

        console.error(
            "City search error:",
            error
        );


        suggestions.innerHTML =
            "";

        suggestions.style.display =
            "none";

    }

}


// ================================================================
// SEARCH BUTTON

searchButton.addEventListener(
    "click",
    async () => {

        const query =
            cityInput.value.trim();


        if (query.length < 2) {

            showError(
                "Please enter a city."
            );

            return;

        }


        const firstSuggestion =
            suggestions.querySelector(
                ".suggestion"
            );


        if (firstSuggestion) {

            firstSuggestion.click();

            return;

        }


        const results =
            await findCity(query);


        if (
            results &&
            results.length > 0
        ) {

            const city =
                results[0];


            getWeather(
                city.latitude,
                city.longitude,
                city.name,
                city.country
            );

        } else {

            showError(
                "City not found."
            );

        }

    }
);


// ================================================================
// ENTER KEY

cityInput.addEventListener(
    "keydown",
    event => {

        if (event.key === "Enter") {

            event.preventDefault();

            searchButton.click();

        }

    }
);


// ================================================================
// FIND CITY

async function findCity(query) {

    try {

        const url =
            "https://geocoding-api.open-meteo.com/v1/search" +
            `?name=${encodeURIComponent(query)}` +
            "&count=20" +
            "&language=en" +
            "&format=json";


        const response =
            await fetch(url);


        if (!response.ok) {

            throw new Error(
                "Geocoding request failed"
            );

        }


        const data =
            await response.json();


        const results =
            data.results || [];


        return sortCityResults(
            results,
            query
        );


    } catch (error) {

        console.error(
            "Find city error:",
            error
        );


        return [];

    }

}


// ================================================================
// GET WEATHER

async function getWeather(
    latitude,
    longitude,
    cityName,
    country
) {

    hideError();


    try {

        const url =
            "https://api.open-meteo.com/v1/forecast" +

            `?latitude=${latitude}` +

            `&longitude=${longitude}` +

            "&current=" +
            [
                "temperature_2m",
                "relative_humidity_2m",
                "apparent_temperature",
                "precipitation",
                "weather_code",
                "cloud_cover",
                "pressure_msl",
                "wind_speed_10m",
                "wind_direction_10m",
                "visibility"
            ].join(",") +

            "&hourly=" +
            [
                "temperature_2m",
                "precipitation_probability",
                "precipitation",
                "weather_code"
            ].join(",") +

            "&daily=" +
            [
                "temperature_2m_max",
                "temperature_2m_min",
                "apparent_temperature_max",
                "apparent_temperature_min",
                "precipitation_sum",
                "precipitation_probability_max",
                "weather_code",
                "sunrise",
                "sunset",
                "wind_speed_10m_max",
                "wind_gusts_10m_max",
                "uv_index_max"
            ].join(",") +

            "&timezone=auto" +

            "&forecast_days=7";


        const response =
            await fetch(url);


        if (!response.ok) {

            throw new Error(
                "Weather request failed"
            );

        }


        const data =
            await response.json();


        displayWeather(
            data,
            cityName,
            country
        );


    } catch (error) {

        console.error(
            "Weather error:",
            error
        );


        showError(
            "Unable to load weather data. Please try again."
        );

    }

}


// ================================================================
// DISPLAY WEATHER

function displayWeather(
    data,
    cityName,
    country
) {

    const current =
        data.current;


    const daily =
        data.daily;


    const weatherInfo =
        getWeatherInfo(
            current.weather_code
        );


    // ------------------------------------------------------------
    // LOCATION

    document.getElementById(
        "city-name"
    ).textContent =
        cityName;


    document.getElementById(
        "country-name"
    ).textContent =
        country;


    // ------------------------------------------------------------
    // CURRENT

    document.getElementById(
        "weather-icon"
    ).textContent =
        weatherInfo.icon;


    document.getElementById(
        "current-temperature"
    ).textContent =
        `${Math.round(
            current.temperature_2m
        )}°C`;


    document.getElementById(
        "weather-description"
    ).textContent =
        weatherInfo.description;


    document.getElementById(
        "feels-like"
    ).textContent =
        `${Math.round(
            current.apparent_temperature
        )}°C`;


    document.getElementById(
        "humidity"
    ).textContent =
        `${current.relative_humidity_2m}%`;


    document.getElementById(
        "wind"
    ).textContent =
        `${Math.round(
            current.wind_speed_10m
        )} km/h`;


    document.getElementById(
        "wind-direction"
    ).textContent =
        `${current.wind_direction_10m}°`;


    document.getElementById(
        "cloud-cover"
    ).textContent =
        `${current.cloud_cover}%`;


    document.getElementById(
        "precipitation"
    ).textContent =
        `${current.precipitation} mm`;


    document.getElementById(
        "visibility"
    ).textContent =
        `${(
            current.visibility / 1000
        ).toFixed(1)} km`;


    document.getElementById(
        "pressure"
    ).textContent =
        `${Math.round(
            current.pressure_msl
        )} hPa`;


    // ------------------------------------------------------------
    // SUN

    document.getElementById(
        "sunrise"
    ).textContent =
        formatTime(
            daily.sunrise[0]
        );


    document.getElementById(
        "sunset"
    ).textContent =
        formatTime(
            daily.sunset[0]
        );


    document.getElementById(
        "uv-index"
    ).textContent =
        daily.uv_index_max[0].toFixed(1);


    // ------------------------------------------------------------
    // FORECAST

    displayForecast(
        daily
    );


    // ------------------------------------------------------------
    // SHOW

    weatherSection.classList.remove(
        "hidden"
    );


    weatherSection.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });

}


// ================================================================
// DISPLAY FORECAST

function displayForecast(
    daily
) {

    const forecast =
        document.getElementById(
            "forecast"
        );


    forecast.innerHTML = "";


    for (
        let i = 0;
        i < daily.time.length;
        i++
    ) {

        const weatherInfo =
            getWeatherInfo(
                daily.weather_code[i]
            );


        const card =
            document.createElement("div");


        card.classList.add(
            "forecast-card"
        );


        const date =
            new Date(
                daily.time[i] + "T12:00:00"
            );


        const dayName =
            date.toLocaleDateString(
                "en-US",
                {
                    weekday: "short"
                }
            );


        const maxTemp =
            Math.round(
                daily.temperature_2m_max[i]
            );


        const minTemp =
            Math.round(
                daily.temperature_2m_min[i]
            );


        const rain =
            daily.precipitation_probability_max[i];


        card.innerHTML = `

            <div class="forecast-day">
                ${dayName}
            </div>

            <div class="forecast-icon">
                ${weatherInfo.icon}
            </div>

            <div class="forecast-temp">
                ${maxTemp}° / ${minTemp}°
            </div>

            <div class="forecast-rain">
                🌧️ ${rain}%
            </div>

        `;


        forecast.appendChild(
            card
        );

    }

}


// ================================================================
// FORMAT TIME

function formatTime(
    dateTime
) {

    if (!dateTime) {

        return "--";

    }


    return dateTime
        .split("T")[1]
        .substring(0, 5);

}


// ================================================================
// ERROR

function showError(
    message
) {

    errorMessage.textContent =
        message;


    errorMessage.classList.remove(
        "hidden"
    );

}


function hideError() {

    errorMessage.classList.add(
        "hidden"
    );

}


// ================================================================
// CLOSE SUGGESTIONS

document.addEventListener(
    "click",
    event => {

        if (
            !event.target.closest(
                ".search-container"
            )
        ) {

            suggestions.innerHTML =
                "";

            suggestions.style.display =
                "none";

        }

    }
);