import { visit } from 'unist-util-visit';
import type { Root, Text, RootContent } from 'mdast';

export interface IProvSegmentInput {
    text: string;
    evidence_ids: string[];
}

export interface IProvRange {
    start: number;
    end: number;
    evidence: string[];
    seg: number;
}

export interface IPiece {
    text: string;
    range: IProvRange | null;
}

// Collapse every run of whitespace to a single space, keeping `map[normIndex] = sourceIndex` so a
// match found in the normalized string can be mapped back to real source offsets.
function normalizeWithMap(source: string): { norm: string; map: number[] } {
    let norm = '';
    const map: number[] = [];
    let i = 0;
    while (i < source.length) {
        if (/\s/.test(source[i])) {
            const runStart = i;
            while (i < source.length && /\s/.test(source[i])) i++;
            norm += ' ';
            map.push(runStart);
        } else {
            norm += source[i];
            map.push(i);
            i++;
        }
    }
    return { norm, map };
}

// Locate each cited segment in the markdown source, tolerant of whitespace differences.
//
// Segments are near-verbatim slices but with two twists seen in real data:
//   1. They are NOT contiguous — paragraph breaks between them belong to no segment, so summing
//      lengths drifts and bleeds highlights into neighbouring text.
//   2. Their whitespace does not match the source exactly — the model re-emits table rows with
//      padded columns ("| c.2448C>A       |" vs the compact "| c.2448C>A |") and sometimes doubles
//      trailing spaces. Exact indexOf then fails and the segment is dropped entirely.
// Matching on a whitespace-collapsed copy (mapped back to real offsets) fixes both.
export function buildRanges(source: string, segments: IProvSegmentInput[]): IProvRange[] {
    const { norm, map } = normalizeWithMap(source);
    const ranges: IProvRange[] = [];
    let searchFrom = 0;
    segments.forEach((seg, i) => {
        const needle = seg.text.replace(/\s+/g, ' ').trim();
        if (needle.length === 0) return;
        const idx = norm.indexOf(needle, searchFrom);
        if (idx === -1) return; // unlocatable slice — skip rather than misalign everything after it
        const normEnd = idx + needle.length;
        searchFrom = normEnd;
        if (seg.evidence_ids.length > 0) {
            const start = map[idx];
            const end = normEnd < map.length ? map[normEnd] : source.length;
            ranges.push({ start, end, evidence: seg.evidence_ids, seg: i });
        }
    });
    return ranges;
}

// Split one text node's [nodeStart, nodeStart+value.length) against the cited ranges.
// Returns [] when no range overlaps (node is left untouched). Both the node offsets and the range
// offsets are in the same source-character space, so markdown delimiters and inter-segment gaps
// live in the "hole" regions between text nodes and are never highlighted.
export function splitText(value: string, nodeStart: number, ranges: IProvRange[]): IPiece[] {
    const start = nodeStart;
    const end = nodeStart + value.length;
    const pieces: IPiece[] = [];
    let cursor = start;
    for (const r of ranges) {
        if (r.end <= start || r.start >= end) continue;
        const s = Math.max(r.start, start);
        const e = Math.min(r.end, end);
        if (s > cursor) pieces.push({ text: value.slice(cursor - start, s - start), range: null });
        pieces.push({ text: value.slice(s - start, e - start), range: r });
        cursor = e;
    }
    if (pieces.length === 0) return [];
    if (cursor < end) pieces.push({ text: value.slice(cursor - start), range: null });
    return pieces;
}

// A cited slice becomes a <span class="prov seg-<i> ev-<id> …"> wrapping the original text.
type ProvSpanNode = {
    type: 'provSpan';
    data: { hName: 'span'; hProperties: { className: string[] } };
    children: Text[];
};

// pid-<n> uniquely identifies each rendered span: one segment can split into several spans (bold,
// table cells), and the tooltip must anchor to exactly one of them while seg-<i> keys the highlight.
function pieceToNode(piece: IPiece, pid: number): RootContent {
    if (!piece.range) return { type: 'text', value: piece.text };
    const node: ProvSpanNode = {
        type: 'provSpan',
        data: {
            hName: 'span',
            hProperties: {
                className: [
                    'prov',
                    `seg-${piece.range.seg}`,
                    `pid-${pid}`,
                    ...piece.range.evidence.map((e) => `ev-${e}`),
                ],
            },
        },
        children: [{ type: 'text', value: piece.text }],
    };
    return node as unknown as RootContent;
}

// remark plugin: splits text nodes at segment boundaries, tagging cited slices. Only text nodes are
// touched, so surrounding markdown formatting (bold, headings, links) is preserved.
export function remarkProvenance(ranges: IProvRange[]) {
    return (tree: Root) => {
        let pid = 0;
        visit(tree, 'text', (node: Text, index, parent) => {
            if (!parent || index == null || !node.position) return;
            const start = node.position.start.offset;
            const end = node.position.end.offset;
            if (start == null || end == null) return;

            const pieces = splitText(node.value, start, ranges);
            if (pieces.length === 0) return;

            const newNodes = pieces.map((p) => pieceToNode(p, p.range ? pid++ : -1));
            parent.children.splice(index, 1, ...newNodes);
            return index + newNodes.length;
        });
    };
}
