import { fireEvent, render, screen } from '@testing-library/react';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import PipelineAppNodeModal from './PipelineAppNodeModal';

const mocks = vi.hoisted(() => ({
    pipelineModal: null as { ruleId: string; view: string } | null,
    nodeRules: {},
    openPipelineModal: vi.fn(),
    setPipelineModalView: vi.fn(),
}));

vi.mock('@/app/ProjectProcessingNavigationContext', () => ({
    useProjectProcessingNavigation: () => mocks,
}));
vi.mock('@/features/ProjectProcessingPipeline/Graph/usePipelineAppNodeRules', () => ({
    default: () => mocks.nodeRules,
}));
vi.mock('@/ui/ExpandableText', () => ({ default: ({ children }: { children: ReactNode }) => <div>{children}</div> }));
vi.mock('./PipelineAppNodeModalAutomation', () => ({
    default: ({ rule, onSelect }: { rule: { name: string }; onSelect: () => void }) => (
        <button onClick={onSelect}>automation {rule.name}</button>
    ),
}));
vi.mock('./PipelineAppNodeModalSummary', () => ({
    default: ({ ruleId, onEdit }: { ruleId: string; onEdit: () => void }) => (
        <button onClick={onEdit}>summary of {ruleId}</button>
    ),
}));
vi.mock('./PipelineModalRuleEdit', () => ({
    default: ({ onBack }: { onBack: () => void }) => <button onClick={onBack}>edit form</button>,
}));

const app = { name: 'Tracking', desc: 'Tracks fibers' };
const rules = [{ _id: 'rule-1', name: 'Nightly' }];

const renderModal = (view: string | null, nodeRules: object = {}) => {
    mocks.pipelineModal = view ? { ruleId: 'rule-1', view } : null;
    mocks.nodeRules = { rules, app, isLoading: false, isError: false, ...nodeRules };
    render(<PipelineAppNodeModal isOpen onClose={vi.fn()} nodes={[]} />);
};

describe('PipelineAppNodeModal', () => {
    beforeEach(() => vi.clearAllMocks());

    it('lists the automations under the app description', () => {
        renderModal(null);
        expect(screen.getByText('Tracks fibers')).toBeInTheDocument();
        expect(screen.getByText('Automations (1)')).toBeInTheDocument();

        fireEvent.click(screen.getByText('automation Nightly'));
        expect(mocks.openPipelineModal).toHaveBeenCalledWith('rule-1', 'summary');
    });

    it('shows the summary of the selected automation under its name', () => {
        renderModal('summary');
        expect(screen.getByText('Nightly')).toBeInTheDocument();
        expect(screen.queryByText('Tracks fibers')).not.toBeInTheDocument();

        fireEvent.click(screen.getByText('summary of rule-1'));
        expect(mocks.setPipelineModalView).toHaveBeenCalledWith('edit');
    });

    it('shows the edit form for the selected automation', () => {
        renderModal('edit');
        expect(screen.getByText('Editing: Nightly')).toBeInTheDocument();

        fireEvent.click(screen.getByText('edit form'));
        expect(mocks.setPipelineModalView).toHaveBeenCalledWith('summary');
    });

    it.each([
        ['automation', { rules: [] }],
        ['app', { app: undefined }],
    ])('says it cannot edit when the %s is missing', (_name, nodeRules) => {
        renderModal('edit', nodeRules);
        expect(screen.getByText('Unable to load automation for editing')).toBeInTheDocument();
        expect(screen.queryByText('edit form')).not.toBeInTheDocument();
    });

    it('shows the error in place of the view', () => {
        renderModal('summary', { isError: true });
        expect(screen.getByText('There was an error loading the automation')).toBeInTheDocument();
        expect(screen.queryByText('summary of rule-1')).not.toBeInTheDocument();
    });

    it('shows skeletons while loading, even after an error', () => {
        renderModal('summary', { isLoading: true, isError: true });
        expect(document.querySelectorAll('.MuiSkeleton-root')).toHaveLength(2);
        expect(screen.queryByText('There was an error loading the automation')).not.toBeInTheDocument();
    });
});
