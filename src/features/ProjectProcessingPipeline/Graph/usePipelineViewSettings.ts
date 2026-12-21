import { useCallback, useState } from 'react';
import type { PipelineGraph } from '@/domains/pipeline/PipelineGraph.model';

const SHOW_INACTIVE_STORAGE_KEY = 'pipeline-view-show-inactive-automations';

export type IGraphViewSettings = {
    showInactiveAutomations: boolean;
};

function readShowInactiveAutomations(): boolean {
    try {
        const stored = localStorage.getItem(SHOW_INACTIVE_STORAGE_KEY);
        if (stored === null) return true;
        return stored === 'true';
    } catch {
        return true;
    }
}

export function applyViewSettings(graph: PipelineGraph, graphViewSettings: IGraphViewSettings): PipelineGraph {
    if (graphViewSettings.showInactiveAutomations) return graph;

    const activeRuleIds = new Set(graph.nodes.filter((node) => node.active).map((node) => node.ruleId));
    return {
        ...graph,
        nodes: graph.nodes.filter((node) => activeRuleIds.has(node.ruleId)),
        edges: graph.edges.filter(
            (edge) => activeRuleIds.has(edge.sourceNodeId) && activeRuleIds.has(edge.targetNodeId)
        ),
        groups: graph.groups
            .map((group) => ({
                ...group,
                ruleIds: group.ruleIds.filter((ruleId) => activeRuleIds.has(ruleId)),
            }))
            .filter((group) => group.ruleIds.length > 0),
    };
}

function usePipelineViewSettings(): {
    graphViewSettings: IGraphViewSettings;
    setGraphViewSettings: (graphViewSettings: IGraphViewSettings) => void;
} {
    const [graphViewSettings, setGraphViewSettingsState] = useState<IGraphViewSettings>({
        showInactiveAutomations: readShowInactiveAutomations(),
    });

    const setGraphViewSettings = useCallback((update: Partial<IGraphViewSettings>) => {
        setGraphViewSettingsState((previous) => ({ ...previous, ...update }) as IGraphViewSettings);
    }, []);

    return {
        graphViewSettings,
        setGraphViewSettings,
    };
}

export default usePipelineViewSettings;
