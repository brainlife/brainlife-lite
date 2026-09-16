import { describe, expect, it } from 'vitest';
import { blindReview } from './blindReview';
import { reviewConfigs } from './review';

describe('blind review presentation', () => {
    it('keeps entry codes stable across reordered lists, new uploads, and partial results', () => {
        const base = reviewConfigs['6aaa0b9bd53b7ad2023b3d91'];
        const first = blindReview(base).submissions[0];
        const expanded = blindReview({
            ...base,
            submissions: [
                { ...base.submissions[0], id: 'Team_New_method_2' },
                { ...base.submissions[0], subjects: {} },
            ],
        });
        expect(expanded.submissions.find((s) => s.id === first.id)?.label).toBe(first.label);
        expect(new Set(expanded.submissions.map((s) => s.id)).size).toBe(2);
        expect(first.label).toMatch(/^Entry [A-F0-9]{10}$/);
        expect(first.subjects.M?.PSOCT_to_DMRI?.path).not.toContain('Team_');
        expect(first.subjects.M?.PSOCT_to_DMRI?.url).toBe(base.submissions[0].subjects.M?.PSOCT_to_DMRI?.url);
        expect(base.submissions[0].id).toBe('Team_A_method_1');
    });
    it('leaves non-blind configurations alone', () => {
        const config = { ...reviewConfigs['6aaa0b9bd53b7ad2023b3d91'], blindReview: false };
        expect(blindReview(config)).toBe(config);
    });
});
