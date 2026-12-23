import { IDataType } from '@/domains/datatype/Datatype.model';
import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import DatatypeStandardsGovernance from './DatatypeStandardsGovernance';

afterEach(cleanup);

const governance: NonNullable<IDataType['governance']> = {
    tier: 3,
    tier_label: 'directly identifiable or traceable',
    tier_conditions: ['Tier 2 once defaced and header-scrubbed'],
    identifiability: {
        class: 'IDENTIFIABLE',
        entry: 'raw-structural',
        label: 'Raw structural MRI or CT',
        reid: 4,
        singleout: 5,
        url: 'https://brainimagingprivacy.github.io/consensus.html#raw-structural',
        review: 'unverified',
    },
    metadata_check: { tool: 'metaprivBIDS', applies: false },
};

it('is titled for what it shows, with each cluster in its own slot under a real heading', () => {
    render(
        <DatatypeStandardsGovernance
            datatype={{ standards: [{ name: 'BIDS', relation: 'equivalent', detail: 'anat/T1w' }], governance }}
        />
    );
    expect(screen.getByText('Standards and governance')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Standards' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Governance' })).toBeInTheDocument();
    expect(screen.queryByText('At a glance')).not.toBeInTheDocument();
});

it('shows each standard with what it corresponds to, or its relation', () => {
    render(
        <DatatypeStandardsGovernance
            datatype={{
                standards: [
                    { name: 'BIDS', relation: 'equivalent', detail: 'anat/T1w' },
                    { name: 'NIfTI', relation: 'format' },
                ],
            }}
        />
    );
    const standards = within(screen.getByRole('region', { name: 'Standards' }));
    expect(standards.getByText('BIDS')).toBeInTheDocument();
    expect(standards.getByText('anat/T1w · equivalent')).toBeInTheDocument();
    expect(standards.getByText('NIfTI')).toBeInTheDocument();
    expect(standards.getByText('file format')).toBeInTheDocument();
});

it('says None when the catalog recorded no standard', () => {
    render(<DatatypeStandardsGovernance datatype={{ standards: [], governance }} />);
    expect(within(screen.getByRole('region', { name: 'Standards' })).getByText('None')).toBeInTheDocument();
});

it('shows the tier, its condition, and the identifiability with its scores and source link', () => {
    render(<DatatypeStandardsGovernance datatype={{ governance }} />);
    const group = within(screen.getByRole('region', { name: 'Governance' }));
    expect(group.getByText('Tier 3')).toBeInTheDocument();
    expect(group.getByText('directly identifiable or traceable')).toBeInTheDocument();
    expect(group.getByText('Tier 2 once defaced and header-scrubbed')).toBeInTheDocument();
    expect(group.getByText('Identifiable')).toBeInTheDocument();
    expect(group.getByRole('link', { name: 'Raw structural MRI or CT' })).toHaveAttribute(
        'href',
        governance.identifiability?.url
    );
    expect(group.getByLabelText('Re-identification: 4 of 5')).toBeInTheDocument();
    expect(group.getByLabelText('Singling out: 5 of 5')).toBeInTheDocument();
    expect(group.getByLabelText(/separate scale from the sharing tier.*not yet checked/)).toBeInTheDocument();
    expect(screen.queryByText(/metaprivBIDS/)).not.toBeInTheDocument();
});

it('leaves out the scores when the consensus does not rate the datatype', () => {
    render(
        <DatatypeStandardsGovernance
            datatype={{
                governance: { ...governance, identifiability: { class: 'not rated', reid: null, singleout: null } },
            }}
        />
    );
    expect(screen.getByText('Identifiability not rated')).toBeInTheDocument();
    expect(screen.queryByLabelText(/Re-identification/)).not.toBeInTheDocument();
});

it('asks for a metadata check only when it applies', () => {
    render(
        <DatatypeStandardsGovernance
            datatype={{ governance: { ...governance, metadata_check: { tool: 'metaprivBIDS', applies: true } } }}
        />
    );
    expect(screen.getByText(/Check participant metadata with metaprivBIDS before\s+sharing\./)).toBeInTheDocument();
});

it('leaves the Apps count to the Apps section', () => {
    render(<DatatypeStandardsGovernance datatype={{ governance, apps: { input: 210, output: 63 } }} />);
    expect(screen.queryByText('210')).not.toBeInTheDocument();
});

it('shows nothing for a datatype without the fields', () => {
    const { container } = render(
        <DatatypeStandardsGovernance datatype={{ name: 'neuro/old', apps: { input: 1, output: 0 } }} />
    );
    expect(container).toBeEmptyDOMElement();
});
