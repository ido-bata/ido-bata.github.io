/**
 * Opaque random identifier generation for the member BFF (issue #33).
 *
 * All credentials (session IDs, API tokens, one-time login codes, OAuth
 * state) are 256-bit random values rendered as `prefix_<hex>` so that a
 * value's KIND is recognizable without exposing any meaning. The prefix
 * also lets the BFF and the site client route a bearer value to the right
 * code path (session token vs one-time login hand-off code).
 */

const HEX = "0123456789abcdef";

/** Cryptographically random lowercase hex string of `bytes` bytes. */
export function randomHex(bytes = 32): string {
  const buffer = new Uint8Array(bytes);
  crypto.getRandomValues(buffer);
  let out = "";
  for (const byte of buffer) {
    out += HEX[(byte & 0xf0) >> 4] + HEX[byte & 0x0f];
  }
  return out;
}

/** Prefixed opaque credential, e.g. `mapi_<64 hex chars>`. */
export function randomToken(prefix: string, bytes = 32): string {
  return `${prefix}_${randomHex(bytes)}`;
}
