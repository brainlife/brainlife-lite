#!/usr/bin/env node
// P6 (#513) PR 13: move the rule-log and processing summary hooks and the rule input filters that several Processing features share into their domains, and InitialPrompt into ProjectProcessingSummary, its only user.
import { movePaths } from './movePaths.mjs';

const summary = 'src/features/ProjectProcessingSummary';

movePaths({
    'src/features/ProjectProcessingProcesses/hooks/useGetActiveRuleLogsForProject.tsx':
        'src/domains/rule/useGetActiveRuleLogsForProject.tsx',
    'src/features/ProjectProcessingProcesses/hooks/useGetActiveRuleLogsForProject.spec.tsx':
        'src/domains/rule/useGetActiveRuleLogsForProject.spec.tsx',
    [`${summary}/hooks/useProcessingSummaryNeedsAction.tsx`]: 'src/domains/rule/useProcessingSummaryNeedsAction.tsx',
    [`${summary}/hooks/useProcessingSummaryTaskStatuses.tsx`]: 'src/domains/task/useProcessingSummaryTaskStatuses.tsx',
    [`${summary}/components/ResolveAmbiguousCasesInputAnnotationFilter.tsx`]:
        'src/domains/dataset/ResolveAmbiguousCasesInputAnnotationFilter.tsx',
    [`${summary}/components/ResolveAmbiguousCasesInputDatatypeTagFilter.tsx`]:
        'src/domains/dataset/ResolveAmbiguousCasesInputDatatypeTagFilter.tsx',
    'src/features/ProjectProcessing/components/InitialPrompt.tsx': `${summary}/components/InitialPrompt.tsx`,
});
