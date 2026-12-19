import { describe, it, expect } from 'vitest'
import { toWebsiteKey, findCountryCode } from '../../src/modules/agencies/index.js'
import { isValidWebsite } from '../../src/modules/agencies/websiteKey.js'
import { parsePage, paginate } from '../../src/shared/pagination.js'

describe('toWebsiteKey', () => {
  it.each([
    ['acme.io', 'acme.io'],
    ['  https://www.Acme.io/  ', 'acme.io'],
    ['http://acme.io/uk/?ref=x#top', 'acme.io/uk'],
    ['ACME.io//', 'acme.io'],
    ['www.studio.acme.io', 'studio.acme.io'],
  ])('%s -> %s', (input, key) => {
    expect(toWebsiteKey(input)).toBe(key)
  })
})

describe('isValidWebsite', () => {
  it.each(['acme.io', 'https://acme.co.uk/path', 'localhost.test:8080'])('accepts %s', (site) => {
    expect(isValidWebsite(site)).toBe(true)
  })

  it.each(['acme', 'not a site.com', 'https://', ''])('rejects "%s"', (site) => {
    expect(isValidWebsite(site)).toBe(false)
  })
})

describe('findCountryCode', () => {
  it.each([
    ['PK', 'PK'],
    ['pakistan', 'PK'],
    ['UK', 'GB'],
    ['United States of America', 'US'],
    ['uae', 'AE'],
    ['Narnia', null],
  ])('%s -> %s', (input, code) => {
    expect(findCountryCode(input)).toBe(code)
  })
})

describe('pagination', () => {
  it('defaults to page 1 and rejects bad values', () => {
    expect(parsePage(undefined)).toBe(1)
    expect(parsePage('3')).toBe(3)
    expect(() => parsePage('0')).toThrow()
    expect(() => parsePage('abc')).toThrow()
  })

  it('returns one page and the totals', () => {
    const result = paginate([1, 2, 3, 4, 5], 2, 2)
    expect(result).toEqual({ items: [3, 4], page: 2, pageSize: 2, total: 5, totalPages: 3 })
  })
})
