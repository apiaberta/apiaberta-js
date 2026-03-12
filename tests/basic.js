/**
 * Basic smoke tests for apiaberta-js SDK
 * Run: node tests/basic.js
 */

import { ApiAberta, ApiAbertaError, createClient } from '../src/index.js'

let passed = 0
let failed = 0

function test (name, fn) {
  return fn().then(() => {
    console.log(`  ✅ ${name}`)
    passed++
  }).catch(err => {
    console.log(`  ❌ ${name}: ${err.message}`)
    failed++
  })
}

console.log('\n🧪 apiaberta-js SDK tests\n')

// Unit tests (no network)
await test('ApiAberta class instantiates', async () => {
  const api = new ApiAberta()
  if (!api) throw new Error('No instance')
})

await test('createClient factory works', async () => {
  const api = createClient({ apiKey: 'test-key' })
  if (!(api instanceof ApiAberta)) throw new Error('Not ApiAberta instance')
})

await test('apiKey option stored correctly', async () => {
  const api = new ApiAberta({ apiKey: 'my-key' })
  if (api.apiKey !== 'my-key') throw new Error('apiKey not stored')
})

await test('baseUrl override works', async () => {
  const api = new ApiAberta({ baseUrl: 'http://localhost:4000/v1' })
  if (!api.baseUrl.includes('localhost')) throw new Error('baseUrl not overridden')
})

await test('baseUrl trailing slash stripped', async () => {
  const api = new ApiAberta({ baseUrl: 'http://localhost:4000/v1/' })
  if (api.baseUrl.endsWith('/')) throw new Error('Trailing slash not stripped')
})

await test('ApiAbertaError extends Error', async () => {
  const err = new ApiAbertaError('test', 404)
  if (!(err instanceof Error)) throw new Error('Not an Error')
  if (err.statusCode !== 404) throw new Error('statusCode wrong')
  if (err.name !== 'ApiAbertaError') throw new Error('name wrong')
})

await test('usage() throws without apiKey', async () => {
  const api = new ApiAberta()
  try {
    await api.usage()
    throw new Error('Should have thrown')
  } catch (err) {
    if (err.statusCode !== 401) throw err
  }
})

await test('weatherCity() throws without cityId', async () => {
  const api = new ApiAberta()
  try {
    await api.weatherCity(null)
    throw new Error('Should have thrown')
  } catch (err) {
    if (err.statusCode !== 400) throw err
  }
})

await test('bdpRates() method exists', async () => {
  const api = new ApiAberta()
  if (typeof api.bdpRates !== 'function') throw new Error('bdpRates not a function')
})

await test('bdpLendingRates() method exists', async () => {
  const api = new ApiAberta()
  if (typeof api.bdpLendingRates !== 'function') throw new Error('bdpLendingRates not a function')
})

await test('bdpMeta() method exists', async () => {
  const api = new ApiAberta()
  if (typeof api.bdpMeta !== 'function') throw new Error('bdpMeta not a function')
})

await test('geoDistricts() method exists', async () => {
  const api = new ApiAberta()
  if (typeof api.geoDistricts !== 'function') throw new Error('geoDistricts not a function')
})

await test('geoMunicipalities() method exists', async () => {
  const api = new ApiAberta()
  if (typeof api.geoMunicipalities !== 'function') throw new Error('geoMunicipalities not a function')
})

await test('geoMunicipality() method exists', async () => {
  const api = new ApiAberta()
  if (typeof api.geoMunicipality !== 'function') throw new Error('geoMunicipality not a function')
})

await test('geoParishes() method exists', async () => {
  const api = new ApiAberta()
  if (typeof api.geoParishes !== 'function') throw new Error('geoParishes not a function')
})

await test('geoPostal() method exists', async () => {
  const api = new ApiAberta()
  if (typeof api.geoPostal !== 'function') throw new Error('geoPostal not a function')
})

// Integration tests (require network / real API)
const RUN_INTEGRATION = process.env.APIABERTA_KEY || process.env.RUN_INTEGRATION

if (RUN_INTEGRATION) {
  console.log('\n  [integration tests]\n')

  const api = new ApiAberta({
    apiKey: process.env.APIABERTA_KEY,
    baseUrl: process.env.APIABERTA_BASE_URL || 'https://api.apiaberta.pt/v1'
  })

  await test('api.status() returns ok', async () => {
    const data = await api.status()
    if (!data.status) throw new Error('No status field')
  })

  await test('api.fuel() returns data array', async () => {
    const data = await api.fuel()
    if (!Array.isArray(data.data)) throw new Error('data not array')
  })

  await test('api.weather() returns cities array', async () => {
    const data = await api.weather({ days: 1 })
    if (!Array.isArray(data.data)) throw new Error('data not array')
  })

  await test('api.stats() returns data array', async () => {
    const data = await api.stats()
    if (!Array.isArray(data.data)) throw new Error('data not array')
  })

  await test('api.incidents() returns meta + data', async () => {
    const data = await api.incidents({ active: false, limit: 5 })
    if (!data.meta || !Array.isArray(data.data)) throw new Error('wrong shape')
  })

  await test('api.bdpRates() returns data array', async () => {
    const data = await api.bdpRates()
    if (!Array.isArray(data.data)) throw new Error('data not array')
  })

  await test('api.bdpLendingRates() returns data array', async () => {
    const data = await api.bdpLendingRates()
    if (!Array.isArray(data.data)) throw new Error('data not array')
  })

  await test('api.bdpMeta() returns endpoints array', async () => {
    const data = await api.bdpMeta()
    if (!Array.isArray(data.endpoints)) throw new Error('endpoints not array')
  })
}

// Summary
console.log(`\n${passed + failed} tests: ${passed} passed, ${failed} failed\n`)
if (failed > 0) process.exit(1)
