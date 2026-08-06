import { createContext, PropsWithChildren, useCallback, useContext, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';

export type TPipelineRuleSelection = {
    type: 'automation';
    nodeId: string;
    ruleId: string;
} | null;

type NodeSelectionContextValue = {
    selectedRule: TPipelineRuleSelection;
    selectRule: (selection: { nodeId: string; ruleId: string }) => void;
    clearSelection: () => void;
    /** @deprecated use selectRule — kept for gradual rename from openRulePanel */
    openRulePanel: (selection: TPipelineRuleSelection) => void;
    /** @deprecated use clearSelection */
    close: () => void;
};

const NodeSelectionContext = createContext<NodeSelectionContextValue | null>(null);

function selectionFromSearchParams(searchParams: URLSearchParams): TPipelineRuleSelection {
    const type = searchParams.get('type');
    const nodeId = searchParams.get('nodeId');
    const ruleId = searchParams.get('ruleId');

    if (type !== 'automation' || !nodeId || !ruleId) return null;

    return {
        type: 'automation',
        nodeId,
        ruleId,
    };
}

export function NodeSelectionProvider({ children }: PropsWithChildren) {
    const [searchParams, setSearchParams] = useSearchParams();
    const selectedRule = useMemo(() => selectionFromSearchParams(searchParams), [searchParams]);

    const selectRule = useCallback(
        (selection: { nodeId: string; ruleId: string }) => {
            setSearchParams((prev) => {
                if (
                    prev.get('type') === 'automation' &&
                    prev.get('nodeId') === selection.nodeId &&
                    prev.get('ruleId') === selection.ruleId
                ) {
                    return prev;
                }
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
            if (
                prev.get('type') !== 'automation' &&
                !prev.get('nodeId') &&
                !prev.get('ruleId') &&
                !prev.get('datatypeId') &&
                !prev.get('datatypeTags')
            ) {
                return prev;
            }
            const next = new URLSearchParams(prev);
            next.delete('type');
            next.delete('nodeId');
            next.delete('ruleId');
            next.delete('datatypeId');
            next.delete('datatypeTags');
            return next;
        });
    }, [setSearchParams]);

    const value = useMemo<NodeSelectionContextValue>(
        () => ({
            selectedRule,
            selectRule,
            clearSelection,
            openRulePanel: (selection: TPipelineRuleSelection) => {
                if (!selection) {
                    clearSelection();
                    return;
                }
                selectRule({ nodeId: selection.nodeId, ruleId: selection.ruleId });
            },
            close: clearSelection,
        }),
        [selectedRule, selectRule, clearSelection]
    );

    return <NodeSelectionContext.Provider value={value}>{children}</NodeSelectionContext.Provider>;
}

export function useNodeSelection(): NodeSelectionContextValue {
    const context = useContext(NodeSelectionContext);
    if (!context) {
        throw new Error('useNodeSelection must be used within NodeSelectionProvider');
    }
    return context;
}
