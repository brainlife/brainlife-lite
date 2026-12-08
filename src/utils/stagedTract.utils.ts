interface TractEntry {
    filename?: string;
    directory?: boolean;
    link?: boolean;
    attrs?: { size?: number };
}

/** Enumerate staged tract collections using the same task API as the file browser. */
export async function stagedTractSource(options: {
    taskId: string;
    subdir?: string;
    apiUrl: string;
    token: string | null;
    listFiles: (path: string) => Promise<TractEntry[]>;
}) {
    const meshSources: { url: string; name: string; size?: number }[] = [];
    const root = options.subdir || '';
    async function visit(path: string, relative: string, depth: number) {
        if (depth > 8) throw new Error('Tract directory nesting exceeds the supported depth');
        for (const entry of await options.listFiles(path)) {
            const name = entry.filename;
            if (!name || entry.link || name === '.' || name === '..' || /[/\\]/.test(name)) continue;
            const child = [path, name].filter(Boolean).join('/');
            const label = [relative, name].filter(Boolean).join('/');
            if (entry.directory) await visit(child, label, depth + 1);
            else if (/\.tck$/i.test(name)) {
                const encoded = child.split('/').map(encodeURIComponent).join('/');
                const url = new URL(
                    `${options.apiUrl.replace(/\/?$/, '/')}task/download/${encodeURIComponent(options.taskId)}/${encoded}`,
                    window.location.origin
                );
                if (options.token) url.searchParams.set('at', options.token);
                meshSources.push({ name: label, url: url.toString(), size: entry.attrs?.size });
            }
        }
    }
    await visit(root, '', 0);
    if (!meshSources.length) throw new Error('No TCK tract files were found in this output');
    meshSources.sort((a, b) => a.name.localeCompare(b.name));
    return { fileUrl: '', fileName: 'Tracts', meshSources, meshCollectionLabel: 'Tracts' };
}
