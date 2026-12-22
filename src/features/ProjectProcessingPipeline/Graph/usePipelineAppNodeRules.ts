import { appQueries } from '@/domains/app/appQueries';
import { IRuleWithPopulatedAppAndInputOutputDatatypes } from '@/domains/rule/Rule.model';
import { ruleQueries } from '@/domains/rule/ruleQueries';
import { getId } from '@/lib/mongoId';
import { useQueries, useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import { PIPELINE_APP_NODE_TYPE } from './pipelineGraph.defs';
import type { IPipelineAppNodeData } from '@/domains/pipeline/PipelineGraph.model';

type CanvasNode = { type?: string; data: unknown };

/** Loads every rule merged into the canvas app node that holds `ruleId`, plus that node's app. */
function usePipelineAppNodeRules({
    nodes,
    ruleId,
    isOpen,
}: {
    nodes: CanvasNode[];
    ruleId: string | undefined;
    isOpen: boolean;
}) {
    const appNodeData = useMemo(() => {
        if (!ruleId) return null;
        const match = nodes.find(
            (node) =>
                node.type === PIPELINE_APP_NODE_TYPE && (node.data as IPipelineAppNodeData).ruleIds.includes(ruleId)
        );
        return match ? (match.data as IPipelineAppNodeData) : null;
    }, [nodes, ruleId]);

    const ruleIds = useMemo(() => {
        if (appNodeData?.ruleIds?.length) return appNodeData.ruleIds;
        return ruleId ? [ruleId] : [];
    }, [appNodeData?.ruleIds, ruleId]);

    const ruleResults = useQueries({
        queries: ruleIds.map((id) => ({
            ...ruleQueries.detail(id),
            enabled: isOpen && !!id,
        })),
    });
    const rules = ruleResults
        .map((result) => result.data)
        .filter((loadedRule): loadedRule is IRuleWithPopulatedAppAndInputOutputDatatypes => !!loadedRule);

    const appId = appNodeData?.appId || getId(rules[0]?.app) || '';
    const {
        data: app,
        isLoading: appIsLoading,
        isError: appIsError,
    } = useQuery({
        ...appQueries.detail(appId),
        enabled: isOpen && !!appId,
    });

    return {
        rules,
        app,
        isLoading: ruleResults.some((result) => result.isLoading) || appIsLoading,
        isError: ruleResults.some((result) => result.isError) || appIsError,
    };
}

export default usePipelineAppNodeRules;
