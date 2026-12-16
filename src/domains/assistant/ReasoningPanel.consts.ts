import { EReactPhase } from './Assistant.model';

// CSS variables rather than palette paths: these also reach ReactFlow styles, which don't go through sx
export const PHASE_META: Record<EReactPhase, { label: string; color: string; description: string }> = {
    [EReactPhase.PLANNING]: {
        label: 'Planning',
        color: 'var(--mui-palette-info-main)',
        description: 'Outlines the overall approach before starting to reason',
    },
    [EReactPhase.THOUGHT]: {
        label: 'Thought',
        color: 'var(--mui-palette-warning-main)',
        description: 'Reasons about the current state and what to do next',
    },
    [EReactPhase.TOOL_CONSIDERATION]: {
        label: 'Tool consideration',
        color: 'var(--mui-palette-secondary-main)',
        description: 'Weighs which tools could help with the next step',
    },
    [EReactPhase.ACTION]: {
        label: 'Action',
        color: 'var(--mui-palette-primary-main)',
        description: 'Executes a tool call with chosen arguments',
    },
    [EReactPhase.OBSERVATION]: {
        label: 'Observation',
        color: 'var(--mui-palette-success-main)',
        description: 'Interprets the result returned by the tool',
    },
    [EReactPhase.FINAL_ANSWER]: {
        label: 'Final answer',
        color: 'var(--mui-palette-success-main)',
        description: 'The conclusion delivered back to the user',
    },
};
