const warehouseUrl = () => import.meta.env.VITE_WAREHOUSE_API_URL;

const shellQuote = (value: string) => `'${value.replace(/'/g, `'\\''`)}'`;

export function buildDownloadUrl(datasetId: string, token: string) {
    return `${warehouseUrl()}dataset/download/${datasetId}?at=${encodeURIComponent(token)}`;
}

export function buildCurlCommand(datasetIds: string[], token: string) {
    const body = JSON.stringify({ limit: datasetIds.length, find: { _id: datasetIds } });
    return (
        `curl -H 'Content-Type: application/json' -H ${shellQuote(`Authorization: Bearer ${token}`)} ` +
        `-d ${shellQuote(body)} -X POST "${warehouseUrl()}dataset/downscript" | bash`
    );
}
