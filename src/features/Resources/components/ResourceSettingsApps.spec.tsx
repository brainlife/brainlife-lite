import { ThemeProvider } from '@mui/material';
import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import theme from '@/app/theme';
import type { IResource } from '@/domains/resource/Resource.model';
import ResourceSettingsApps from './ResourceSettingsApps';

const { queryState } = vi.hoisted(() => ({
    queryState: { data: [{ github: 'brainlife/app-one' }, { github: 'brainlife/app-two' }] as { github?: string }[] },
}));

vi.mock('@/domains/app/appQueries', () => ({
    appQueries: { list: () => ({ queryKey: ['apps', 'list'] }) },
}));

vi.mock('@tanstack/react-query', () => ({
    useQuery: () => queryState,
}));

function renderApps(serviceNames: string[] = [], onAddService = vi.fn()) {
    const draft = {
        resource_type: 'ssh',
        config: { services: serviceNames.map((name) => ({ name, score: 10 })) },
    } as unknown as IResource;
    render(
        <ThemeProvider theme={theme}>
            <ResourceSettingsApps
                draft={draft}
                onUpdateConfig={vi.fn()}
                onAddService={onAddService}
                onRemoveService={vi.fn()}
                onUpdateService={vi.fn()}
            />
        </ThemeProvider>
    );
    return onAddService;
}

function typeAndEnter(value: string) {
    const input = screen.getByRole('combobox');
    fireEvent.change(input, { target: { value } });
    fireEvent.keyDown(input, { key: 'Enter' });
}

describe('ResourceSettingsApps allowed apps box', () => {
    beforeEach(() => {
        queryState.data = [{ github: 'brainlife/app-one' }, { github: 'brainlife/app-two' }];
    });

    it('adds a typed repository that is not registered, trimmed, with score 10', () => {
        const onAddService = renderApps();
        typeAndEnter('  someone/new-app  ');
        expect(onAddService).toHaveBeenCalledWith({ name: 'someone/new-app', score: 10 });
    });

    it('does not add an invalid name and shows the message', () => {
        const onAddService = renderApps();
        typeAndEnter('not a repo');
        expect(onAddService).not.toHaveBeenCalled();
        expect(screen.getByText('Use the GitHub repository name, owner/repo')).toBeInTheDocument();
    });

    it('does not add a duplicate and shows the message', () => {
        const onAddService = renderApps(['someone/new-app']);
        typeAndEnter('someone/new-app');
        expect(onAddService).not.toHaveBeenCalled();
        expect(screen.getByText('Already allowed')).toBeInTheDocument();
    });

    it('still adds a picked suggestion', () => {
        const onAddService = renderApps();
        fireEvent.mouseDown(screen.getByRole('combobox'));
        fireEvent.click(screen.getByRole('option', { name: 'brainlife/app-two' }));
        expect(onAddService).toHaveBeenCalledWith({ name: 'brainlife/app-two', score: 10 });
    });

    it('keeps the box enabled and shows the hint when all registered apps are added', () => {
        renderApps(['brainlife/app-one', 'brainlife/app-two']);
        expect(screen.getByRole('combobox')).toBeEnabled();
        expect(screen.getByPlaceholderText('All apps added')).toBeInTheDocument();
        expect(screen.getByText(/Type a GitHub repository \(owner\/repo\)/)).toBeInTheDocument();
    });
});
