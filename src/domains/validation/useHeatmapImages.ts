import { useEffect, useState } from 'react';
import { heatmapColumnCount } from './heatmapData';

// Benchmark images shown as heatmap columns, paged to what fits in the width.
export function useHeatmapImages<T>(manifest: T[], comparisonKey: string, width: number, nameWidth: number) {
    const [imagePage, setImagePage] = useState(0);
    const columns = heatmapColumnCount(width, nameWidth);
    const imagePages = Math.max(1, Math.ceil(manifest.length / columns));
    const currentImagePage = Math.min(imagePage, imagePages - 1);
    useEffect(() => {
        setImagePage(0);
    }, [comparisonKey, columns]);
    const images = manifest.slice(currentImagePage * columns, (currentImagePage + 1) * columns);
    return { images, columns, imagePages, currentImagePage, setImagePage };
}
