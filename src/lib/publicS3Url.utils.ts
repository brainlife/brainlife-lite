/** Build a browser-safe HTTPS root for an object-store prefix. */
export function buildPublicS3StoreUrl(bucket: string, prefix: string): string {
    const normalizedPrefix = prefix.replace(/^\/+/, '').replace(/\/+$/, '');
    if (!bucket || !normalizedPrefix || normalizedPrefix.split('/').includes('..')) {
        throw new Error('Invalid S3 store location');
    }
    const encodedPrefix = normalizedPrefix.split('/').map(encodeURIComponent).join('/');
    const host = bucket === 'apex-connects' ? `${bucket}.s3.us-east-2.amazonaws.com` : `${bucket}.s3.amazonaws.com`;
    return `https://${host}/${encodedPrefix}/`;
}

/** Build a browser-safe HTTPS URL for one object (without a store trailing slash). */
export function buildPublicS3ObjectUrl(bucket: string, key: string): string {
    const normalizedKey = key.replace(/^\/+/, '').replace(/\/+$/, '');
    if (!bucket || !normalizedKey || normalizedKey.split('/').includes('..')) {
        throw new Error('Invalid S3 object location');
    }
    const encodedKey = normalizedKey.split('/').map(encodeURIComponent).join('/');
    const host = bucket === 'apex-connects' ? `${bucket}.s3.us-east-2.amazonaws.com` : `${bucket}.s3.amazonaws.com`;
    return `https://${host}/${encodedKey}`;
}
