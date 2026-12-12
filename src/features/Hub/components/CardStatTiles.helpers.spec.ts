import { describe, expect, it } from 'vitest';
import type { WindowSummary } from '../Hub.helpers';
import { computeTileDetail, percentChange, runsTileDetail } from './CardStatTiles.helpers';

const summary = (over: Partial<WindowSummary> = {}): WindowSummary => ({
    finished: 9,
    failed: 1,
    successRate: 90,
    computeHours: 12,
    previousRuns: 8,
    previousComputeHours: 0,
    dailyRuns: [],
    dailyHours: [],
    ...over,
});

describe('stat tile details', () => {
    it('percentChange is null without a previous value', () => {
        expect(percentChange(10, 0)).toBeNull();
        expect(percentChange(10, 8)).toBe(25);
        expect(percentChange(6, 8)).toBe(-25);
    });

    it('runsTileDetail', () => {
        expect(runsTileDetail(summary(), 0)).toBe('90.0% succeeded · 1 failed · +25%');
        expect(runsTileDetail(summary({ previousRuns: 0 }), 0)).toBe('90.0% succeeded · 1 failed');
        expect(runsTileDetail(summary({ successRate: null }), 0)).toBe('no runs ended');
    });

    it('runsTileDetail splits brainlife App and BIDS App runs when there are BIDS App runs', () => {
        expect(runsTileDetail(summary(), 4)).toBe('6 brainlife Apps · 4 BIDS Apps · 90.0% succeeded · 1 failed · +25%');
    });

    it('computeTileDetail', () => {
        expect(computeTileDetail(summary())).toBe('no earlier runs to compare');
        expect(computeTileDetail(summary({ previousComputeHours: 16 }))).toBe('-25% vs previous 30 days');
    });
});
