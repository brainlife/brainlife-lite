import { render, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import CardParticipants from './CardParticipants';

const cardState = vi.hoisted(() => ({ value: {} as object }));
vi.mock('../hooks/useParticipantsCard', () => ({ useParticipantsCard: () => cardState.value }));
vi.mock('./PanelPlot', () => ({ default: () => <div>plot</div> }));
vi.mock('./PhenotypeSection', () => ({ default: () => <div>phenotypes</div> }));

const loaded = {
    canReadParticipants: true,
    isLoading: false,
    isError: false,
    subjectCount: 3,
    groupByOptions: [],
    groups: [{ label: 'control', subjects: ['01', '02'], color: 'red' }],
    panels: [{ column: 'age', missing: 1 }],
};
const FAILED = 'Could not load participants.tsv.';
const EMPTY = 'This project has no participants.tsv yet.';

it.each([
    { state: 'only a skeleton while loading', card: { isLoading: true, isError: true }, shown: [] },
    { state: 'the error before the empty text', card: { isError: true, subjectCount: 0 }, shown: [FAILED] },
    { state: 'the empty text', card: { subjectCount: 0 }, shown: [EMPTY] },
    { state: 'the plots', card: {}, shown: ['control (2)', 'plot', 'Subjects without a value: age: 1'] },
])('shows $state, with the phenotypes below', ({ card, shown }) => {
    cardState.value = { ...loaded, ...card };
    render(<CardParticipants projectId="p" />);
    const texts = [FAILED, EMPTY, 'control (2)', 'plot', 'Subjects without a value: age: 1'];
    expect(texts.filter((text) => screen.queryByText(text))).toEqual(shown);
    expect(screen.getByText('phenotypes')).toBeInTheDocument();
});
