import { createPrivateKey, createPublicKey, generateKeyPairSync } from 'node:crypto';
import { generateSshKeyPair, pkcs8ToPkcs1, rsaJwkToOpenSsh } from './generateSshKeyPair';

function readSshField(blob: Buffer, offset: number): { value: Buffer; next: number } {
    const length = blob.readUInt32BE(offset);
    return { value: blob.subarray(offset + 4, offset + 4 + length), next: offset + 4 + length };
}

describe('generateSshKeyPair', () => {
    it('makes an OpenSSH public key and a PKCS#1 private key that belong together', async () => {
        const { publicKey, privateKey } = await generateSshKeyPair();

        expect(publicKey).toMatch(/^ssh-rsa [A-Za-z0-9+/]+=*$/);
        expect(privateKey).toMatch(/^-----BEGIN RSA PRIVATE KEY-----\n/);
        expect(privateKey).toMatch(/\n-----END RSA PRIVATE KEY-----\n$/);

        const nodePrivateKey = createPrivateKey({ key: privateKey, format: 'pem' });
        expect(nodePrivateKey.asymmetricKeyType).toBe('rsa');
        expect(nodePrivateKey.asymmetricKeyDetails?.modulusLength).toBe(2048);

        const blob = Buffer.from(publicKey.split(' ')[1], 'base64');
        const keyType = readSshField(blob, 0);
        const exponent = readSshField(blob, keyType.next);
        const modulus = readSshField(blob, exponent.next);
        expect(keyType.value.toString()).toBe('ssh-rsa');

        const expectedJwk = createPublicKey(nodePrivateKey).export({ format: 'jwk' });
        expect(exponent.value.toString('base64url')).toBe(expectedJwk.e);
        // The mpint carries a leading zero byte because the modulus has its top bit set.
        expect(modulus.value[0]).toBe(0);
        expect(modulus.value.subarray(1).toString('base64url')).toBe(expectedJwk.n);
    });
});

describe('rsaJwkToOpenSsh', () => {
    it('encodes the exponent and modulus as SSH mpints', () => {
        // e = 65537, n = 0x80 0x01 (top bit set, so it gets a leading zero byte)
        const line = rsaJwkToOpenSsh({ kty: 'RSA', e: 'AQAB', n: 'gAE' });
        const blob = Buffer.from(line.split(' ')[1], 'base64');

        expect([...blob]).toEqual([0, 0, 0, 7, ...Buffer.from('ssh-rsa'), 0, 0, 0, 3, 1, 0, 1, 0, 0, 0, 3, 0, 0x80, 1]);
    });

    it('throws when the key has no modulus', () => {
        expect(() => rsaJwkToOpenSsh({ kty: 'RSA', e: 'AQAB' })).toThrow();
    });
});

describe('pkcs8ToPkcs1', () => {
    it('returns the RSAPrivateKey inside the PKCS#8 wrapper', () => {
        // A small key keeps this fast; the size does not matter for unwrapping.
        const { privateKey } = generateKeyPairSync('rsa', { modulusLength: 1024 });
        const pkcs8 = new Uint8Array(privateKey.export({ type: 'pkcs8', format: 'der' }));
        const pkcs1 = privateKey.export({ type: 'pkcs1', format: 'der' });

        expect(Buffer.from(pkcs8ToPkcs1(pkcs8)).equals(pkcs1)).toBe(true);
    });

    it('rejects bytes that are not a PKCS#8 key', () => {
        expect(() => pkcs8ToPkcs1(new Uint8Array([0x04, 0x01, 0x00]))).toThrow('Not a PKCS#8 private key');
    });
});
