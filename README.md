# Weather

Aplicación web de clima construida con Node.js, Express y la API de
[OpenWeather](https://openweathermap.org/api). Permite buscar una ciudad y
consultar sus condiciones meteorológicas actuales en una interfaz inspirada en
Apple Weather.

## Funcionalidades

- Búsqueda de ciudades sin recargar la página.
- Temperatura actual, sensación térmica y máximas/mínimas.
- Humedad, viento, visibilidad, presión y horas de amanecer/anochecer.
- Fondo visual adaptado al estado del tiempo y a si es de día o de noche.
- Conversión entre grados Celsius y Fahrenheit.
- Historial local de las últimas ciudades consultadas.
- Clave de OpenWeather protegida en el servidor mediante variables de entorno.

## Requisitos

- Node.js 18 o superior.
- Una cuenta de [OpenWeather](https://home.openweathermap.org/users/sign_up).
- Una API key de OpenWeather.

## Instalación

Clona el repositorio y entra en su directorio:

```bash
git clone <URL_DEL_REPOSITORIO>
cd api-weather
```

Instala las dependencias:

```bash
npm install
```

## Configuración

Crea un archivo `.env` en la raíz del proyecto:

```env
PORT=3000
KEY=tu_api_key_de_openweather
```

El archivo `.env` está excluido de Git. No publiques ni compartas tu API key.

## Ejecutar el proyecto

### Producción

```bash
npm start
```

### Desarrollo

`nodemon` reinicia el servidor automáticamente cuando se modifica un archivo:

```bash
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000) en el navegador.

Si utilizas otro puerto en `.env`, sustituye `3000` por ese valor.

## API interna

El frontend consulta el endpoint:

```http
GET /api/weather?city=Madrid
```

También puedes probarlo desde la terminal:

```bash
curl "http://localhost:3000/api/weather?city=Madrid"
```

La respuesta contiene los datos normalizados que utiliza la interfaz:

```json
{
  "city": "Madrid",
  "country": "ES",
  "temp": 13.2,
  "feelsLike": 12.4,
  "tempMin": 12.7,
  "tempMax": 13.2,
  "condition": "Clouds",
  "description": "broken clouds",
  "icon": "04d",
  "humidity": 75,
  "pressure": 1018,
  "visibility": 10000,
  "windSpeed": 3.2,
  "windDirection": 240,
  "sunrise": 1797650000,
  "sunset": 1797685000,
  "timezone": 3600,
  "updatedAt": 1797670000
}
```

Los valores de `windSpeed` están expresados en metros por segundo, tal como los
devuelve OpenWeather. La interfaz los convierte a km/h o mph según la unidad
seleccionada.

## Estructura del proyecto

```text
api-weather/
├── app.js          # Servidor Express y endpoint de OpenWeather
├── index.html      # Interfaz, estilos y lógica del frontend
├── package.json    # Scripts y dependencias
├── package-lock.json
└── .env            # Configuración local; no se versiona
```

## Solución de problemas

### `Falta configurar la variable KEY`

Comprueba que `.env` esté en la raíz del proyecto, que contenga `KEY` y reinicia
el servidor después de modificarlo.

### `No se pudo encontrar esa ciudad`

Escribe el nombre de una ciudad válido. Puedes añadir el país para obtener un
resultado más preciso, por ejemplo `Madrid, ES`.

### `EADDRINUSE: address already in use`

El puerto ya está ocupado. Detén el proceso que lo utiliza o cambia `PORT` en
`.env`:

```env
PORT=3001
```

### Advertencias de `npm audit`

Las advertencias de auditoría no impiden iniciar la aplicación. Puedes revisar
el detalle con:

```bash
npm audit
```

Revisa los cambios propuestos antes de ejecutar `npm audit fix`, especialmente
si el comando sugiere actualizaciones mayores.
