import * as UTIF from 'utif';

export const TIFF_PREVIEW_RANGE_STEPS = [2, 8, 32, 64].map((mb) => mb * 1024 * 1024);
export const TIFF_FALLBACK_FULL_LOAD_LIMIT_BYTES = 50 * 1024 * 1024;

interface TiffIfd {
    width?: number;
    height?: number;
    data?: Uint8Array;
    isLE?: boolean;
    // UTIF exposes the standard ImageWidth/ImageLength tags by their TIFF tag ids.
    t256?: number[];
    t257?: number[];
    t258?: number[];
    t262?: number[];
    t277?: number[];
    t339?: number[];
    [key: string]: unknown;
}

const getTiffDimensions = (ifd: TiffIfd) => ({
    width: Number(ifd.width ?? ifd.t256?.[0] ?? 0),
    height: Number(ifd.height ?? ifd.t257?.[0] ?? 0),
});

export const isBigTiffBuffer = (buffer: ArrayBuffer): boolean => {
    if (buffer.byteLength < 4) return false;
    const bytes = new Uint8Array(buffer, 0, 4);
    const littleEndian = bytes[0] === 0x49 && bytes[1] === 0x49;
    const bigEndian = bytes[0] === 0x4d && bytes[1] === 0x4d;
    if (!littleEndian && !bigEndian) return false;

    const version = littleEndian ? bytes[2] | (bytes[3] << 8) : (bytes[2] << 8) | bytes[3];
    return version === 43;
};

const percentileFromHistogram = (histogram: Uint32Array, sampleCount: number, percentile: number): number => {
    const target = Math.max(0, Math.ceil(sampleCount * percentile) - 1);
    let seen = 0;
    for (let value = 0; value < histogram.length; value += 1) {
        seen += histogram[value];
        if (seen > target) return value;
    }
    return histogram.length - 1;
};

// UTIF's default 16-bit conversion keeps the absolute 0..65535 window. Microscopy
// images often occupy only a small part of that range, which makes valid images black.
const toPreviewRgba = (ifd: TiffIfd, width: number, height: number): Uint8Array => {
    const bitsPerSample = Number(ifd.t258?.[0] ?? 8);
    const samplesPerPixel = Number(ifd.t277?.[0] ?? 1);
    const sampleFormat = Number(ifd.t339?.[0] ?? 1);
    const data = ifd.data;

    if (bitsPerSample !== 16 || samplesPerPixel !== 1 || sampleFormat !== 1 || !data) {
        return UTIF.toRGBA8(ifd as never) as Uint8Array;
    }

    const pixelCount = width * height;
    if (data.byteLength < pixelCount * 2) return UTIF.toRGBA8(ifd as never) as Uint8Array;

    const readValue =
        ifd.isLE === false
            ? (offset: number) => (data[offset] << 8) | data[offset + 1]
            : (offset: number) => data[offset] | (data[offset + 1] << 8);
    const histogram = new Uint32Array(65536);
    const sampleStep = Math.max(1, Math.floor(pixelCount / 1_000_000));
    let sampleCount = 0;

    for (let pixel = 0; pixel < pixelCount; pixel += sampleStep) {
        histogram[readValue(pixel * 2)] += 1;
        sampleCount += 1;
    }

    const low = percentileFromHistogram(histogram, sampleCount, 0.005);
    const high = percentileFromHistogram(histogram, sampleCount, 0.995);
    if (high <= low) return UTIF.toRGBA8(ifd as never) as Uint8Array;

    const rgba = new Uint8Array(pixelCount * 4);
    const scale = 255 / (high - low);
    const invert = Number(ifd.t262?.[0] ?? 1) === 0;
    for (let pixel = 0; pixel < pixelCount; pixel += 1) {
        const sourceValue = readValue(pixel * 2);
        let displayValue = Math.round((sourceValue - low) * scale);
        displayValue = Math.max(0, Math.min(255, displayValue));
        if (invert) displayValue = 255 - displayValue;

        const rgbaOffset = pixel * 4;
        rgba[rgbaOffset] = displayValue;
        rgba[rgbaOffset + 1] = displayValue;
        rgba[rgbaOffset + 2] = displayValue;
        rgba[rgbaOffset + 3] = 255;
    }
    return rgba;
};

export const tryDecodeTiffToPngDataUrl = (buffer: ArrayBuffer): string | null => {
    const ifds = UTIF.decode(buffer) as TiffIfd[];
    if (!ifds.length) return null;

    // Prefer smaller frames first (thumbnails/overviews) to get a quick preview.
    const candidates = [...ifds].sort((a, b) => {
        const aDimensions = getTiffDimensions(a);
        const bDimensions = getTiffDimensions(b);
        const aPixels =
            (aDimensions.width || Number.MAX_SAFE_INTEGER) * (aDimensions.height || Number.MAX_SAFE_INTEGER);
        const bPixels =
            (bDimensions.width || Number.MAX_SAFE_INTEGER) * (bDimensions.height || Number.MAX_SAFE_INTEGER);
        return aPixels - bPixels;
    });

    for (const ifd of candidates.slice(0, 16)) {
        try {
            UTIF.decodeImage(buffer, ifd as never);
            const { width, height } = getTiffDimensions(ifd);
            const rgba = toPreviewRgba(ifd, width, height);

            if (!width || !height || rgba.length !== width * height * 4) continue;

            const canvas = document.createElement('canvas');
            canvas.width = width;
            canvas.height = height;
            const ctx = canvas.getContext('2d');
            if (!ctx) return null;

            const imageData = new ImageData(new Uint8ClampedArray(rgba), width, height);
            ctx.putImageData(imageData, 0, 0);
            return canvas.toDataURL('image/png');
        } catch {
            // Try the next IFD candidate.
        }
    }

    return null;
};
