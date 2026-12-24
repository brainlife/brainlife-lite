import { act, renderHook } from '@testing-library/react';
import { IPanel } from '@/domains/assistant/Assistant.model';
import useAppViewTabs from './useAppViewTabs';

const app = (url = 'https://connects.brainlife.io/tractsexplorer/explorer.html?embed=1'): IPanel => ({
    id: 'app',
    type: 'APP',
    title: 'TractsExplorer',
    content: { app: 'tractsexplorer', url },
});
const text = (id: string): IPanel => ({ id, type: 'TEXT', title: id, content: 'body' });

function setup(panels: IPanel[]) {
    return renderHook(
        ({ panels, focusedPanel }: { panels: IPanel[]; focusedPanel: { id: string; nonce: number } | null }) =>
            useAppViewTabs(panels, focusedPanel),
        { initialProps: { panels, focusedPanel: null as { id: string; nonce: number } | null } }
    );
}

describe('useAppViewTabs', () => {
    it('shows the app first, even when other panels were already open', () => {
        const { result } = setup([text('a'), app()]);
        expect(result.current.selectedPanelId).toBe('app');
    });

    it('switches to a panel the agent opens while the app is showing', () => {
        const { result, rerender } = setup([app()]);
        rerender({ panels: [app(), text('plot')], focusedPanel: null });
        expect(result.current.selectedPanelId).toBe('plot');
    });

    it('goes back to the app when the agent moves it', () => {
        const { result, rerender } = setup([app(), text('plot')]);
        act(() => result.current.handleTabChange('plot'));
        rerender({
            panels: [app('https://connects.brainlife.io/tractsexplorer/explorer.html?embed=1#n=2'), text('plot')],
            focusedPanel: null,
        });
        expect(result.current.selectedPanelId).toBe('app');
    });

    it('follows a focused panel and falls back to the app when the selected one closes', () => {
        const { result, rerender } = setup([app(), text('a')]);
        rerender({ panels: [app(), text('a')], focusedPanel: { id: 'a', nonce: 1 } });
        expect(result.current.selectedPanelId).toBe('a');
        rerender({ panels: [app()], focusedPanel: { id: 'a', nonce: 1 } });
        expect(result.current.selectedPanelId).toBe('app');
    });
});
