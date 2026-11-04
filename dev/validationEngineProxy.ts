import { request } from 'node:https';
import type { Plugin } from 'vite';

export const engineUploadPath = '/api/validation-engine-upload';

// Only relay already-authorized multipart uploads into this engine's incoming area.
export function engineUploadTarget(value: string): URL {
    const url = new URL(value);
    const signed =
        (url.searchParams.has('X-Amz-Signature') &&
            url.searchParams.has('X-Amz-Credential') &&
            url.searchParams.has('X-Amz-Expires')) ||
        (url.searchParams.has('Signature') &&
            url.searchParams.has('AWSAccessKeyId') &&
            url.searchParams.has('Expires'));
    if (
        url.protocol !== 'https:' ||
        url.port ||
        url.username ||
        url.password ||
        url.hash ||
        !/^brainlife\.s3(?:[.-][a-z0-9-]+)?\.amazonaws\.com$/.test(url.hostname) ||
        !/^\/archive\/[a-f0-9]{24}\/incoming\/[a-f0-9]{24}\/(image|label)$/.test(url.pathname) ||
        !signed ||
        !url.searchParams.get('uploadId') ||
        !/^(?:[1-9][0-9]{0,3}|10000)$/.test(url.searchParams.get('partNumber') || '')
    ) {
        throw new Error('Not a Validation Engine multipart upload URL.');
    }
    return url;
}

export function validationEngineUploadProxy(): Plugin {
    return {
        name: 'validation-engine-local-upload',
        apply: 'serve',
        configureServer(server) {
            server.middlewares.use((req, res, next) => {
                const local = new URL(req.url || '/', 'http://localhost');
                if (local.pathname !== engineUploadPath) return next();
                if (
                    !['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(req.socket.remoteAddress || '') ||
                    (req.headers.origin && req.headers.origin !== `http://${req.headers.host}`)
                ) {
                    res.statusCode = 403;
                    res.end('Local development uploads only.');
                    return;
                }
                if (req.method !== 'PUT') {
                    res.statusCode = 405;
                    res.end('PUT required.');
                    return;
                }
                let target: URL;
                try {
                    target = engineUploadTarget(local.searchParams.get('url') || '');
                } catch {
                    res.statusCode = 400;
                    res.end('Invalid engine upload URL.');
                    return;
                }
                // Stream files, never buffer them or forward Brainlife credentials/cookies to S3.
                const upstream = request(
                    target,
                    {
                        method: 'PUT',
                        headers: {
                            'content-type': 'application/octet-stream',
                            ...(req.headers['content-length']
                                ? { 'content-length': req.headers['content-length'] }
                                : {}),
                        },
                    },
                    (response) => {
                        res.statusCode = response.statusCode || 502;
                        for (const key of ['etag', 'content-type', 'content-length']) {
                            if (response.headers[key]) res.setHeader(key, response.headers[key]!);
                        }
                        response.on('error', () => res.destroy());
                        response.pipe(res);
                    }
                );
                upstream.setTimeout(120000, () => upstream.destroy());
                upstream.on('error', () => {
                    if (res.headersSent) res.destroy();
                    else {
                        res.statusCode = 502;
                        res.end('The upload could not reach storage. Please retry.');
                    }
                });
                req.on('aborted', () => upstream.destroy());
                res.on('close', () => {
                    if (!res.writableEnded) upstream.destroy();
                });
                req.pipe(upstream);
            });
        },
    };
}
