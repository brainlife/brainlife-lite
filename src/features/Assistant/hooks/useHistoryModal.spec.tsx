import { act, renderHook } from '@testing-library/react';
import { MemoryRouter, useNavigationType, useSearchParams } from 'react-router-dom';
import useHistoryModal from './useHistoryModal';

function setup(url: string) {
    return renderHook(
        () => {
            const [searchParams] = useSearchParams();
            return { ...useHistoryModal(), search: searchParams.toString(), navigationType: useNavigationType() };
        },
        { wrapper: ({ children }) => <MemoryRouter initialEntries={[url]}>{children}</MemoryRouter> }
    );
}

describe('useHistoryModal', () => {
    it('starts closed without the history param', () => {
        expect(setup('/skai').result.current.modalOpen).toBe(false);
    });

    it('starts open with the history param and drops it on close', () => {
        const { result } = setup('/skai?history&other=1');
        expect(result.current.modalOpen).toBe(true);
        act(() => result.current.closeModal());
        expect(result.current.modalOpen).toBe(false);
        expect(result.current.search).toBe('other=1');
    });

    it('replaces the history entry instead of adding one when closing', () => {
        const { result } = setup('/skai?history');
        act(() => result.current.closeModal());
        expect(result.current.navigationType).toBe('REPLACE');
    });

    it('opens on request', () => {
        const { result } = setup('/skai');
        act(() => result.current.openModal());
        expect(result.current.modalOpen).toBe(true);
    });
});
