const express = require("express");
const https = require("https");
const app = express();
require("dotenv").config();
const port = process.env.PORT || 3000;
const bodyParser = require("body-parser");
app.use(bodyParser.urlencoded({ extended: true }));

app.get("/", (req, res) => {
  res.sendFile(`${__dirname}/index.html`);
});

function weatherError(message, status = 502) {
  const error = new Error(message);
  error.status = status;
  return error;
}

function getWeather(query) {
  const apiKey = process.env.KEY;

  if (!query) {
    return Promise.reject(weatherError("Escribe el nombre de una ciudad.", 400));
  }

  if (!apiKey) {
    return Promise.reject(
      weatherError("Falta configurar la variable KEY en el archivo .env.", 500)
    );
  }

  const params = new URLSearchParams({
    q: query,
    units: "metric",
    APPID: apiKey,
  });
  const url = `https://api.openweathermap.org/data/2.5/weather?${params}`;

  return new Promise((resolve, reject) => {
    const request = https.get(url, (response) => {
      let body = "";

      response.setEncoding("utf8");
      response.on("data", (chunk) => {
        body += chunk;
      });

      response.on("end", () => {
        let weatherData;

        try {
          weatherData = JSON.parse(body);
        } catch (error) {
          return reject(weatherError("OpenWeather devolvió una respuesta inválida."));
        }

        if (response.statusCode !== 200) {
          const status = response.statusCode === 404 ? 404 : 502;
          return reject(
            weatherError(weatherData.message || "No se pudo obtener el clima.", status)
          );
        }

        const currentWeather = weatherData.weather?.[0];
        if (!weatherData.main || !currentWeather) {
          return reject(weatherError("La respuesta de OpenWeather está incompleta."));
        }

        resolve({
          city: weatherData.name,
          country: weatherData.sys?.country || "",
          temp: weatherData.main.temp,
          feelsLike: weatherData.main.feels_like,
          tempMin: weatherData.main.temp_min,
          tempMax: weatherData.main.temp_max,
          condition: currentWeather.main,
          description: currentWeather.description,
          icon: currentWeather.icon,
          weatherId: currentWeather.id,
          humidity: weatherData.main.humidity,
          pressure: weatherData.main.pressure,
          visibility: weatherData.visibility,
          windSpeed: weatherData.wind?.speed || 0,
          windDirection: weatherData.wind?.deg || 0,
          sunrise: weatherData.sys?.sunrise,
          sunset: weatherData.sys?.sunset,
          timezone: weatherData.timezone || 0,
          updatedAt: weatherData.dt,
        });
      });
    });

    request.setTimeout(10000, () => {
      request.destroy(new Error("La consulta tardó demasiado."));
    });

    request.on("error", (error) => {
      console.error("Error al consultar OpenWeather:", error.message);
      reject(weatherError("No se pudo conectar con OpenWeather."));
    });
  });
}

function sendWeatherError(res, error) {
  return res.status(error.status || 502).json({
    message: error.message || "No se pudo obtener el clima.",
  });
}

app.get("/api/weather", async (req, res) => {
  const query = String(req.query.city || "").trim();

  try {
    const weather = await getWeather(query);
    res.json(weather);
  } catch (error) {
    sendWeatherError(res, error);
  }
});

// Mantiene compatible el formulario POST original.
app.post("/", async (req, res) => {
  const query = String(req.body.cityName || "").trim();

  try {
    const weather = await getWeather(query);
    res.send(`
      <p>El clima actual es ${weather.description}</p>
      <h3>La temperatura en ${weather.city} es de ${Math.round(weather.temp)} °C.</h3>
      <img src="https://openweathermap.org/img/wn/${weather.icon}@2x.png" alt="${weather.description}" />
    `);
  } catch (error) {
    sendWeatherError(res, error);
  }
});

app.listen(port, () => console.log(`Server is running on port ${port}.`));
