import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { Submission } from '@/domains/validation/validationEngine';
import type { EvaluationActivityView } from '@/features/ValidationEngine/evaluationProgress.helpers';
import ActivityFilesDrawer from './ActivityFilesDrawer';

describe('ActivityFilesDrawer file status color', () => {
    it.each([
        ['complete', 'Done', 'Upload failed', 'MuiChip-colorSuccess'],
        ['failed', 'Needs attention', '', 'MuiChip-colorError'],
        ['needs_attention', 'Needs attention', '', 'MuiChip-colorError'],
        ['awaiting_upload', 'Upload needed', 'Upload failed', 'MuiChip-colorError'],
        ['evaluating', 'Evaluating', '', 'MuiChip-colorDefault'],
    ])('colors a %s file labelled %s with upload error "%s"', (status, label, uploadError, className) => {
        const file = { id: 'a', status, filename: 'a.nii.gz', subject: '1' } as Submission;
        render(
            <ActivityFilesDrawer
                open
                onClose={() => undefined}
                view={{ files: [file], issues: [] as Submission[], done: 0 } as EvaluationActivityView}
                busy={false}
                retry={{ retryingId: '', retryError: undefined, retryStorage: async () => undefined }}
                progress={{}}
                uploadErrors={{ a: uploadError }}
                renderResume={() => null}
                search=""
                onSearchChange={() => undefined}
                issuesOnly={false}
                onIssuesOnlyChange={() => undefined}
            />
        );
        expect(screen.getByText(label).closest('.MuiChip-root')).toHaveClass(className);
    });
});
