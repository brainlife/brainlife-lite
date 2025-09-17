import { useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';

export type TPipelineSelectionType = {
    type: 'rule' | 'datatype';
    id: string; // id is ruleId or datatypeId
} | null;

function usePipelineSidePanelState() {
    const [searchParams, setSearchParams] = useSearchParams();

    const open = useCallback(
        (selectedItem: TPipelineSelectionType) => {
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

    const selectedItem: TPipelineSelectionType | undefined = useMemo(() => {
        const type = searchParams.get('type');
        const id = searchParams.get('id');
        if (type === null || id === null) return undefined;
        if (type !== 'rule' && type !== 'datatype') return undefined;
        return { type, id };
    }, [searchParams]);

    return {
        open,
        close,
        selectedItem,
        size: 0.6, // we have no  need for dependant sizing for now
    };
}

export default usePipelineSidePanelState;
