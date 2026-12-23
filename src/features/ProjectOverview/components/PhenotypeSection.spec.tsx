import { render, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import PhenotypeSection from './PhenotypeSection';

const phenotypeState = vi.hoisted(() => ({ value: {} as object }));
vi.mock('../hooks/usePhenotypeCard', () => ({ FIRST_SESSION: '', usePhenotypeCard: () => phenotypeState.value }));
vi.mock('./PanelPlot', () => ({ default: () => <div>plot</div> }));

const loaded = {
    tables: [{ _id: 't', name: 'phenotype/iq' }],
    sessions: [],
    columns: [],
    isLoading: false,
    isError: false,
    panel: { series: [{}], missing: 0 },
};
const FAILED = 'Could not load the phenotype tables.';
const EMPTY = 'No values to plot in this column.';

it.each([
    { state: 'neither text nor plot while loading', phenotype: { isLoading: true, isError: true }, shown: [] },
    { state: 'the error', phenotype: { isError: true, panel: undefined }, shown: [FAILED] },
    { state: 'the empty text without a panel', phenotype: { panel: undefined }, shown: [EMPTY] },
    { state: 'the empty text without series', phenotype: { panel: { series: [], missing: 0 } }, shown: [EMPTY] },
    { state: 'the plot', phenotype: {}, shown: ['plot'] },
])('shows $state', ({ phenotype, shown }) => {
    phenotypeState.value = { ...loaded, ...phenotype };
    render(<PhenotypeSection projectId="p" canReadTables splitFor={() => []} />);
    expect([FAILED, EMPTY, 'plot'].filter((text) => screen.queryByText(text))).toEqual(shown);
});
