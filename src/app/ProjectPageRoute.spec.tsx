import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import ProjectPageRoute from './ProjectPageRoute';

vi.mock('@/features/Project/ProjectPage', () => ({
    default: ({ hasCompetitionReview }: { hasCompetitionReview: boolean }) => (
        <div>{hasCompetitionReview ? 'has competition review' : 'no competition review'}</div>
    ),
}));

function renderAt(projectId: string) {
    render(
        <MemoryRouter initialEntries={[`/projects/${projectId}`]}>
            <Routes>
                <Route path="/projects/:projectId" element={<ProjectPageRoute />} />
            </Routes>
        </MemoryRouter>
    );
}

describe('ProjectPageRoute', () => {
    it('tells ProjectPage a project with a configured competition review has one', () => {
        renderAt('6aaa0b9bd53b7ad2023b3d91');
        expect(screen.getByText('has competition review')).toBeTruthy();
    });

    it('tells ProjectPage any other project has none', () => {
        renderAt('another-project');
        expect(screen.getByText('no competition review')).toBeTruthy();
    });
});
