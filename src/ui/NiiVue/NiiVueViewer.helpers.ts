export interface NiiVueMeshSource {
    url: string;
    name: string;
    size?: number;
    rgba255?: [number, number, number, number];
}

export function formatBytes(bytes?: number) {
    if (!bytes) return '';
    if (bytes >= 1024 ** 3) return `${(bytes / 1024 ** 3).toFixed(1)} GB`;
    if (bytes >= 1024 ** 2) return `${Math.round(bytes / 1024 ** 2)} MB`;
    return `${Math.round(bytes / 1024)} KB`;
}

export function assignTractColors(inputMeshSources: NiiVueMeshSource[], meshCollectionLabel: string) {
    const tracts = inputMeshSources.filter(
        (source) => /\.(tck|trk|trx)$/i.test(source.name) || meshCollectionLabel === 'Tracts'
    );
    return inputMeshSources.map((source) => {
        const index = tracts.indexOf(source);
        if (index < 0) return source;
        const hue = (index * 137.508 * Math.PI) / 180;
        const color = [0, (2 * Math.PI) / 3, (4 * Math.PI) / 3].map((phase) =>
            Math.round(145 + 100 * Math.cos(hue + phase))
        );
        return {
            ...source,
            rgba255:
                tracts.length > 1 ? source.rgba255 || ([...color, 255] as [number, number, number, number]) : undefined,
        };
    });
}
