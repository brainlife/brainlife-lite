import { render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { expect, it } from 'vitest';
import ProjectOverviewAccordionItemCitationsList from './ProjectOverviewAccordionItemCitationsList';

const item = { key: 'a', name: 'FreeSurfer', avatar: null, copyAction: null };

it.each([
    { state: 'loading before an error', isLoading: true, isError: true, items: [item], text: 'Apps' },
    { state: 'the error before the items', isLoading: false, isError: true, items: [item], text: 'AppsCould not load' },
    { state: 'the empty label', isLoading: false, isError: false, items: [], text: 'AppsNo apps' },
    { state: 'the items', isLoading: false, isError: false, items: [item], text: 'AppsFreeSurfer' },
])('shows $state', ({ isLoading, isError, items, text }) => {
    const { container } = render(
        <MemoryRouter>
            <ProjectOverviewAccordionItemCitationsList
                title="Apps"
                emptyLabel="No apps"
                errorLabel="Could not load"
                items={items}
                isLoading={isLoading}
                isError={isError}
            />
        </MemoryRouter>
    );
    expect(container.textContent).toBe(text);
    expect(container.querySelectorAll('.MuiSkeleton-root')).toHaveLength(isLoading ? 1 : 0);
});
