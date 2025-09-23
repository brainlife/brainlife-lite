import { useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';

export type TPipelineRuleSelectionType = {
    type: 'automation';
    nodeId: string;
    ruleId: string;
} | null;

export type TPipelineDatatypeSelectionType = {
    type: 'datatype';
    nodeId: string;
    datatypeId: string;
    datatypeTags: string[];
} | null;

function usePipelineSidePanelState() {
    const [searchParams, setSearchParams] = useSearchParams();

    const openRulePanel = useCallback(
        (selectedItem: TPipelineRuleSelectionType) => {
            searchParams.set('type', selectedItem?.type ?? '');
            searchParams.set('nodeId', selectedItem?.nodeId ?? '');
            searchParams.set('ruleId', selectedItem?.ruleId ?? '');
            setSearchParams(searchParams);
        },
        [searchParams, setSearchParams]
    );

    const openDatatypePanel = useCallback(
        (selectedItem: TPipelineDatatypeSelectionType) => {
            searchParams.set('type', selectedItem?.type ?? '');
            searchParams.set('nodeId', selectedItem?.nodeId ?? '');
            searchParams.set('datatypeId', selectedItem?.datatypeId ?? '');
            searchParams.set('datatypeTags', JSON.stringify(selectedItem?.datatypeTags ?? []));
            setSearchParams(searchParams);
        },
        [searchParams, setSearchParams]
    );

    const close = useCallback(() => {
        setSearchParams({});
    }, [setSearchParams]);

    const selectedRuleItem: TPipelineRuleSelectionType | undefined = useMemo(() => {
        const type = searchParams.get('type');
        const nodeId = searchParams.get('nodeId');
        const ruleId = searchParams.get('ruleId');

        if (type !== 'automation' || !nodeId || !ruleId) return undefined;

        return {
            type: 'automation',
            nodeId,
            ruleId,
        };
    }, [searchParams]);

    const selectedDatatypeItem: TPipelineDatatypeSelectionType | undefined = useMemo(() => {
        const type = searchParams.get('type');
        const nodeId = searchParams.get('nodeId');
        const datatypeId = searchParams.get('datatypeId');
        const datatypeTags = searchParams.get('datatypeTags');

        if (type !== 'datatype' || !nodeId || !datatypeId || !datatypeTags) return undefined;

        try {
            const parsedDatatypeTags = JSON.parse(datatypeTags);
            if (!Array.isArray(parsedDatatypeTags)) return undefined;

            return {
                type: 'datatype',
                nodeId,
                datatypeId,
                datatypeTags: parsedDatatypeTags,
            };
        } catch (error) {
            console.error('Error parsing datatypeTags:', error);
            return undefined;
        }
    }, [searchParams]);

    const selectedItem = selectedRuleItem || selectedDatatypeItem;

    return {
        openRulePanel,
        openDatatypePanel,
        close,
        selectedItem,
        selectedRuleItem,
        selectedDatatypeItem,
        size: 0.6, // we have no  need for dependent sizing for now
    };
}

export default usePipelineSidePanelState;
