import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { Batch } from '@/domains/validation/validationEngine';
import type { ValidationSubmission } from '@/features/ValidationEngine/hooks/useValidationSubmission';
import SubmissionModal, { ModalContent } from './SubmissionModal';

vi.mock('./SubmissionTeamStep', () => ({ default: () => <div>Team step</div> }));
vi.mock('./SubmissionFilesStep', () => ({ default: () => <div>Files step</div> }));
vi.mock('./SubmissionReviewStep', () => ({ default: () => <div>Review step</div> }));
vi.mock('./EvaluationActivity', () => ({ default: () => <div>Activity</div> }));

const renderModal = (content: ModalContent, step: number, status?: string) =>
    render(
        <SubmissionModal
            open
            content={content}
            onClose={() => undefined}
            submission={{ step, files: [], batchId: '' } as unknown as ValidationSubmission}
            viewingId="a"
            viewedBatch={status ? ({ id: 'a', team: 'A', status } as Batch) : undefined}
            batchesLoading={false}
            onOpenGuide={() => undefined}
            onBackToLeaderboard={() => undefined}
        />
    );

describe('SubmissionModal', () => {
    it.each([
        [0, 'Team step'],
        [1, 'Files step'],
        [2, 'Review step'],
    ])('shows only the content of step %i', (step, expected) => {
        renderModal('submission', step);
        const steps = ['Team step', 'Files step', 'Review step', 'Activity'];
        expect(steps.filter((text) => screen.queryByText(text))).toEqual([expected]);
    });

    it.each([
        ['submission', 'complete', 'Axonal segmentation · NIfTI masks (.nii.gz)'],
        ['evaluation', 'complete', 'Completed evaluation · saved results'],
        ['evaluation', 'evaluating', 'Live evaluation tracking'],
        ['evaluation', undefined, 'Live evaluation tracking'],
    ] as const)('describes %s content for a %s batch', (content, status, description) => {
        renderModal(content, 0, status);
        expect(screen.getByText(description)).toBeTruthy();
    });
});
