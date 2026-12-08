import { ReadOnlyAssistantProvider } from '@/features/Assistant/contexts/AssistantContext';
import { fireEvent, render, screen } from '@testing-library/react';
import { SnackbarProvider } from 'notistack';
import { MemoryRouter } from 'react-router-dom';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import SkaiSidePanel from './SkaiSidePanel';

beforeAll(() => {
    Element.prototype.scrollIntoView = vi.fn();
});

describe('SkaiSidePanel new chat', () => {
    it('reports a failure to start a new chat', async () => {
        const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
        render(
            <SnackbarProvider>
                <MemoryRouter>
                    <ReadOnlyAssistantProvider overrides={{ startNewChat: () => Promise.reject(new Error('500')) }}>
                        <SkaiSidePanel onClose={vi.fn()} />
                    </ReadOnlyAssistantProvider>
                </MemoryRouter>
            </SnackbarProvider>
        );

        fireEvent.click(screen.getByRole('button', { name: 'New chat' }));

        expect(await screen.findByText('There was an error')).toBeInTheDocument();
        consoleError.mockRestore();
    });
});
