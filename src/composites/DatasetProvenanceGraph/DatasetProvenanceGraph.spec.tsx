import type { IDatasetDetail } from '@/domains/dataset/datasetQueries';
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import DatasetProvenanceGraph from './DatasetProvenanceGraph';

vi.mock('@/assets/dandi.png', () => ({ default: 'dandi.png' }));
vi.mock('@/assets/ember.png', () => ({ default: 'ember.png' }));
vi.mock('@/assets/bossdb.png', () => ({ default: 'bossdb.png' }));
vi.mock('@/domains/dataset/useGetDatasetProvenance', () => ({ default: () => ({ isLoading: false }) }));
vi.mock('./ProvenanceGraphView', () => ({ default: () => <div>provenance graph</div> }));

afterEach(cleanup);

const datasetFrom = (provider?: string) => ({ _id: 'd1', storage_config: { provider } }) as unknown as IDatasetDetail;

it.each([
    ['dandi', 'DANDI', 'dandi.png'],
    ['ember', 'EMBER', 'ember.png'],
    ['bossdb', 'BossDB', 'bossdb.png'],
])('names the provider and shows its logo for a %s dataset', (provider, label, logo) => {
    render(<DatasetProvenanceGraph dataset={datasetFrom(provider)} />);
    expect(screen.getByRole('img', { name: label })).toHaveAttribute('src', logo);
    expect(screen.getByRole('alert')).toHaveTextContent(`This virtual dataset references data in ${label}.`);
    expect(screen.queryByText('provenance graph')).toBeNull();
});

it.each([undefined, 's3-project', 'constructor'])('shows the provenance graph when the provider is %s', (provider) => {
    render(<DatasetProvenanceGraph dataset={datasetFrom(provider)} />);
    expect(screen.getByText('provenance graph')).toBeInTheDocument();
    expect(screen.queryByRole('alert')).toBeNull();
});

it('renders nothing without a dataset', () => {
    const { container } = render(<DatasetProvenanceGraph dataset={undefined} />);
    expect(container).toBeEmptyDOMElement();
});
