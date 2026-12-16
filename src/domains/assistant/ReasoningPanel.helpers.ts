import { IReasoningStep } from './Assistant.model';
import { PHASE_META } from './ReasoningPanel.consts';

export const stepNodeId = (step: IReasoningStep, index: number) => String(step.id ?? `step-${index}`);

export const phaseMeta = (step: IReasoningStep) =>
    PHASE_META[step.phase] ?? { label: step.phase, color: 'var(--mui-palette-text-disabled)' };

export const formatJson = (value: unknown) => {
    try {
        return JSON.stringify(value, null, 2);
    } catch {
        return String(value);
    }
};

export const formatElapsed = (seconds: number) => {
    if (!Number.isFinite(seconds)) return '';
    // round before choosing the unit, so 119.6 reads 2m 0s rather than 1m 60s
    const millis = Math.round(seconds * 1000);
    if (millis < 1000) return `${millis}ms`;
    const fixed = seconds.toFixed(2);
    if (Number(fixed) < 60) return `${fixed}s`;
    const total = Math.round(seconds);
    return `${Math.floor(total / 60)}m ${total % 60}s`;
};
