export const SUBJECT_SESSION_COLUMN_ID = 'Subject / Session';

export function directoryFromPath(path: string): string {
    const rooted = path.startsWith('/') ? path : `/${path}`;
    const parent = rooted.slice(0, rooted.lastIndexOf('/'));
    return parent || '/';
}

export function fileTypeFromPath(path: string): string {
    const filename = path.split('/').pop() || '';
    if (filename.endsWith('.nii.gz')) return 'nii.gz';
    if (filename.endsWith('.nii')) return 'nii';
    if (filename.endsWith('.zarr')) return 'zarr';
    if (filename.endsWith('.nwb')) return 'nwb';
    const lastDot = filename.lastIndexOf('.');
    return lastDot > 0 ? filename.substring(lastDot + 1) : 'unknown';
}

export function bidsIdentity(path: string) {
    const subject = path.match(/(?:^|\/)sub-([^/_]+)/)?.[1];
    const fullSession = path.match(/(?:^|[_/])ses-([^_/]+)/)?.[1];
    const session =
        subject && fullSession?.startsWith(`${subject}-`) ? fullSession.slice(subject.length + 1) : fullSession;
    return { subject, session };
}

export function subjectSessionLabel(path: string): string {
    const { subject, session } = bidsIdentity(path);
    return `${subject || ''}${session ? ` / ${session}` : ''}`;
}

export function globFromFilters(searchTerm: string, fileType: string): string | undefined {
    const search = searchTerm.trim().replace(/[*?[\]\\]/g, '');
    const suffix = fileType ? `.${fileType}` : '';
    if (search && suffix) return `*${search}*${suffix}`;
    if (search) return `*${search}*`;
    if (suffix) return `*${suffix}`;
    return undefined;
}
