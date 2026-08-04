import { useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';

export type TPipelineRuleSelection = {
    type: 'automation';
    nodeId: string;
    ruleId: string;
} | null;

function usePipelineSelection() {
    const [searchParams, setSearchParams] = useSearchParams();

    const selectedRule: TPipelineRuleSelection = useMemo(() => {
        const type = searchParams.get('type');
        const nodeId = searchParams.get('nodeId');
        const ruleId = searchParams.get('ruleId');

        if (type !== 'automation' || !nodeId || !ruleId) return null;

        return {
            type: 'automation',
            nodeId,
            ruleId,
        };
    }, [searchParams]);

    const selectRule = useCallback(
        (selection: { nodeId: string; ruleId: string }) => {
            setSearchParams((prev) => {
                const next = new URLSearchParams(prev);
                next.set('type', 'automation');
                next.set('nodeId', selection.nodeId);
                next.set('ruleId', selection.ruleId);
                return next;
            });
        },
        [setSearchParams]
    );

    const clearSelection = useCallback(() => {
        setSearchParams((prev) => {
            const next = new URLSearchParams(prev);
            next.delete('type');
            next.delete('nodeId');
            next.delete('ruleId');
            next.delete('datatypeId');
            next.delete('datatypeTags');
            return next;
        });
    }, [setSearchParams]);

    return {
        selectedRule,
        selectRule,
        clearSelection,
        /** @deprecated use selectRule — kept for gradual rename from openRulePanel */
        openRulePanel: (selection: TPipelineRuleSelection) => {
            if (!selection) {
                clearSelection();
                return;
            }
            selectRule({ nodeId: selection.nodeId, ruleId: selection.ruleId });
        },
        close: clearSelection,
    };
}

export default usePipelineSelection;
