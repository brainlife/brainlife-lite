import { readRemoteText } from '@/lib/remoteFile';
import { Direction, ReviewConfig, Subject, validateSourceUrl } from './review';

const origin = 'https://brainlife.s3.us-east-2.amazonaws.com';
const prefix = 'competition/';

// Only assessment filenames count; folder markers and downloaded duplicate copies do not.
export function submissionsFromKeys(keys: string[]): ReviewConfig['submissions'] {
    const submissions = new Map<string, ReviewConfig['submissions'][number]>();
    for (const key of keys) {
        const match = key.match(
            /^competition\/(Team_([A-Za-z0-9_-]+)_method_([A-Za-z0-9_-]+))\/Subject_(M|V)\/(PSOCT_to_DMRI|DMRI_to_PSOCT)\.nii\.gz$/
        );
        if (!match) continue;
        const [, id, team, method, subject, direction] = match;
        const submission = submissions.get(id) || { id, label: `Team ${team} / method ${method}`, subjects: {} };
        const images = (submission.subjects[subject as Subject] ||= {});
        images[direction as Direction] = {
            path: key.slice(prefix.length),
            url: validateSourceUrl(`${origin}/${key.split('/').map(encodeURIComponent).join('/')}`),
        };
        submissions.set(id, submission);
    }
    return [...submissions.values()].sort((a, b) => a.id.localeCompare(b.id, 'en', { numeric: true }));
}

export async function discoverSubmissions(signal: AbortSignal): Promise<ReviewConfig['submissions']> {
    const keys: string[] = [];
    const tokens = new Set<string>();
    let token = '';
    do {
        const url = new URL(origin);
        url.searchParams.set('list-type', '2');
        url.searchParams.set('prefix', prefix);
        url.searchParams.set('encoding-type', 'url');
        if (token) url.searchParams.set('continuation-token', token);
        const { ok, status, text } = await readRemoteText(url.href, { signal, cache: 'no-store' });
        if (!ok) throw new Error(`Unable to list competition results (HTTP ${status}).`);
        const document = new DOMParser().parseFromString(text, 'application/xml');
        if (document.querySelector('parsererror') || document.documentElement.localName !== 'ListBucketResult')
            throw new Error('The competition bucket returned an invalid listing.');
        for (const content of document.getElementsByTagName('Contents')) {
            const key = content.getElementsByTagName('Key')[0]?.textContent;
            if (key) keys.push(decodeURIComponent(key));
        }
        const truncated = document.getElementsByTagName('IsTruncated')[0]?.textContent;
        if (truncated !== 'true' && truncated !== 'false') throw new Error('The competition listing is incomplete.');
        token =
            truncated === 'true' ? document.getElementsByTagName('NextContinuationToken')[0]?.textContent || '' : '';
        if (truncated === 'true' && (!token || tokens.has(token)))
            throw new Error('Unable to load the next page of competition results.');
        if (token) tokens.add(token);
    } while (token);
    return submissionsFromKeys(keys);
}
