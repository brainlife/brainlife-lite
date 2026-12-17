// Sampling reads a few chunks with zarrita to pick a contrast window when the
// store carries no publisher display settings.

export interface SampleWindow {
    start: number;
    end: number;
    score: number;
}

export function getSampleWindow(values: number[]): SampleWindow | undefined {
    const finite = values.filter(Number.isFinite).sort((a, b) => a - b);
    if (finite.length < 8) return undefined;
    const quantile = (fraction: number) => finite[Math.min(finite.length - 1, Math.floor(finite.length * fraction))];
    let start = quantile(0.005);
    let end = quantile(0.995);
    if (!(end > start)) {
        start = finite[0];
        end = finite[finite.length - 1];
    }
    if (!(end > start)) return undefined;

    // Entropy is scale-independent and favors structured signal over constant
    // or empty channels, even when channels use very different numeric ranges.
    const bins = new Array<number>(32).fill(0);
    finite.forEach((value) => {
        const normalized = Math.max(0, Math.min(0.999999, (value - start) / (end - start)));
        bins[Math.floor(normalized * bins.length)] += 1;
    });
    const score = bins.reduce((entropy, count) => {
        if (!count) return entropy;
        const probability = count / finite.length;
        return entropy - probability * Math.log2(probability);
    }, 0);
    return { start, end, score };
}

export async function sampleOmeZarrChannels(
    root: string,
    arrayPath: string,
    channelAxisIndex: number,
    channelCount: number
): Promise<Map<number, SampleWindow>> {
    const samples = new Map<number, SampleWindow>();
    try {
        const { FetchStore, open } = await import('zarrita');
        const array = await open(new FetchStore(`${root}${arrayPath}/`), { kind: 'array' });
        const chunkElements = array.chunks.reduce((product, size) => product * size, 1);
        if (!Number.isFinite(chunkElements) || chunkElements > 2_000_000) return samples;

        const baseCoordinates = array.shape.map((size, axis) =>
            axis === channelAxisIndex ? 0 : Math.floor(size / 2 / array.chunks[axis])
        );
        const chunkCache = new Map<number, Awaited<ReturnType<typeof array.getChunk>>>();
        const channelsToSample = Math.min(channelCount, 32);
        for (let channelIndex = 0; channelIndex < channelsToSample; channelIndex += 1) {
            const channelChunk = Math.floor(channelIndex / array.chunks[channelAxisIndex]);
            if (chunkCache.size >= 8 && !chunkCache.has(channelChunk)) break;
            let chunk = chunkCache.get(channelChunk);
            if (!chunk) {
                const coordinates = [...baseCoordinates];
                coordinates[channelAxisIndex] = channelChunk;
                chunk = await array.getChunk(coordinates);
                chunkCache.set(channelChunk, chunk);
            }
            const localChannel = channelIndex % array.chunks[channelAxisIndex];
            const stride = chunk.stride[channelAxisIndex];
            const values: number[] = [];
            const chunkData = chunk.data as unknown as ArrayLike<unknown>;
            for (let offset = 0; offset < chunkData.length; offset += 1) {
                if (Math.floor(offset / stride) % chunk.shape[channelAxisIndex] !== localChannel) continue;
                values.push(Number(chunkData[offset]));
            }
            const window = getSampleWindow(values);
            if (window) samples.set(channelIndex, window);
        }
    } catch {
        // Sampling is an enhancement. Metadata-only viewing remains available
        // when a codec, private object, or bucket policy prevents it.
    }
    return samples;
}

export async function sampleOmeZarrScalar(root: string, arrayPath: string): Promise<SampleWindow | undefined> {
    try {
        const { FetchStore, open } = await import('zarrita');
        const array = await open(new FetchStore(`${root}${arrayPath}/`), { kind: 'array' });
        const chunkElements = array.chunks.reduce((product, size) => product * size, 1);
        // A scalar preview reads exactly one chunk from the smallest pyramid
        // level. Keep a hard decoded-size ceiling and subsample its values so
        // unusual chunk layouts cannot create unbounded browser work.
        if (!Number.isFinite(chunkElements) || chunkElements > 20_000_000) return undefined;

        const coordinates = array.shape.map((size, axis) => Math.floor(size / 2 / array.chunks[axis]));
        const chunk = await array.getChunk(coordinates);
        const validShape = array.shape.map((size, axis) =>
            Math.min(array.chunks[axis], size - coordinates[axis] * array.chunks[axis])
        );
        const validElements = validShape.reduce((product, size) => product * size, 1);
        const sampleStep = Math.max(1, Math.ceil(validElements / 100_000));
        const values: number[] = [];
        let visited = 0;

        const visit = (axis: number, offset: number) => {
            if (axis === validShape.length) {
                if (visited % sampleStep === 0) values.push(Number((chunk.data as ArrayLike<unknown>)[offset]));
                visited += 1;
                return;
            }
            for (let index = 0; index < validShape[axis]; index += 1) {
                visit(axis + 1, offset + index * chunk.stride[axis]);
            }
        };
        visit(0, 0);
        return getSampleWindow(values);
    } catch {
        return undefined;
    }
}
