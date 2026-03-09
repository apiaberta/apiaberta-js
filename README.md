# apiaberta-js

Official JavaScript/TypeScript SDK for [API Aberta](https://apiaberta.pt) — the unified REST API for Portuguese public data.

[![npm version](https://img.shields.io/npm/v/apiaberta-js)](https://www.npmjs.com/package/apiaberta-js)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

## Features

- 🚀 Works in Node.js 18+ and modern browsers
- 📦 ESM + CommonJS compatible
- 🔷 Full TypeScript types included
- ⚡ Built-in error handling and request timeout
- 🔑 API key via option or `APIABERTA_KEY` env var

## Install

```bash
npm install apiaberta-js
```

Or use without installing:

```bash
npx apiaberta status
```

## Quick Start

```js
import ApiAberta from 'apiaberta-js'

const api = new ApiAberta({ apiKey: 'your-key-here' })

// Fuel prices in Lisboa
const prices = await api.fuel({ district: 'Lisboa' })
console.log(prices.data)

// Weather forecast for all cities
const weather = await api.weather({ days: 3 })
console.log(weather.data[0])

// Active civil protection incidents
const incidents = await api.activeIncidents()
console.log(`${incidents.count} active incidents`)
```

## API Reference

### `new ApiAberta(options?)`

| Option    | Type     | Default                          | Description                        |
|-----------|----------|----------------------------------|------------------------------------|
| `apiKey`  | `string` | `process.env.APIABERTA_KEY`      | API key from apiaberta.pt          |
| `baseUrl` | `string` | `https://api.apiaberta.pt/v1`    | Override the API base URL          |
| `timeout` | `number` | `10000`                          | Request timeout in milliseconds    |

### Methods

#### Combustíveis

```js
// All prices (optionally filtered by district or fuel type)
api.fuel({ district: 'Porto', fuel: 'diesel' })

// Gas stations
api.fuelStations({ district: 'Lisboa', limit: 50 })
```

#### Meteorologia (IPMA)

```js
// Forecast for all cities
api.weather({ days: 5 })

// Forecast for a specific city (Lisboa = 1110600)
api.weatherCity(1110600)

// Active meteorological warnings
api.weatherWarnings({ level: 'orange' })
```

#### Proteção Civil (ANPC)

```js
// Incidents (active by default)
api.incidents({ district: 'Faro', limit: 10 })

// Active incidents shortcut
api.activeIncidents()

// Historical incidents
api.incidents({ active: false, from: '2025-08-01', to: '2025-08-31' })
```

#### Estatísticas (INE/Eurostat)

```js
// All indicators
api.stats()

// Specific indicator
api.stats({ indicator: 'population' })
api.stats({ indicator: 'gdp' })
api.stats({ indicator: 'unemployment' })
```

#### Veículos Elétricos

```js
api.ev()
```

#### Contratos Públicos (BASE)

```js
// Search contracts
api.contracts({ query: 'consultoria', from: '2024-01-01', limit: 20 })
```

#### Plataforma

```js
// Platform status
api.status()

// Your API usage (requires apiKey)
api.usage()
```

### Error Handling

All methods throw `ApiAbertaError` on failure:

```js
import { ApiAberta, ApiAbertaError } from 'apiaberta-js'

try {
  const data = await api.fuel()
} catch (err) {
  if (err instanceof ApiAbertaError) {
    console.error(`API error ${err.statusCode}: ${err.message}`)
  }
}
```

## CommonJS

```js
const { ApiAberta } = require('apiaberta-js')
```

> Requires running `npm run build` first to generate the CJS bundle, or use Node.js with ESM (`type: "module"` in your package.json).

## Environment Variables

| Variable          | Description                                |
|-------------------|--------------------------------------------|
| `APIABERTA_KEY`   | Your API key (alternative to passing it in options) |

## Get an API Key

Register for free at [apiaberta.pt](https://apiaberta.pt) to get your API key.

## License

MIT — see [LICENSE](LICENSE)
