/**
 * Browser-side RSAES-PKCS1-v1_5 chunked encryption compatible with
 * OMS backend `RSAUtils.decrypt_rsa_message` (2048-bit key, 128-byte chunks).
 */

interface RsaPublicKeyParams {
  n: bigint
  e: bigint
  keyByteLength: number
}

function readAsn1Length(bytes: Uint8Array, offset: number): { length: number; next: number } {
  const first = bytes[offset]
  if (first < 0x80) {
    return { length: first, next: offset + 1 }
  }
  const numBytes = first & 0x7f
  if (numBytes === 0 || numBytes > 4 || offset + 1 + numBytes > bytes.length) {
    throw new Error('Invalid ASN.1 length')
  }
  let length = 0
  for (let i = 0; i < numBytes; i++) {
    length = (length << 8) | bytes[offset + 1 + i]
  }
  return { length, next: offset + 1 + numBytes }
}

function readAsn1Element(
  bytes: Uint8Array,
  offset: number,
  expectedTag: number
): { content: Uint8Array; next: number } {
  if (offset >= bytes.length || bytes[offset] !== expectedTag) {
    throw new Error(`Unexpected ASN.1 tag: expected 0x${expectedTag.toString(16)}`)
  }
  const { length, next } = readAsn1Length(bytes, offset + 1)
  const end = next + length
  if (end > bytes.length) {
    throw new Error('Truncated ASN.1 element')
  }
  return { content: bytes.subarray(next, end), next: end }
}

function bytesToBigInt(bytes: Uint8Array): bigint {
  let result = 0n
  for (let i = 0; i < bytes.length; i++) {
    result = (result << 8n) | BigInt(bytes[i])
  }
  return result
}

function bigIntToFixedBytes(value: bigint, length: number): Uint8Array {
  const out = new Uint8Array(length)
  let current = value
  for (let i = length - 1; i >= 0; i--) {
    out[i] = Number(current & 0xffn)
    current >>= 8n
  }
  return out
}

function modPow(base: bigint, exponent: bigint, modulus: bigint): bigint {
  let result = 1n
  let b = base % modulus
  let e = exponent
  while (e > 0n) {
    if ((e & 1n) === 1n) {
      result = (result * b) % modulus
    }
    e >>= 1n
    b = (b * b) % modulus
  }
  return result
}

function decodeBase64(b64: string): Uint8Array {
  const binary = atob(b64)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i)
  }
  return bytes
}

function encodeBase64(bytes: Uint8Array): string {
  let binary = ''
  const chunkSize = 0x8000
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize))
  }
  return btoa(binary)
}

function parsePemPublicKey(pem: string): RsaPublicKeyParams {
  const cleaned = pem
    .replace(/-----BEGIN [A-Z ]+-----/g, '')
    .replace(/-----END [A-Z ]+-----/g, '')
    .replace(/\s+/g, '')
  const der = decodeBase64(cleaned)

  // SubjectPublicKeyInfo ::= SEQUENCE { algorithm AlgorithmIdentifier, subjectPublicKey BIT STRING }
  const outer = readAsn1Element(der, 0, 0x30).content
  const algId = readAsn1Element(outer, 0, 0x30)
  const bitString = readAsn1Element(outer, algId.next, 0x03).content
  if (bitString.length < 2 || bitString[0] !== 0x00) {
    throw new Error('Invalid RSA SubjectPublicKey BIT STRING')
  }

  // RSAPublicKey ::= SEQUENCE { modulus INTEGER, publicExponent INTEGER }
  const rsaSeq = readAsn1Element(bitString.subarray(1), 0, 0x30).content
  const modEl = readAsn1Element(rsaSeq, 0, 0x02)
  const expEl = readAsn1Element(rsaSeq, modEl.next, 0x02)

  // Strip optional leading 0x00 sign byte on positive ASN.1 INTEGER
  const modBytes =
    modEl.content.length > 1 && modEl.content[0] === 0x00
      ? modEl.content.subarray(1)
      : modEl.content

  const n = bytesToBigInt(modBytes)
  const e = bytesToBigInt(expEl.content)
  return { n, e, keyByteLength: modBytes.length }
}

function fillNonZeroRandomBytes(target: Uint8Array): void {
  const pool = new Uint8Array(target.length + 16)
  let filled = 0
  while (filled < target.length) {
    crypto.getRandomValues(pool)
    for (let i = 0; i < pool.length && filled < target.length; i++) {
      if (pool[i] !== 0) {
        target[filled++] = pool[i]
      }
    }
  }
}

function encryptPkcs1v15Block(chunk: Uint8Array, key: RsaPublicKeyParams): Uint8Array {
  const k = key.keyByteLength
  if (chunk.length > k - 11) {
    throw new Error(`RSA chunk too large: ${chunk.length} > ${k - 11}`)
  }
  const em = new Uint8Array(k)
  em[0] = 0x00
  em[1] = 0x02
  const psLen = k - chunk.length - 3
  fillNonZeroRandomBytes(em.subarray(2, 2 + psLen))
  em[2 + psLen] = 0x00
  em.set(chunk, 3 + psLen)

  const m = bytesToBigInt(em)
  const c = modPow(m, key.e, key.n)
  return bigIntToFixedBytes(c, k)
}

/**
 * Encrypts a UTF-8 string with an RSA PEM public key using PKCS#1 v1.5
 * in 128-byte chunks (matching OMS `RSAUtils.default_split_size = 128`),
 * returning the Base64-encoded ciphertext.
 */
export function encryptRsaMessage(publicKeyPem: string, plaintext: string, splitSize = 128): string {
  const key = parsePemPublicKey(publicKeyPem)
  const data = new TextEncoder().encode(plaintext)
  const chunkCount = Math.max(1, Math.ceil(data.length / splitSize))
  const encrypted = new Uint8Array(chunkCount * key.keyByteLength)

  for (let i = 0; i < chunkCount; i++) {
    const start = i * splitSize
    const chunk = data.subarray(start, Math.min(start + splitSize, data.length))
    const cipherBlock = encryptPkcs1v15Block(chunk, key)
    encrypted.set(cipherBlock, i * key.keyByteLength)
  }

  return encodeBase64(encrypted)
}
