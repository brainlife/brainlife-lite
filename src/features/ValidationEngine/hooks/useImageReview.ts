import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/contexts/AuthContext';
import { validationImageQueries } from '@/domains/validation/validationImageQueries';
import type { ReviewMetricGroup, ReviewOverlay } from '@/domains/validation/ValidationImageReview.model';
export function useImageReview(initialBatch: string, initialImage?: string, initialGroup: ReviewMetricGroup = 'raw') {
    const { auth } = useAuth();
    const user = `${auth.payload.sub}:${auth.payload.scopes?.warehouse?.includes('admin') ? 'admin' : 'team'}`;
    const [batchId, setBatchId] = useState(initialBatch);
    const [imageId, setImageId] = useState(initialImage);
    const [subject, setSubject] = useState('all');
    const [stain, setStain] = useState('all');
    const [target, setTarget] = useState('all');
    const [sort, setSort] = useState('image');
    const [group, setGroup] = useState(initialGroup);
    const [overlay, setOverlay] = useState<ReviewOverlay>('prediction');
    const manifest = useQuery(validationImageQueries.manifest(user, batchId));
    const images = useMemo(() => {
        const filtered = (manifest.data?.images || []).filter(
            (image) =>
                (subject === 'all' || image.subject === subject) &&
                (stain === 'all' || image.stain === stain) &&
                (target === 'all' || image.target === target)
        );
        return filtered.sort((a, b) =>
            sort === 'dice'
                ? (a.metrics[group]?.dice ?? Infinity) - (b.metrics[group]?.dice ?? Infinity) ||
                  a.label.localeCompare(b.label)
                : a.label.localeCompare(b.label)
        );
    }, [manifest.data, subject, stain, target, group, sort]);
    const selected = images.find((image) => image.id === imageId) || images[0];
    const referenceAllowed = manifest.data?.referenceAllowed === true;
    const mode = referenceAllowed ? overlay : 'prediction';
    const volumes = useQuery(
        validationImageQueries.volumes(user, batchId, selected?.id, referenceAllowed && mode !== 'prediction')
    );
    return {
        batchId,
        setBatchId,
        imageId,
        setImageId,
        subject,
        setSubject,
        stain,
        setStain,
        target,
        setTarget,
        sort,
        setSort,
        group,
        setGroup,
        overlay: mode,
        setOverlay,
        manifest,
        images,
        selected,
        referenceAllowed,
        volumes,
    };
}
