/**
 * apiaberta-js — TypeScript definitions
 */

export interface ApiAbertaOptions {
  /** API key from apiaberta.pt (or set APIABERTA_KEY env var) */
  apiKey?: string
  /** Override base URL (default: https://api.apiaberta.pt/v1) */
  baseUrl?: string
  /** Request timeout in milliseconds (default: 10000) */
  timeout?: number
}

export interface FuelPriceEntry {
  fuel_slug: string
  fuel_name: string
  road_vehicle: boolean
  avg_price_eur: number
  min_price_eur: number
  max_price_eur: number
  station_count: number
  date: string
  updated_at: string
}

export interface FuelResponse {
  data: FuelPriceEntry[]
}

export interface WeatherForecast {
  date: string
  tMin: number
  tMax: number
  description: string
  precipProb: number
  windDir: string
  windSpeed: string
}

export interface WeatherCityForecast {
  cityId: number
  cityName: string
  forecasts: WeatherForecast[]
}

export interface WeatherResponse {
  cities: number
  data: WeatherCityForecast[]
  synced_at: string | null
}

export interface WeatherWarning {
  id: string
  level: string
  type: string
  text: string
  startTime: string
  endTime: string
  region: string
}

export interface WarningsResponse {
  count: number
  data: WeatherWarning[]
}

export interface Incident {
  id: string
  natureza: string
  district: string
  municipality: string
  active: boolean
  datetime: string
  resources: number
}

export interface IncidentsResponse {
  meta: { page: number; limit: number; total: number; pages: number }
  data: Incident[]
}

export interface ActiveIncidentsResponse {
  count: number
  as_of: string
  data: Incident[]
}

export interface StatEntry {
  year: number
  value: number
}

export interface StatsResponse {
  data: Array<{
    indicator: string
    label: string
    unit: string
    source: string
    data: StatEntry[]
  }>
}

export interface EvTariff {
  operator: string
  tariff_type: string
  price_kwh: number
  updated_at: string
}

export interface EvResponse {
  data: EvTariff[]
}

export interface Contract {
  id: string
  description: string
  contractType: string
  procedureType: string
  value: number
  date: string
  contractor: string
  entity: string
}

export interface ContractsResponse {
  meta: { page: number; limit: number; total: number }
  data: Contract[]
}

export interface ServiceStatus {
  name: string
  status: 'ok' | 'degraded' | 'down'
  latency_ms: number
  version: string
}

export interface PlatformStatus {
  status: 'ok' | 'degraded'
  services: ServiceStatus[]
  checked_at: string
}

export interface UsageResponse {
  today: { requests: number; limit: number }
  thisMonth: { requests: number }
  topEndpoints: Array<{ endpoint: string; count: number }>
}

export class ApiAbertaError extends Error {
  name: 'ApiAbertaError'
  statusCode: number
  body: unknown
  constructor(message: string, statusCode?: number, body?: unknown)
}

export interface District {
  codigoine: string
  name: string
  geojson?: unknown
}

export interface Municipality {
  slug: string
  name: string
  district: string
  area_km2?: number
  population?: number
}

export interface Parish {
  name: string
  municipality: string
  district: string
}

export interface GeoDistrictsResponse {
  count: number
  data: District[]
}

export interface GeoMunicipalitiesResponse {
  total: number
  page: number
  limit: number
  pages: number
  data: Municipality[]
}

export interface GeoParishesResponse {
  municipality: string
  count: number
  data: Parish[]
}

export class ApiAberta {
  constructor(options?: ApiAbertaOptions)

  fuel(opts?: { district?: string; fuel?: string; date?: string }): Promise<FuelResponse>
  fuelStations(opts?: { district?: string; page?: number; limit?: number }): Promise<{ data: unknown[] }>
  weather(opts?: { days?: number }): Promise<WeatherResponse>
  weatherCity(cityId: number, opts?: {}): Promise<{ cityId: number; cityName: string; forecasts: WeatherForecast[] }>
  weatherWarnings(opts?: { level?: string; region?: string }): Promise<WarningsResponse>
  incidents(opts?: { active?: boolean; district?: string; natureza?: string; from?: string; to?: string; page?: number; limit?: number }): Promise<IncidentsResponse>
  activeIncidents(): Promise<ActiveIncidentsResponse>
  stats(opts?: { indicator?: string }): Promise<StatsResponse>
  ev(opts?: {}): Promise<EvResponse>
  contracts(opts?: { query?: string; contractType?: string; procedureType?: string; from?: string; to?: string; page?: number; limit?: number }): Promise<ContractsResponse>
  bdpRates(): Promise<unknown>
  bdpLendingRates(): Promise<unknown>
  bdpMeta(): Promise<unknown>
  geoDistricts(opts?: { geojson?: boolean }): Promise<GeoDistrictsResponse>
  geoDistrict(id: string): Promise<District>
  geoMunicipalities(opts?: { district?: string; page?: number; limit?: number }): Promise<GeoMunicipalitiesResponse>
  geoMunicipality(slug: string): Promise<Municipality>
  geoParishes(slug: string): Promise<GeoParishesResponse>
  geoPostal(code: string): Promise<unknown>
  status(): Promise<PlatformStatus>
  usage(): Promise<UsageResponse>
}

export function createClient(options?: ApiAbertaOptions): ApiAberta
export default ApiAberta
