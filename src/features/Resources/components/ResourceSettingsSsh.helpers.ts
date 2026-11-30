const base64UrlToBytes = (value: string): Uint8Array => {
    const base64 = value.replace(/-/g, '+').replace(/_/g, '/');
    const binary = atob(base64.padEnd(Math.ceil(base64.length / 4) * 4, '='));
    return Uint8Array.from(binary, (char) => char.charCodeAt(0));
};

const bytesToBase64 = (bytes: Uint8Array): string => btoa(String.fromCharCode(...bytes));

const toUint32Bytes = (value: number): number[] => [
    (value >>> 24) & 255,
    (value >>> 16) & 255,
    (value >>> 8) & 255,
    value & 255,
];

// SSH wire format: a 4-byte length followed by the bytes.
const toSshString = (bytes: ArrayLike<number>): number[] => [...toUint32Bytes(bytes.length), ...Array.from(bytes)];

// SSH mpint: big-endian with no leading zeros, plus one zero byte when the top bit is set.
const toSshMpint = (bytes: Uint8Array): number[] => {
    const firstNonZeroIndex = bytes.findIndex((byte) => byte !== 0);
    const trimmed = firstNonZeroIndex === -1 ? [] : Array.from(bytes.slice(firstNonZeroIndex));
    return toSshString(trimmed[0] >= 128 ? [0, ...trimmed] : trimmed);
};

const readDerElement = (der: Uint8Array, offset: number) => {
    const lengthByte = der[offset + 1];
    const lengthByteCount = lengthByte & 0x80 ? lengthByte & 0x7f : 0;
    let length = lengthByteCount ? 0 : lengthByte;
    for (let index = 0; index < lengthByteCount; index++) length = length * 256 + der[offset + 2 + index];
    const contentStart = offset + 2 + lengthByteCount;
    return { contentStart, contentEnd: contentStart + length };
};

// WebCrypto only exports PKCS#8, but amaretti's ssh2 reads PKCS#1 RSA keys.
// PKCS#8 is SEQUENCE { INTEGER version, SEQUENCE algorithm, OCTET STRING <PKCS#1 key> }.
const unwrapPkcs8ToPkcs1 = (pkcs8: Uint8Array): Uint8Array => {
    const outer = readDerElement(pkcs8, 0);
    const version = readDerElement(pkcs8, outer.contentStart);
    const algorithm = readDerElement(pkcs8, version.contentEnd);
    const privateKey = readDerElement(pkcs8, algorithm.contentEnd);
    return pkcs8.slice(privateKey.contentStart, privateKey.contentEnd);
};

const toPem = (label: string, der: Uint8Array): string => {
    const lines = bytesToBase64(der).match(/.{1,64}/g) ?? [];
    return `-----BEGIN ${label}-----\n${lines.join('\n')}\n-----END ${label}-----\n`;
};

export async function generateSshKeyPair(): Promise<{ publicKey: string; privateKey: string }> {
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
    const { n, e } = await crypto.subtle.exportKey('jwk', keyPair.publicKey);
    const publicKeyBlob = [
        ...toSshString(Array.from(new TextEncoder().encode('ssh-rsa'))),
        ...toSshMpint(base64UrlToBytes(e as string)),
        ...toSshMpint(base64UrlToBytes(n as string)),
    ];
    const privateKeyDer = await crypto.subtle.exportKey('pkcs8', keyPair.privateKey);

    return {
        publicKey: `ssh-rsa ${bytesToBase64(Uint8Array.from(publicKeyBlob))}`,
        privateKey: toPem('RSA PRIVATE KEY', unwrapPkcs8ToPkcs1(new Uint8Array(privateKeyDer))),
    };
}
