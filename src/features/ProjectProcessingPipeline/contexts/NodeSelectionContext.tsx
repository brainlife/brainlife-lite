import { createContext, PropsWithChildren, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';

export type TPipelineRuleSelection = {
    ruleId: string;
} | null;

type NodeSelectionContextValue = {
    /** URL selection — opens the inspect modal and focuses the rule */
    selectedRule: TPipelineRuleSelection;
    /** Writes `?ruleId=` — modal + canvas focus both follow the URL */
    selectRule: (ruleId: string) => void;
    /** Clears `?ruleId=` (closes the modal; list/canvas focus is separate) */
    clearSelection: () => void;
    /**
     * Canvas/list focus. Mirrors URL `ruleId` when selected; otherwise set by
     * `focusRule` for list navigation without opening the modal.
     */
    focusedRuleId: string | null;
    /** Centers the graph without writing the URL / opening the modal */
    focusRule: (ruleId: string) => void;
};

const NodeSelectionContext = createContext<NodeSelectionContextValue | null>(null);

function selectionFromSearchParams(searchParams: URLSearchParams): TPipelineRuleSelection {
    const ruleId = searchParams.get('ruleId');
    if (!ruleId) return null;
    return { ruleId };
}

export function NodeSelectionProvider({ children }: PropsWithChildren) {
    const [searchParams, setSearchParams] = useSearchParams();
    const selectedRule = useMemo(() => selectionFromSearchParams(searchParams), [searchParams]);
    const [focusedRuleId, setFocusedRuleId] = useState<string | null>(null);

    // URL is the source of truth for selection → keep canvas/list focus in sync
    useEffect(() => {
        if (selectedRule?.ruleId) {
            setFocusedRuleId(selectedRule.ruleId);
        }
    }, [selectedRule?.ruleId]);

    const selectRule = useCallback(
        (ruleId: string) => {
            setSearchParams((prev) => {
                if (prev.get('ruleId') === ruleId) return prev;
                const next = new URLSearchParams(prev);
                next.set('ruleId', ruleId);
                return next;
            });
        },
        [setSearchParams]
    );

    const focusRule = useCallback(
        (ruleId: string) => {
            setFocusedRuleId(ruleId);
            // Don't leave the inspect modal open on a different rule
            setSearchParams((prev) => {
                if (!prev.get('ruleId')) return prev;
                const next = new URLSearchParams(prev);
                next.delete('ruleId');
                return next;
            });
        },
        [setSearchParams]
    );

    const clearSelection = useCallback(() => {
        setSearchParams((prev) => {
            if (!prev.get('ruleId')) return prev;
            const next = new URLSearchParams(prev);
            next.delete('ruleId');
            return next;
        });
    }, [setSearchParams]);

    const value = useMemo<NodeSelectionContextValue>(
        () => ({
            selectedRule,
            selectRule,
            clearSelection,
            focusedRuleId,
            focusRule,
        }),
        [selectedRule, selectRule, clearSelection, focusedRuleId, focusRule]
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
