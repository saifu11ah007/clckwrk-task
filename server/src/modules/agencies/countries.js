import { readFileSync } from 'node:fs'

// ISO 3166 list: [{ code: 'PK', name: 'Pakistan' }, ...]
const countries = JSON.parse(readFileSync(new URL('./countries.json', import.meta.url), 'utf8'))

const codes = new Set(countries.map((country) => country.code))
const codesByName = new Map(countries.map((country) => [country.name.toUpperCase(), country.code]))

// Common short forms people type that are not ISO codes or official names.
const ALIASES = new Map([
  ['UK', 'GB'],
  ['GREAT BRITAIN', 'GB'],
  ['USA', 'US'],
  ['UNITED STATES OF AMERICA', 'US'],
  ['UAE', 'AE'],
])

// Accepts a code ("PK"), a name ("Pakistan") or an alias ("UK"), in any case.
// Returns the ISO code, or null when the country is not recognised.
export function findCountryCode(input) {
  const value = input.trim().toUpperCase()
  if (codes.has(value)) return value
  return codesByName.get(value) ?? ALIASES.get(value) ?? null
}

export { countries }
