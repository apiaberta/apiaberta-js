/**
 * apiaberta-js — JavaScript SDK for API Aberta
 * https://apiaberta.pt | https://github.com/apiaberta/apiaberta-js
 */

const DEFAULT_BASE_URL = 'https://api.apiaberta.pt/v1'
const SDK_VERSION = '1.2.0'

export class ApiAberta {
  /**
   * @param {object} options
   * @param {string} [options.apiKey]   - Your API key (get one free at apiaberta.pt)
   * @param {string} [options.baseUrl]  - Override the base URL (default: https://api.apiaberta.pt/v1)
   * @param {number} [options.timeout]  - Request timeout in ms (default: 10000)
   */
  constructor (options = {}) {
    this.apiKey  = options.apiKey  || process.env?.APIABERTA_KEY || null
    this.baseUrl = (options.baseUrl || DEFAULT_BASE_URL).replace(/\/$/, '')
    this.timeout = options.timeout || 10000
  }

  // ─── Internal ────────────────────────────────────────────────────────────

  async _fetch (path, params = {}) {
    const url = new URL(`${this.baseUrl}${path}`)
    for (const [k, v] of Object.entries(params)) {
      if (v !== undefined && v !== null) url.searchParams.set(k, v)
    }

    const headers = {
      'User-Agent': `apiaberta-js/${SDK_VERSION}`,
      'Accept':     'application/json'
    }
    if (this.apiKey) headers['X-API-Key'] = this.apiKey

    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), this.timeout)

    let res
    try {
      res = await fetch(url.toString(), { headers, signal: controller.signal })
    } catch (err) {
      clearTimeout(timer)
      if (err.name === 'AbortError') throw new ApiAbertaError('Request timeout', 408)
      throw new ApiAbertaError(`Network error: ${err.message}`, 0)
    }
    clearTimeout(timer)

    const body = await res.json().catch(() => ({ message: 'Invalid JSON response' }))
    if (!res.ok) {
      throw new ApiAbertaError(body.message || body.error || 'Unknown error', res.status, body)
    }
    return body
  }

  // ─── Fuel ─────────────────────────────────────────────────────────────────

  /**
   * Get fuel prices in Portugal.
   * @param {object} [opts]
   * @param {string} [opts.district]  - Filter by district name (e.g. "Lisboa")
   * @param {string} [opts.fuel]      - Filter by fuel slug (e.g. "diesel", "gasolina_95")
   * @param {string} [opts.date]      - Date in YYYY-MM-DD format (defaults to today)
   * @returns {Promise<FuelResponse>}
   */
  async fuel (opts = {}) {
    return this._fetch('/fuel/prices', opts)
  }

  /**
   * Get fuel stations.
   * @param {object} [opts]
   * @param {string} [opts.district]
   * @param {number} [opts.page]
   * @param {number} [opts.limit]
   */
  async fuelStations (opts = {}) {
    return this._fetch('/fuel/stations', opts)
  }

  // ─── Weather (IPMA) ──────────────────────────────────────────────────────

  /**
   * Get weather forecasts for all Portuguese cities.
   * @param {object} [opts]
   * @param {number} [opts.days] - Number of days ahead (1–10, default 5)
   */
  async weather (opts = {}) {
    return this._fetch('/ipma/forecasts', opts)
  }

  /**
   * Get weather forecast for a specific city.
   * @param {number} cityId - IPMA city ID (e.g. 1110600 for Lisboa)
   * @param {object} [opts]
   */
  async weatherCity (cityId, opts = {}) {
    if (!cityId) throw new ApiAbertaError('cityId is required', 400)
    return this._fetch(`/ipma/forecasts/${cityId}`, opts)
  }

  /**
   * Get active meteorological warnings.
   * @param {object} [opts]
   * @param {string} [opts.level]  - Filter by level: yellow, orange, red
   * @param {string} [opts.region] - Filter by region code
   */
  async weatherWarnings (opts = {}) {
    return this._fetch('/ipma/warnings', opts)
  }

  // ─── Civil Protection (ANPC) ─────────────────────────────────────────────

  /**
   * Get civil protection incidents (wildfires, floods, etc.).
   * @param {object} [opts]
   * @param {boolean} [opts.active]   - Filter by active status (default: true)
   * @param {string}  [opts.district] - Filter by district
   * @param {string}  [opts.natureza] - Filter by incident type
   * @param {string}  [opts.from]     - ISO date (from)
   * @param {string}  [opts.to]       - ISO date (to)
   * @param {number}  [opts.page]
   * @param {number}  [opts.limit]    - Max 100
   */
  async incidents (opts = {}) {
    return this._fetch('/anpc/incidents', opts)
  }

  /**
   * Get currently active civil protection incidents.
   */
  async activeIncidents () {
    return this._fetch('/anpc/incidents/active')
  }

  // ─── Statistics (INE/Eurostat) ────────────────────────────────────────────

  /**
   * Get Portuguese national statistics.
   * @param {object} [opts]
   * @param {string} [opts.indicator] - Indicator slug: population, gdp, unemployment,
   *                                    inflation, fertility, life_expectancy, etc.
   */
  async stats (opts = {}) {
    return this._fetch('/ine/stats', opts)
  }

  // ─── EV Tariffs ──────────────────────────────────────────────────────────

  /**
   * Get EV charging tariffs from OMIE/ERSE.
   * @param {object} [opts]
   */
  async ev (opts = {}) {
    return this._fetch('/ev/tariffs', opts)
  }

  // ─── Public Contracts (BASE) ──────────────────────────────────────────────

  /**
   * Get public contracts from BASE.gov.pt.
   * @param {object} [opts]
   * @param {string} [opts.query]       - Text search
   * @param {string} [opts.contractType]
   * @param {string} [opts.procedureType]
   * @param {string} [opts.from]        - ISO date (from)
   * @param {string} [opts.to]          - ISO date (to)
   * @param {number} [opts.page]
   * @param {number} [opts.limit]
   */
  async contracts (opts = {}) {
    return this._fetch('/base/contracts', opts)
  }

  // ─── Banco de Portugal (BdP) ─────────────────────────────────────────────

  /**
   * Get ECB key interest rates and €STR from Banco de Portugal BPstat.
   * Includes MRO, deposit facility, marginal lending facility, and €STR.
   */
  async bdpRates () {
    return this._fetch('/bdp/rates')
  }

  /**
   * Get bank lending and deposit rates in Portugal.
   * Includes housing loans, consumer credit, and term deposit rates.
   */
  async bdpLendingRates () {
    return this._fetch('/bdp/lending-rates')
  }

  /**
   * Get connector-bdp metadata and full series catalogue.
   */
  async bdpMeta () {
    return this._fetch('/bdp/meta')
  }

  // ─── Geographic Data (geoapi.pt) ─────────────────────────────────────────

  /**
   * List all Portuguese districts.
   * @param {object} [opts]
   * @param {boolean} [opts.geojson] - Include GeoJSON geometry (default false)
   */
  async geoDistricts (opts = {}) {
    return this._fetch('/geo/districts', opts)
  }

  /**
   * Get a single district by codigoine.
   * @param {string} id - District codigoine (e.g. "11" for Lisboa)
   */
  async geoDistrict (id) {
    if (!id) throw new ApiAbertaError('id is required', 400)
    return this._fetch(`/geo/districts/${id}`)
  }

  /**
   * List municipalities, optionally filtered by district name.
   * @param {object} [opts]
   * @param {string} [opts.district] - Filter by district name
   * @param {number} [opts.page]
   * @param {number} [opts.limit]    - Default 50
   */
  async geoMunicipalities (opts = {}) {
    return this._fetch('/geo/municipalities', opts)
  }

  /**
   * Get a single municipality by slug (e.g. "lisboa", "porto").
   * @param {string} slug - Municipality slug
   */
  async geoMunicipality (slug) {
    if (!slug) throw new ApiAbertaError('slug is required', 400)
    return this._fetch(`/geo/municipalities/${slug}`)
  }

  /**
   * Get parishes of a municipality.
   * @param {string} slug - Municipality slug
   */
  async geoParishes (slug) {
    if (!slug) throw new ApiAbertaError('slug is required', 400)
    return this._fetch(`/geo/municipalities/${slug}/parishes`)
  }

  /**
   * Lookup a Portuguese postal code (format XXXX-XXX).
   * @param {string} code - Postal code (e.g. "1000-001")
   */
  async geoPostal (code) {
    if (!code) throw new ApiAbertaError('code is required', 400)
    return this._fetch(`/geo/postal/${encodeURIComponent(code)}`)
  }

  // ─── Platform ─────────────────────────────────────────────────────────────

  /**
   * Get platform status (all services).
   */
  async status () {
    return this._fetch('/status')
  }

  /**
   * Get API usage stats for the authenticated developer.
   * Requires apiKey.
   */
  async usage () {
    if (!this.apiKey) throw new ApiAbertaError('apiKey is required for usage()', 401)
    return this._fetch('/auth/usage')
  }
}

// ─── Error class ──────────────────────────────────────────────────────────────

export class ApiAbertaError extends Error {
  constructor (message, statusCode = 0, body = null) {
    super(message)
    this.name       = 'ApiAbertaError'
    this.statusCode = statusCode
    this.body       = body
  }
}

// ─── Convenience factory ─────────────────────────────────────────────────────

/**
 * Create a new ApiAberta client.
 * @param {object} [options]
 * @returns {ApiAberta}
 */
export function createClient (options = {}) {
  return new ApiAberta(options)
}

export default ApiAberta
