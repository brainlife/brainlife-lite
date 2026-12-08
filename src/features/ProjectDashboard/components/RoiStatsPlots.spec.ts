import { describe, expect, it } from 'vitest';
import { roiPanelLayout } from './RoiStatsPlots';

describe('roiPanelLayout', () => {
    it('three columns when wide, ranked and effect above the distribution when not', () => {
        expect(roiPanelLayout(1250, true)).toEqual({ columns: 3, areas: '"a b c"' });
        expect(roiPanelLayout(760, true)).toEqual({ columns: 2, areas: '"a c" "b b"' });
    });

    it('without a split the effect panel is a note under ranked and distribution', () => {
        expect(roiPanelLayout(1250, false)).toEqual({ columns: 2, areas: '"a b" "c c"' });
        expect(roiPanelLayout(760, false)).toEqual({ columns: 2, areas: '"a b" "c c"' });
    });

    it('one column on a phone', () => {
        expect(roiPanelLayout(340, true)).toEqual({ columns: 1, areas: '"a" "b" "c"' });
    });
});
