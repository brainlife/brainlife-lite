import { useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ETaskStatus } from '@/models/Instance.model';
import { TSelectionType } from '@/components/SidePanelProvider';

function useProcessesSidePanelState() {
    const [searchParams, setSearchParams] = useSearchParams();

    const open = useCallback(
        (selectedItem: TSelectionType) => {
            searchParams.set('type', selectedItem?.type ?? '');
            searchParams.set('id', selectedItem?.id ?? '');
            setSearchParams(searchParams);
        },
        [searchParams, setSearchParams]
    );

    const close = useCallback(() => {
        searchParams.delete('type');
        searchParams.delete('id');
        setSearchParams(searchParams);
    }, [searchParams, setSearchParams]);

    const selectedItem: TSelectionType | undefined = useMemo(() => {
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
