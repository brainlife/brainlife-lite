import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Batch, engineApi, engineError } from '@/domains/validation/validationEngine';

export function useRetryBatchStorage(batch?: Batch) {
    const cache = useQueryClient();
    const [retryingId, setRetryingId] = useState('');
    const [retryError, setRetryError] = useState<{ id: string; message: string }>();
    const retryStorage = async () => {
        if (!batch || retryingId) return;
        setRetryingId(batch.id);
        setRetryError(undefined);
        try {
            await engineApi.retryStorage(batch.id);
            await cache.invalidateQueries({ queryKey: ['validation-engine', 'batches'] });
        } catch (err) {
            setRetryError({ id: batch.id, message: engineError(err) });
        } finally {
            setRetryingId('');
        }
    };
    return { retryingId, retryError, retryStorage };
}

export type RetryBatchStorage = ReturnType<typeof useRetryBatchStorage>;
