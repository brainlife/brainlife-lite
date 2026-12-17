import { cleanup, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useDatatypeOverflow } from './useDatatypeOverflow';

let rootWidth = 150;
const widths: Record<string, number> = { 'data-measure-tag': 40, 'data-measure-annotation': 30 };

beforeEach(() => {
    rootWidth = 150;
    vi.stubGlobal(
        'ResizeObserver',
        class {
            observe() {}
            disconnect() {}
        }
    );
    vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockImplementation(function (this: HTMLElement) {
        const key = Object.keys(widths).find((attribute) => this.hasAttribute(attribute));
        return key ? widths[key] : 10;
    });
    vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockImplementation(() => rootWidth);
});
afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
});

function Harness({ tags, annotations }: { tags: string[]; annotations: string[] }) {
    const { rootRef, fixedRef, measureRef, visibleDatatypeTagCount, visibleAnnotationCount } = useDatatypeOverflow({
        datatypeTags: tags,
        annotations,
        size: 'sm',
        ignored: false,
        hasDeleteDatatypeTag: false,
        hasDeleteAnnotation: false,
        showAnnotationsPrefix: false,
    });
    return (
        <div ref={rootRef}>
            <div ref={fixedRef} />
            <div ref={measureRef}>
                {tags.map((tag) => (
                    <span key={tag} data-measure-tag />
                ))}
                {annotations.map((annotation) => (
                    <span key={annotation} data-measure-annotation />
                ))}
            </div>
            <output>{`${visibleDatatypeTagCount}/${visibleAnnotationCount}`}</output>
        </div>
    );
}

describe('useDatatypeOverflow', () => {
    it('keeps everything visible when it fits', async () => {
        render(<Harness tags={['a']} annotations={['x']} />);
        await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('1/1'));
    });

    it('collapses tags that do not fit in the measured width', async () => {
        render(<Harness tags={['a', 'b', 'c', 'd']} annotations={[]} />);
        await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('2/0'));
    });

    it('collapses annotations that do not fit while keeping the ones that do', async () => {
        rootWidth = 95;
        render(<Harness tags={[]} annotations={['x', 'y', 'z']} />);
        await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('0/1'));
    });
});
