import sshpk from 'sshpk';
import { generateSshKeyPair } from './ResourceSettingsSsh.helpers';

describe('generateSshKeyPair', () => {
    it('returns an OpenSSH public key that sshpk reads as a 2048-bit RSA key', async () => {
        const { publicKey } = await generateSshKeyPair();

        expect(publicKey.startsWith('ssh-rsa ')).toBe(true);
        const parsedPublicKey = sshpk.parseKey(publicKey, 'ssh');
        expect(parsedPublicKey.type).toBe('rsa');
        expect(parsedPublicKey.size).toBe(2048);
    }, 20000);

    // Amaretti hands the stored key to ssh2, which cannot read PKCS#8 ("BEGIN PRIVATE KEY") RSA keys.
    it('returns the private key as a PKCS#1 PEM, the format legacy stored and ssh2 reads', async () => {
        const { privateKey } = await generateSshKeyPair();

        expect(privateKey.startsWith('-----BEGIN RSA PRIVATE KEY-----\n')).toBe(true);
        expect(privateKey.trimEnd().endsWith('-----END RSA PRIVATE KEY-----')).toBe(true);
    }, 20000);

    it('returns a private key that sshpk reads and that belongs to the public key', async () => {
        const { publicKey, privateKey } = await generateSshKeyPair();

        const parsedPrivateKey = sshpk.parsePrivateKey(privateKey, 'auto');
        const parsedPublicKey = sshpk.parseKey(publicKey, 'ssh');
        expect(parsedPrivateKey.toPublic().fingerprint('sha256').toString()).toBe(
            parsedPublicKey.fingerprint('sha256').toString()
        );
    }, 20000);
});
