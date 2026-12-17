import { fireEvent, render, screen } from '@testing-library/react';
import CreateProcessModal from './CreateProcessModal';

const renderModal = (props: { open: boolean; initialName?: string }) => {
    const view = render(<CreateProcessModal isLoading={false} onClose={vi.fn()} onSubmit={vi.fn()} {...props} />);
    return {
        rerender: (next: { open: boolean; initialName?: string }) =>
            view.rerender(<CreateProcessModal isLoading={false} onClose={vi.fn()} onSubmit={vi.fn()} {...next} />),
    };
};

const nameInput = () => screen.getByPlaceholderText<HTMLInputElement>('Custom Process name');

describe('CreateProcessModal', () => {
    it('starts with the initial name', () => {
        renderModal({ open: true, initialName: 'Copy of run' });
        expect(nameInput().value).toBe('Copy of run');
    });

    it('drops a typed name when closed and shows the initial name again on reopen', () => {
        const { rerender } = renderModal({ open: true, initialName: 'Copy of run' });
        fireEvent.change(nameInput(), { target: { value: 'typed' } });
        expect(nameInput().value).toBe('typed');
        rerender({ open: false, initialName: 'Copy of run' });
        rerender({ open: true, initialName: 'Copy of run' });
        expect(nameInput().value).toBe('Copy of run');
    });

    it('follows a new initial name while open', () => {
        const { rerender } = renderModal({ open: true, initialName: 'first' });
        rerender({ open: true, initialName: 'second' });
        expect(nameInput().value).toBe('second');
    });
});
