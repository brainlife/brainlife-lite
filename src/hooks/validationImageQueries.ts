import { queryOptions } from '@tanstack/react-query';
import api from '@/axios.config';
import type { ImageReview } from '@models/ValidationImageReview.model';
const endpoint = () =>
    import.meta.env.VALIDATION_ENGINE_DEV_PROXY
        ? '/api/warehouse/validation-engine'
        : `${import.meta.env.VITE_WAREHOUSE_API_URL}validation-engine`;
export const validationImageQueries = {
    manifest: (user: string, batchId: string) =>
        queryOptions({
            queryKey: ['validation-image-review', user, batchId],
            queryFn: async ({ signal }) =>
                (await api.get<ImageReview>(`${endpoint()}/batches/${batchId}/images`, { signal })).data,
            retry: false,
            staleTime: 0,
            gcTime: 0,
        }),
    volumes: (user: string, batchId: string, imageId: string | undefined, reference: boolean) =>
        queryOptions({
            queryKey: ['validation-image-volumes', user, batchId, imageId, reference],
            queryFn: async ({ signal }) => {
                const controller = new AbortController();
                const cancel = () => controller.abort();
                signal.addEventListener('abort', cancel, { once: true });
                if (signal.aborted) cancel();
                try {
                    const layers = reference ? ['microscopy', 'prediction', 'reference'] : ['microscopy', 'prediction'];
                    return await Promise.all(
                        layers.map(async (layer) => {
                            const response = await api.get<Blob>(
                                `${endpoint()}/batches/${batchId}/images/${imageId}/${layer}`,
                                {
                                    signal: controller.signal,
                                    responseType: 'blob',
                                    timeout: 120000,
                                }
                            );
                            return new File([response.data], `${layer}.nii.gz`);
                        })
                    );
                } catch (error) {
                    cancel();
                    throw error;
                } finally {
                    signal.removeEventListener('abort', cancel);
                }
            },
            enabled: !!imageId,
            retry: false,
            staleTime: Infinity,
            gcTime: 0,
            refetchOnWindowFocus: false,
        }),
};
