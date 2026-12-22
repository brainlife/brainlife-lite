import { act, renderHook } from '@testing-library/react';
import { Batch } from '@/domains/validation/validationEngine';
import { useBenchmarkSelection } from './useBenchmarkSelection';

const team = (id: string, overrides: Partial<Batch> = {}) =>
    ({ id, team: id, status: 'complete', comparisonKey: 'k', ...overrides }) as Batch;
const rows = [team('a'), team('b'), team('hidden', { leaderboardHidden: true }), team('run', { status: 'running' })];

describe('useBenchmarkSelection', () => {
    it('lists only complete, visible teams with a comparison key as eligible', () => {
        const { result } = renderHook(() => useBenchmarkSelection(rows, rows));
        expect(result.current.eligible.map((row) => row.id)).toEqual(['a', 'b']);
    });

    it('pins and unpins teams and clears the selection', () => {
        const { result } = renderHook(() => useBenchmarkSelection(rows, rows));
        act(() => result.current.handleTeamPinToggle(rows[0]));
        act(() => result.current.handleTeamPinToggle(rows[1]));
        expect(result.current.validSelectedIds).toEqual(['a', 'b']);
        act(() => result.current.handleTeamPinToggle(rows[0]));
        expect(result.current.validSelectedIds).toEqual(['b']);
        act(() => result.current.clearSelection());
        expect(result.current.selected).toEqual([]);
    });

    it('never pins hidden or incomplete teams and drops pins that leave the scope', () => {
        const { result, rerender } = renderHook(({ scope }) => useBenchmarkSelection(rows, scope), {
            initialProps: { scope: rows },
        });
        act(() => result.current.handleTeamPinToggle(rows[0]));
        act(() => result.current.handleTeamPinToggle(rows[2]));
        expect(result.current.validSelectedIds).toEqual(['a']);
        rerender({ scope: [rows[1]] });
        expect(result.current.selected).toEqual([]);
    });

    it('does not keep a running team in the selection', () => {
        const { result } = renderHook(() => useBenchmarkSelection(rows, rows));
        act(() => result.current.handleTeamPinToggle(rows[3]));
        expect(result.current.selected).toEqual([]);
        expect(result.current.validSelectedIds).toEqual([]);
    });

    it('does not count pins that left the scope toward the five-team limit', () => {
        const many = ['a', 'b', 'c', 'd', 'e', 'f'].map((id) => team(id));
        const { result, rerender } = renderHook(({ scope }) => useBenchmarkSelection(many, scope), {
            initialProps: { scope: many.slice(0, 5) },
        });
        many.slice(0, 5).forEach((row) => act(() => result.current.handleTeamPinToggle(row)));
        expect(result.current.validSelectedIds).toHaveLength(5);
        rerender({ scope: [...many.slice(0, 4), many[5]] });
        act(() => result.current.handleTeamPinToggle(many[5]));
        expect(result.current.validSelectedIds).toContain('f');
    });
});
