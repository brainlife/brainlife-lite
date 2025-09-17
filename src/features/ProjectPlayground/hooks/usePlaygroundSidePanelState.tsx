import { useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';

export type TPlaygroundSelectionType = {
    type: 'task' | 'datatype';
    id: string; // id is taskId or datatypeId
} | null;

function usePlaygroundSidePanelState() {
    const [searchParams, setSearchParams] = useSearchParams();

    const open = useCallback(
        (selectedItem: TPlaygroundSelectionType) => {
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

    const selectedItem: TPlaygroundSelectionType | undefined = useMemo(() => {
        const type = searchParams.get('type');
        const id = searchParams.get('id');
        if (type === null || id === null) return undefined;
        if (type !== 'task' && type !== 'datatype') return undefined;
        return { type, id };
    }, [searchParams]);

    return {
        open,
        close,
        selectedItem,
        size: 0.6, // we have no need for dependent sizing for now
    };
}

export default usePlaygroundSidePanelState;
