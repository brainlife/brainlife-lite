import { act, renderHook } from '@testing-library/react';
import { IPanel } from '@/domains/assistant/Assistant.model';
import useAppLayout from './useAppLayout';

const mediaQuery = vi.hoisted(() => ({ narrow: false }));
vi.mock('@mui/material', async (importOriginal) => ({
    ...(await importOriginal<typeof import('@mui/material')>()),
    useMediaQuery: () => mediaQuery.narrow,
}));

const app: IPanel = { id: 'app', type: 'APP', title: 'TractsExplorer', content: { app: 'tractsexplorer', url: 'x' } };
const text: IPanel = { id: 'a', type: 'TEXT', content: 'body' };

describe('useAppLayout', () => {
    beforeEach(() => {
        mediaQuery.narrow = false;
    });

    it('keeps the ordinary layout when no app is open', () => {
        const { result } = renderHook(() => useAppLayout([text]));
        expect(result.current).toMatchObject({ appPanel: undefined, showChat: true, showPanels: true });
    });

    it('shows the chat and the app side by side on a wide screen', () => {
        const { result } = renderHook(() => useAppLayout([text, app]));
        expect(result.current).toMatchObject({ appPanel: app, isNarrow: false, showChat: true, showPanels: true });
    });

    it('shows one of chat and app at a time on a narrow screen, the app first', () => {
        mediaQuery.narrow = true;
        const { result } = renderHook(() => useAppLayout([app]));
        expect(result.current).toMatchObject({ isNarrow: true, showChat: false, showPanels: true });
        act(() => result.current.setNarrowPane('chat'));
        expect(result.current).toMatchObject({ showChat: true, showPanels: false });
    });
});
