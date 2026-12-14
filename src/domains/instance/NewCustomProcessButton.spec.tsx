import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import NewCustomProcessButton from './NewCustomProcessButton';

const createProcess = vi.fn();

vi.mock('@/domains/instance/useCreateProcess', () => ({
    default: () => ({ mutate: createProcess, isPending: false }),
}));
vi.mock('notistack', () => ({ useSnackbar: () => ({ enqueueSnackbar: vi.fn() }) }));

beforeEach(() => {
    createProcess.mockReset();
});

describe('NewCustomProcessButton', () => {
    it('reports the new process id once the process is created', async () => {
        const onCreated = vi.fn();
        createProcess.mockImplementation((_vars, options) => options.onSuccess({ instance: { _id: 'instance-1' } }));
        render(
            <MemoryRouter>
                <NewCustomProcessButton onCreated={onCreated} />
            </MemoryRouter>
        );

        fireEvent.click(screen.getByRole('button', { name: 'New Custom Process' }));
        fireEvent.change(await screen.findByRole('textbox'), { target: { value: 'My process' } });
        fireEvent.click(screen.getByRole('button', { name: 'Create' }));

        await waitFor(() => expect(onCreated).toHaveBeenCalledWith('instance-1'));
        expect(createProcess).toHaveBeenCalledWith({ name: 'My process' }, expect.any(Object));
    });
});
