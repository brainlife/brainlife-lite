// Makes a 2048-bit RSA key pair in the browser, in the formats the classic brainlife UI made with node-forge:
// the public key as one OpenSSH line ("ssh-rsa AAAA..."), for ~/.ssh/authorized_keys, and the private key as a
// PKCS#1 PEM ("-----BEGIN RSA PRIVATE KEY-----"), which the ssh2 library on the backend can read.

export interface SshKeyPair {
    publicKey: string;
    privateKey: string;
}

function base64UrlToBytes(base64Url: string): Uint8Array {
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const binary = atob(base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '='));
    return Uint8Array.from(binary, (character) => character.charCodeAt(0));
}

function bytesToBase64(bytes: Uint8Array): string {
    let binary = '';
    bytes.forEach((byte) => {
        binary += String.fromCharCode(byte);
    });
    return btoa(binary);
}

function uint32(value: number): Uint8Array {
    return new Uint8Array([(value >>> 24) & 0xff, (value >>> 16) & 0xff, (value >>> 8) & 0xff, value & 0xff]);
}

function sshString(bytes: Uint8Array): Uint8Array[] {
    return [uint32(bytes.length), bytes];
}

// An SSH mpint is big-endian with no leading zeros, plus one zero byte when the top bit is set.
function sshMpint(unsignedBytes: Uint8Array): Uint8Array[] {
    let start = 0;
    while (start < unsignedBytes.length - 1 && unsignedBytes[start] === 0) start += 1;
    const trimmed = unsignedBytes.slice(start);
    const mpint = trimmed[0] & 0x80 ? new Uint8Array([0, ...trimmed]) : trimmed;
    return sshString(mpint);
}

function concatBytes(parts: Uint8Array[]): Uint8Array {
    const joined = new Uint8Array(parts.reduce((total, part) => total + part.length, 0));
    let offset = 0;
    parts.forEach((part) => {
        joined.set(part, offset);
        offset += part.length;
    });
    return joined;
}

export function rsaJwkToOpenSsh(jwk: JsonWebKey): string {
    if (!jwk.n || !jwk.e) throw new Error('The public key has no modulus or exponent');
    const blob = concatBytes([
        ...sshString(new TextEncoder().encode('ssh-rsa')),
        ...sshMpint(base64UrlToBytes(jwk.e)),
        ...sshMpint(base64UrlToBytes(jwk.n)),
    ]);
    return `ssh-rsa ${bytesToBase64(blob)}`;
}

// Reads one DER tag-length-value header and returns where its content starts and how long it is.
function readDerHeader(der: Uint8Array, offset: number): { tag: number; contentStart: number; length: number } {
    const tag = der[offset];
    const firstLengthByte = der[offset + 1];
    if (firstLengthByte < 0x80) return { tag, contentStart: offset + 2, length: firstLengthByte };
    const lengthByteCount = firstLengthByte & 0x7f;
    let length = 0;
    for (let index = 0; index < lengthByteCount; index += 1) {
        length = length * 256 + der[offset + 2 + index];
    }
    return { tag, contentStart: offset + 2 + lengthByteCount, length };
}

// PKCS#8 is SEQUENCE { INTEGER version, SEQUENCE algorithm, OCTET STRING privateKey }; for RSA the
// OCTET STRING holds the PKCS#1 RSAPrivateKey.
export function pkcs8ToPkcs1(pkcs8: Uint8Array): Uint8Array {
    const outer = readDerHeader(pkcs8, 0);
    if (outer.tag !== 0x30) throw new Error('Not a PKCS#8 private key');
    const version = readDerHeader(pkcs8, outer.contentStart);
    const algorithm = readDerHeader(pkcs8, version.contentStart + version.length);
    const privateKey = readDerHeader(pkcs8, algorithm.contentStart + algorithm.length);
    if (privateKey.tag !== 0x04) throw new Error('Not a PKCS#8 private key');
    return pkcs8.slice(privateKey.contentStart, privateKey.contentStart + privateKey.length);
}

function toPem(label: string, der: Uint8Array): string {
    const lines = bytesToBase64(der).match(/.{1,64}/g) ?? [];
    return `-----BEGIN ${label}-----\n${lines.join('\n')}\n-----END ${label}-----\n`;
}

export async function generateSshKeyPair(): Promise<SshKeyPair> {
    const keyPair = await crypto.subtle.generateKey(
        {
            name: 'RSASSA-PKCS1-v1_5',
            modulusLength: 2048,
            publicExponent: new Uint8Array([1, 0, 1]),
            hash: 'SHA-256',
        },
        true,
        ['sign', 'verify']
    );
    const publicJwk = await crypto.subtle.exportKey('jwk', keyPair.publicKey);
    const pkcs8 = new Uint8Array(await crypto.subtle.exportKey('pkcs8', keyPair.privateKey));
    return {
        publicKey: rsaJwkToOpenSsh(publicJwk),
        privateKey: toPem('RSA PRIVATE KEY', pkcs8ToPkcs1(pkcs8)),
    };
}
