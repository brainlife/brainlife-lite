import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { Batch } from '@/domains/validation/validationEngine';
import RankingChart from './RankingChart';

const team = { id: 'a', team: 'Alpha' } as Batch;

describe('RankingChart states', () => {
    it.each([
        ['loading', { loading: true, unavailable: true, rows: [team] }],
        ['unavailable', { unavailable: true, rows: [team] }],
        ['empty', {}],
        ['ranking', { rows: [team] }],
    ])('shows only the %s state', (state, props) => {
        const { container } = render(
            <RankingChart
                rows={[]}
                group="raw"
                metric="dice"
                selectedIds={[]}
                onSelect={() => undefined}
                onOpen={() => undefined}
                loading={false}
                unavailable={false}
                rank={() => undefined}
                {...props}
            />
        );
        const shownStates = [
            container.querySelector('.MuiSkeleton-root') && 'loading',
            screen.queryByText('Results are unavailable.') && 'unavailable',
            screen.queryByText('No comparable results match these filters.') && 'empty',
            screen.queryByRole('button', { name: 'Inspect Alpha Dice result' }) && 'ranking',
        ].filter(Boolean);
        expect(shownStates).toEqual([state]);
    });
});
