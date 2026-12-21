import { Brain, ClipboardList, Eye, Lightbulb, ListChecks, LucideIcon, Sparkles, Wrench } from 'lucide-react';
import { EReactPhase } from '@/domains/assistant/Assistant.model';

const PHASE_ICONS: Record<EReactPhase, LucideIcon> = {
    [EReactPhase.PLANNING]: ClipboardList,
    [EReactPhase.THOUGHT]: Lightbulb,
    [EReactPhase.TOOL_CONSIDERATION]: ListChecks,
    [EReactPhase.ACTION]: Wrench,
    [EReactPhase.OBSERVATION]: Eye,
    [EReactPhase.FINAL_ANSWER]: Sparkles,
};

function PhaseIcon({ phase, size, color }: { phase: EReactPhase; size: number; color: string }) {
    const Icon = PHASE_ICONS[phase] ?? Brain;
    return <Icon size={size} strokeWidth={2.25} color={color} />;
}

export default PhaseIcon;
