import { describe, expect, it } from 'vitest';
import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkGfm from 'remark-gfm';
import { visit } from 'unist-util-visit';
import type { Root } from 'mdast';
import { buildRanges, splitText, remarkProvenance, IProvSegmentInput } from './provenance';
import { GRIN2A_SOURCE, GRIN2A_SEGMENTS } from './provenance.fixture';

// Parse markdown (with GFM, matching production), run the provenance plugin, and return the visible
// highlighted text per segment. Exercises the real mdast source offsets the offset math aligns to.
function highlightsBySeg(source: string, segments: IProvSegmentInput[]): Map<number, string> {
    const tree = unified().use(remarkParse).use(remarkGfm).parse(source) as Root;
    remarkProvenance(buildRanges(source, segments))(tree);

    const bySeg = new Map<number, string>();
    visit(tree, (node) => {
        if ((node as { type: string }).type !== 'provSpan') return;
        const span = node as unknown as {
            data: { hProperties: { className: string[] } };
            children: { value: string }[];
        };
        const segClass = span.data.hProperties.className.find((c) => c.startsWith('seg-'));
        if (!segClass) return;
        const seg = Number(segClass.slice(4));
        const text = span.children.map((c) => c.value).join('');
        bySeg.set(seg, (bySeg.get(seg) ?? '') + text);
    });
    return bySeg;
}

describe('buildRanges', () => {
    it('locates each segment by content, absorbing gaps between them', () => {
        // "\n\n" between segments belongs to no segment; contiguous length-summing would drift.
        const source = 'One\n\nTwo\n\nThree three';
        const segments: IProvSegmentInput[] = [
            { text: 'One', evidence_ids: ['E1'] },
            { text: 'Two', evidence_ids: ['E2'] },
            { text: 'Three three', evidence_ids: ['E3'] },
        ];
        expect(buildRanges(source, segments)).toEqual([
            { start: 0, end: 3, evidence: ['E1'], seg: 0 },
            { start: 5, end: 8, evidence: ['E2'], seg: 1 },
            { start: 10, end: 21, evidence: ['E3'], seg: 2 },
        ]);
    });

    it('skips segments with no evidence but still advances past them', () => {
        const source = 'cited gap-here cited-again';
        const segments: IProvSegmentInput[] = [
            { text: 'cited', evidence_ids: ['E1'] },
            { text: 'gap-here', evidence_ids: [] },
            { text: 'cited-again', evidence_ids: ['E2'] },
        ];
        // The second "cited" must be found via the forward cursor, not the first occurrence.
        expect(buildRanges(source, segments)).toEqual([
            { start: 0, end: 5, evidence: ['E1'], seg: 0 },
            { start: 15, end: 26, evidence: ['E2'], seg: 2 },
        ]);
    });

    it('drops unlocatable segments instead of misaligning the rest', () => {
        const source = 'alpha beta';
        const segments: IProvSegmentInput[] = [
            { text: 'nowhere', evidence_ids: ['E1'] },
            { text: 'beta', evidence_ids: ['E2'] },
        ];
        expect(buildRanges(source, segments)).toEqual([{ start: 6, end: 10, evidence: ['E2'], seg: 1 }]);
    });
});

describe('splitText', () => {
    const ranges = [{ start: 5, end: 10, evidence: ['E1'], seg: 0 }];

    it('returns [] when no range overlaps the node', () => {
        expect(splitText('hello', 20, ranges)).toEqual([]);
    });

    it('splits a node straddling a range boundary into plain + cited pieces', () => {
        // node covers source [3,13): "___EEEEE__" where EEEEE is [5,10)
        const pieces = splitText('0123456789', 3, ranges);
        expect(pieces.map((p) => p.text).join('')).toBe('0123456789'); // lossless
        expect(pieces).toEqual([
            { text: '01', range: null },
            { text: '23456', range: ranges[0] },
            { text: '789', range: null },
        ]);
    });
});

describe('remarkProvenance (end to end)', () => {
    it('does not bleed a highlight across a paragraph gap', () => {
        const source = 'One\n\nTwo\n\nThree three';
        const bySeg = highlightsBySeg(source, [
            { text: 'One', evidence_ids: ['E1'] },
            { text: 'Two', evidence_ids: ['E2'] },
            { text: 'Three three', evidence_ids: ['E3'] },
        ]);
        expect(bySeg.get(0)).toBe('One');
        expect(bySeg.get(1)).toBe('Two'); // would be "woTwo"/"Twohree" style bleed with contiguous offsets
        expect(bySeg.get(2)).toBe('Three three');
    });

    it('highlights across markdown formatting without capturing the delimiters', () => {
        const source = 'Alpha is **bold** here.\n\nBeta follows.';
        const bySeg = highlightsBySeg(source, [
            { text: 'Alpha is **bold** here.', evidence_ids: ['E1'] },
            { text: 'Beta follows.', evidence_ids: ['E2'] },
        ]);
        // The whole first sentence is one segment; "**" are delimiters, never highlighted.
        expect(bySeg.get(0)).toBe('Alpha is bold here.');
        expect(bySeg.get(1)).toBe('Beta follows.');
    });

    it('gives every piece of a split segment the same seg index', () => {
        // A segment spanning bold splits into 3 text nodes ("Alpha is ", "bold", " here."),
        // all of which must carry seg-0 so hovering any one highlights the whole segment.
        const source = 'Alpha is **bold** here.';
        const tree = unified().use(remarkParse).parse(source) as Root;
        remarkProvenance(buildRanges(source, [{ text: source, evidence_ids: ['E1'] }]))(tree);

        const segIds: number[] = [];
        visit(tree, (node) => {
            if ((node as { type: string }).type !== 'provSpan') return;
            const cls = (node as unknown as { data: { hProperties: { className: string[] } } }).data.hProperties
                .className;
            const segClass = cls.find((c) => c.startsWith('seg-'));
            if (segClass) segIds.push(Number(segClass.slice(4)));
        });
        expect(segIds.length).toBe(3);
        expect(segIds.every((s) => s === 0)).toBe(true);
    });
});

describe('real GRIN2A answer (whitespace-mismatched segments)', () => {
    it('locates every cited segment despite padded tables and doubled spaces', () => {
        // Verbatim indexOf would drop segments 4–8 (re-padded table rows / double trailing spaces).
        const ranges = buildRanges(GRIN2A_SOURCE, GRIN2A_SEGMENTS);
        expect(ranges.map((r) => r.seg)).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8]);
        // Ranges stay ordered and within bounds of the real source.
        for (const r of ranges) {
            expect(r.start).toBeGreaterThanOrEqual(0);
            expect(r.end).toBeLessThanOrEqual(GRIN2A_SOURCE.length);
            expect(r.end).toBeGreaterThan(r.start);
        }
    });

    it('highlights the right visible text per segment with no bleed or delimiters', () => {
        const bySeg = highlightsBySeg(GRIN2A_SOURCE, GRIN2A_SEGMENTS);

        // Every cited segment produced some highlighted text.
        expect([...bySeg.keys()].sort((a, b) => a - b)).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8]);

        // Bold markup is unwrapped, list markers excluded, and no bleed into the next segment.
        expect(bySeg.get(0)).toContain('The gene GRIN2A in the mouse brain');
        expect(bySeg.get(0)).toContain('subunit (GluN2A).');
        expect(bySeg.get(0)).not.toContain('This protein is a component');

        // Table rows land in their own segments (cell text only — no pipes).
        expect(bySeg.get(4)).toContain('c.2448C>A');
        expect(bySeg.get(4)).toContain('p.Asn816Lys');
        expect(bySeg.get(5)).toContain('c.2123T>G');
        expect(bySeg.get(6)).toContain('c.454C>T');
        expect(bySeg.get(7)).toContain('Recent literature documents studies');

        // No markdown delimiter characters ever appear inside a highlight.
        const all = [...bySeg.values()].join('');
        expect(all).not.toContain('*');
        expect(all).not.toContain('|');
    });
});
