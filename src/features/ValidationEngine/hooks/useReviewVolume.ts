import { useEffect, useRef, useState } from 'react';
import { makeLabelLut, NiiVue, nii2volume, SHOW_RENDER, SLICE_TYPE, type NVImage } from '@niivue/niivue';
import type { ReviewOverlay } from '@/domains/validation/ValidationImageReview.model';
import {
    agreementLabels,
    assertReviewGeometry,
    foreground,
} from '@/features/ValidationEngine/hooks/useReviewVolume.helpers';
const colors = {
    prediction: { R: [0, 41], G: [0, 198], B: [0, 224], A: [0, 255], I: [0, 1], labels: ['Background', 'Prediction'] },
    reference: { R: [0, 240], G: [0, 181], B: [0, 61], A: [0, 255], I: [0, 1], labels: ['Background', 'Reference'] },
    errors: {
        R: [0, 70, 235, 240],
        G: [0, 190, 90, 181],
        B: [0, 154, 163, 61],
        A: [0, 255, 255, 255],
        I: [0, 1, 2, 3],
        labels: ['Background', 'Overlap', 'Prediction only', 'Reference only'],
    },
};
function maskVolume(source: NVImage, values: Uint8Array, mode: ReviewOverlay) {
    const hdr = {
        ...source.hdr,
        datatypeCode: 2,
        numBitsPerVoxel: 8,
        scl_slope: 1,
        scl_inter: 0,
        cal_min: 0,
        cal_max: 3,
    };
    const volume = nii2volume(hdr, values, mode);
    volume.colormapLabel = makeLabelLut(colors[mode]);
    volume.isNearestInterpolation = true;
    volume.isColorbarVisible = false;
    volume.isLegendVisible = false;
    volume.opacity = 0.55;
    return volume;
}
export function useReviewVolume(files: File[] | undefined, mode: ReviewOverlay, imageId: string) {
    const host = useRef<HTMLDivElement>(null);
    const viewer = useRef<NiiVue | null>(null);
    const savedView = useRef({
        imageId,
        crosshair: [0.5, 0.5, 0.5] as [number, number, number],
        pan: [0, 0, 0, 1] as [number, number, number, number],
    });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [orientation, setOrientation] = useState<number>(SLICE_TYPE.AXIAL);
    const orientationRef = useRef(orientation);
    orientationRef.current = orientation;
    const [slice, setSlice] = useState(0.5);
    const [opacity, setOpacity] = useState(55);
    const opacityRef = useRef(opacity);
    opacityRef.current = opacity;
    const [outline, setOutline] = useState(false);
    const outlineRef = useRef(outline);
    outlineRef.current = outline;
    const [zoom, setZoom] = useState(1);
    const [revision, setRevision] = useState(0);
    useEffect(() => {
        setLoading(true);
        if (!host.current || !files) return;
        const canvas = document.createElement('canvas');
        canvas.style.width = '100%';
        canvas.style.height = '100%';
        canvas.style.display = 'block';
        canvas.setAttribute('aria-label', 'Microscopy image with segmentation overlay');
        host.current.appendChild(canvas);
        const nv = new NiiVue({ backend: 'webgl2', sliceType: orientationRef.current, showRender: SHOW_RENDER.NEVER });
        viewer.current = nv;
        let cancelled = false;
        setLoading(true);
        setError('');
        const initialized = (async () => {
            try {
                await nv.attachToCanvas(canvas);
                if (cancelled) return;
                // Files are authenticated, sanitized downloads. Never give NiiVue a private storage URL.
                await nv.loadVolumes(files.map((file) => ({ url: file, isColorbarVisible: false, opacity: 0 })));
                if (cancelled) return;
                const [base, prediction, reference] = nv.volumes;
                assertReviewGeometry(base, prediction);
                const predicted = foreground(prediction);
                let labels = predicted;
                if (mode !== 'prediction') {
                    if (!reference) throw new Error('Reference image unavailable.');
                    assertReviewGeometry(prediction, reference);
                    const truth = foreground(reference);
                    labels = mode === 'errors' ? agreementLabels(predicted, truth) : truth;
                }
                base.opacity = 1;
                const overlay = maskVolume(prediction, labels, mode);
                overlay.opacity = opacityRef.current / 100;
                overlay.atlasOutline = outlineRef.current ? 1 : 0;
                await nv.loadVolumes([base, overlay]);
                if (cancelled) return;
                if (savedView.current.imageId !== imageId)
                    savedView.current = { imageId, crosshair: [0.5, 0.5, 0.5], pan: [0, 0, 0, 1] };
                nv.crosshairPos = savedView.current.crosshair;
                nv.pan2Dxyzmm = savedView.current.pan;
                setZoom(savedView.current.pan[3]);
                const axis = orientationRef.current === 0 ? 2 : orientationRef.current === 1 ? 1 : 0;
                setSlice(savedView.current.crosshair[axis]);
                nv.addEventListener('locationChange', (event) => {
                    if (!cancelled) {
                        const axis = orientationRef.current === 0 ? 2 : orientationRef.current === 1 ? 1 : 0;
                        setSlice(event.detail.frac[axis]);
                    }
                });
                nv.isLegendVisible = false;
                nv.resize();
                setLoading(false);
            } catch (failure) {
                if (!cancelled) {
                    setError(failure instanceof Error ? failure.message : 'Image viewer unavailable.');
                    setLoading(false);
                }
            }
        })();
        return () => {
            cancelled = true;
            if (nv.volumes.length)
                savedView.current = {
                    imageId,
                    crosshair: [...nv.crosshairPos] as [number, number, number],
                    pan: [...nv.pan2Dxyzmm] as [number, number, number, number],
                };
            canvas.remove();
            viewer.current = null;
            void initialized.finally(() => nv.destroy());
        };
    }, [files, mode, imageId, revision]);
    const changeOrientation = (value: number) => {
        setOrientation(value);
        const nv = viewer.current;
        if (nv && !loading) {
            nv.sliceType = value;
            setSlice(nv.crosshairPos[value === 0 ? 2 : value === 1 ? 1 : 0]);
        }
    };
    const changeSlice = (value: number) => {
        setSlice(value);
        const nv = viewer.current;
        if (nv && !loading) {
            const position = [...nv.crosshairPos] as [number, number, number];
            position[orientation === 0 ? 2 : orientation === 1 ? 1 : 0] = value;
            nv.crosshairPos = position;
        }
    };
    const changeOpacity = (value: number) => {
        setOpacity(value);
        if (viewer.current && !loading) void viewer.current.setVolume(1, { opacity: value / 100 });
    };
    const changeOutline = (value: boolean) => {
        setOutline(value);
        if (viewer.current && !loading) viewer.current.setAtlasOutline(value ? 1 : 0, 1);
    };
    const changeZoom = (value: number) => {
        setZoom(value);
        if (viewer.current && !loading) {
            const pan = [...viewer.current.pan2Dxyzmm] as [number, number, number, number];
            pan[3] = value;
            viewer.current.pan2Dxyzmm = pan;
        }
    };
    const reset = () => {
        changeSlice(0.5);
        setZoom(1);
        if (viewer.current && !loading) {
            viewer.current.crosshairPos = [0.5, 0.5, 0.5];
            viewer.current.pan2Dxyzmm = [0, 0, 0, 1];
        }
    };
    return {
        host,
        loading,
        error,
        orientation,
        changeOrientation,
        slice,
        changeSlice,
        opacity,
        changeOpacity,
        outline,
        changeOutline,
        zoom,
        changeZoom,
        reset,
        retry: () => setRevision((value) => value + 1),
    };
}
