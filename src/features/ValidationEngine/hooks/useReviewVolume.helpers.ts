import type { NVImage } from '@niivue/niivue';
// Never resample a mask to make an overlay appear aligned. Reject mismatched grids.
export function assertReviewGeometry(base: NVImage, other: NVImage) {
    const spatial = (volume: NVImage) => [
        ...volume.hdr.dims.slice(1, 4),
        ...volume.hdr.pixDims.slice(1, 4),
        volume.hdr.xyzt_units & 7,
        ...volume.hdr.affine.flat(),
    ];
    if (base.hdr.dims.slice(4).some((n) => n > 1) || other.hdr.dims.slice(4).some((n) => n > 1))
        throw new Error('Image review supports a single 3D image per file.');
    const left = spatial(base),
        right = spatial(other);
    if (
        left.length !== right.length ||
        left.some(
            (value, index) =>
                !Number.isFinite(value) ||
                !Number.isFinite(right[index]) ||
                Math.abs(value - right[index]) > 1e-5 + Math.abs(value) * 1e-6
        )
    )
        throw new Error(
            'These images do not share the same dimensions and spatial alignment. An administrator needs to review them.'
        );
}
export function foreground(volume: NVImage): Uint8Array {
    if (!volume.img || volume.img.length !== volume.nVox3D) throw new Error('The mask is not a single 3D image.');
    const slope = !Number.isFinite(volume.hdr.scl_slope) || volume.hdr.scl_slope === 0 ? 1 : volume.hdr.scl_slope;
    const intercept = !Number.isFinite(volume.hdr.scl_slope) || volume.hdr.scl_slope === 0 ? 0 : volume.hdr.scl_inter;
    const result = new Uint8Array(volume.nVox3D);
    for (let index = 0; index < result.length; index++) {
        const value = Number(volume.img[index]) * slope + intercept;
        if (!Number.isSafeInteger(value)) throw new Error('Mask review requires whole-number segmentation labels.');
        result[index] = value !== 0 ? 1 : 0;
    }
    return result;
}
export function agreementLabels(prediction: Uint8Array, reference: Uint8Array) {
    if (prediction.length !== reference.length) throw new Error('Mask dimensions differ.');
    const result = new Uint8Array(prediction.length);
    for (let index = 0; index < result.length; index++) {
        if (prediction[index]) result[index] = reference[index] ? 1 : 2;
        else result[index] = reference[index] ? 3 : 0;
    }
    return result;
}
export function crosshairAxis(orientation: number) {
    if (orientation === 0) return 2;
    return orientation === 1 ? 1 : 0;
}
