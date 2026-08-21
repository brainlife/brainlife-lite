import { useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ETaskStatus } from '@/models/Instance.model';

export type TProcessesSelectionType = {
    type: 'playground' | 'pipeline' | 'ambiguous';
    id: string; // id is playgroundId, taskId, or the group for the ambiguous case
} | null;

function useProcessesSidePanelState() {
    const [searchParams, setSearchParams] = useSearchParams();

    const open = useCallback(
        (selectedItem: TProcessesSelectionType) => {
            searchParams.set('type', selectedItem?.type ?? '');
            searchParams.set('id', selectedItem?.id ?? '');
            setSearchParams(searchParams);
        },
        [searchParams, setSearchParams]
    );

    const close = useCallback(() => {
        if (!searchParams.has('type') && !searchParams.has('id')) return;

        setSearchParams(
            (prev) => {
                const next = new URLSearchParams(prev);
                next.delete('type');
                next.delete('id');
                return next;
            },
            { replace: true }
        );
    }, [searchParams, setSearchParams]);

    const selectedItem: TProcessesSelectionType | undefined = useMemo(() => {
        const type = searchParams.get('type');
        const id = searchParams.get('id');
        if (type === null || id === null) return undefined;
        if (type !== 'playground' && type !== 'pipeline' && type !== 'ambiguous') return undefined;
        return { type, id };
    }, [searchParams]);

    const size = useMemo(() => {
        const type = searchParams.get('type');
        return type === ETaskStatus.AMBIGUOUS ? 1 : 0;
    }, [searchParams]);

    return { open, close, selectedItem, size };
}

export default useProcessesSidePanelState;
