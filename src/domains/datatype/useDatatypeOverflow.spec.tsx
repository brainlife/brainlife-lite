import { cleanup, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useDatatypeOverflow } from './useDatatypeOverflow';

const widths: Record<string, number> = { 'data-measure-tag': 40, 'data-measure-annotation': 30 };

beforeEach(() => {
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
    vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(150);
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
});
