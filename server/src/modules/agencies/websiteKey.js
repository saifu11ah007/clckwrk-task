// Turns a website as typed into the key used to find duplicates:
// "  https://www.Acme.io/uk/?ref=x#top " -> "acme.io/uk"
// The path is kept, so acme.io/uk and acme.io count as different agencies.
export function toWebsiteKey(website) {
  return website
    .trim()
    .toLowerCase()
    .replace(/^[a-z][a-z0-9+.-]*:\/\//, '') // protocol
    .replace(/^www\./, '')
    .replace(/[?#].*$/, '') // query string and hash
    .replace(/\/+$/, '') // trailing slashes
}

// A domain with at least one dot, an optional port and an optional path.
const WEBSITE_KEY_PATTERN = /^[a-z0-9-]+(\.[a-z0-9-]+)+(:\d{1,5})?(\/\S*)?$/

export function isValidWebsite(website) {
  return WEBSITE_KEY_PATTERN.test(toWebsiteKey(website))
}
