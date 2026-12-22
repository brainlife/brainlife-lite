import { createRef } from 'react';
import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import AwsBatchLogOutput from './AwsBatchLogOutput';

const lines = [
    { text: 'before', lineNumber: 41, highlighted: false },
    { text: 'failure', lineNumber: 42, highlighted: true },
];
const events = [
    { timestamp: 1, message: 'Fatal warning' },
    { timestamp: 2, message: 'WARN low memory' },
    { timestamp: 3, message: 'step done' },
];

function setup(props: Partial<React.ComponentProps<typeof AwsBatchLogOutput>>) {
    const errorLine = createRef<HTMLDivElement>();
    render(
        <AwsBatchLogOutput
            viewport={createRef()}
            errorLine={errorLine}
            events={[]}
            selected={false}
            loading={false}
            invalid={false}
            onFollow={vi.fn()}
            {...props}
        />
    );
    return { output: screen.getByRole('region'), errorLine };
}

describe('AwsBatchLogOutput', () => {
    it.each([
        ['Logs hidden because the task run changed.', { invalid: true, selected: true, binary: true, lines, events }],
        [
            'This log cannot be displayed as text. Use Download log to inspect it.',
            { selected: true, binary: true, lines, events },
        ],
        ['Loading log excerpt…', { selected: true, loading: true, events }],
        ['No log excerpt available.', { selected: true, events }],
        ['', { selected: true, lines: [], loading: true, events }],
        ['No log events loaded yet.', { lines, loading: true }],
    ])('shows "%s"', (text, props) => {
        expect(setup(props).output.textContent).toBe(text);
    });

    it('numbers the lines of a selected log and points at the highlighted one', () => {
        const { output, errorLine } = setup({ selected: true, lines, events });
        expect(output.textContent).toBe('41 before42 failure');
        expect(errorLine.current).toBe(screen.getByLabelText('Selected log line'));
        expect(errorLine.current).toHaveTextContent('failure');
    });

    it('colors errors over warnings, and leaves other events alone', () => {
        setup({ events });
        expect(screen.getByText('Fatal warning')).toHaveStyle({ color: '#fca5a5' });
        expect(screen.getByText('WARN low memory')).toHaveStyle({ color: '#fde68a' });
        expect(getComputedStyle(screen.getByText('step done')).color).toBe(
            getComputedStyle(screen.getByRole('region')).color
        );
    });
});
