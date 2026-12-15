import { IDataType } from '@/domains/datatype/Datatype.model';
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import DatatypeAtAGlance from './DatatypeAtAGlance';

afterEach(cleanup);

const governance: NonNullable<IDataType['governance']> = {
    tier: 2,
    tier_label: 'pseudonymised participant-level',
    tier_conditions: ['Stays tier 2.'],
    identifiability: {
        class: 'DISTINCTIVE',
        entry: 'raw-eeg-meg',
        label: 'EEG/MEG raw and preprocessed signals',
        reid: 2,
        singleout: 3,
        url: 'https://brainimagingprivacy.github.io/consensus.html#raw-eeg-meg',
    },
    metadata_check: { tool: 'metaprivBIDS', applies: false },
};

it('shows standard, governance and apps, with the consensus labelled as not an MDTAA tier', () => {
    render(
        <DatatypeAtAGlance
            datatype={{
                standards: [
                    { name: 'BIDS', relation: 'partial' },
                    { name: 'MNE', relation: 'format' },
                ],
                governance,
                apps: { input: 180, output: 1 },
            }}
        />
    );
    expect(screen.getByText('BIDS')).toBeInTheDocument();
    expect(screen.getByText('partial')).toBeInTheDocument();
    expect(screen.getByText('MNE')).toBeInTheDocument();
    expect(screen.getByText('Tier 2')).toBeInTheDocument();
    expect(screen.getByText('pseudonymised participant-level (default)')).toBeInTheDocument();
    expect(screen.getByText('DISTINCTIVE')).toBeInTheDocument();
    expect(screen.getByText('EEG/MEG raw and preprocessed signals')).toBeInTheDocument();
    expect(screen.getByLabelText('Re-identification: 2 of 5')).toBeInTheDocument();
    expect(screen.getByLabelText('Singling out: 3 of 5')).toBeInTheDocument();
    const note = screen.getByText(
        (_, element) =>
            element?.tagName === 'P' && element.textContent === 'Identifiability: expert consensus; not an MDTAA tier'
    );
    expect(note.querySelector('a')).toHaveAttribute('href', governance.identifiability?.url); // the link is inside the note
    expect(screen.getByText('180')).toBeInTheDocument();
    expect(screen.getByText('Apps read it')).toBeInTheDocument();
    expect(screen.getByText('App writes it')).toBeInTheDocument();
    expect(screen.queryByText(/metaprivBIDS/)).not.toBeInTheDocument();
});

it('leaves out the scores when the consensus does not rate the datatype', () => {
    render(
        <DatatypeAtAGlance
            datatype={{
                governance: { ...governance, identifiability: { class: 'not rated', reid: null, singleout: null } },
            }}
        />
    );
    expect(screen.getByText('Not rated by the expert consensus')).toBeInTheDocument();
    expect(screen.queryByLabelText(/Re-identification/)).not.toBeInTheDocument();
});

it('asks for a metadata check only when it applies', () => {
    render(
        <DatatypeAtAGlance
            datatype={{ governance: { ...governance, metadata_check: { tool: 'metaprivBIDS', applies: true } } }}
        />
    );
    expect(screen.getByText(/metaprivBIDS/)).toBeInTheDocument();
});

it('shows nothing for a datatype without any of the fields', () => {
    const { container } = render(<DatatypeAtAGlance datatype={{ name: 'neuro/old' }} />);
    expect(container).toBeEmptyDOMElement();
});

it('lists what moves the tier under it', () => {
    render(
        <DatatypeAtAGlance
            datatype={{
                governance: { ...governance, tier: 3, tier_conditions: ['Tier 2 once defaced and header-scrubbed'] },
            }}
        />
    );
    expect(screen.getByText('Tier 2 once defaced and header-scrubbed')).toBeInTheDocument();
});

it('marks an identifiability rating nobody has checked yet as provisional', () => {
    const unverified = { ...governance.identifiability!, review: 'unverified' };
    const { rerender } = render(
        <DatatypeAtAGlance datatype={{ governance: { ...governance, identifiability: unverified } }} />
    );
    expect(screen.getByText(/provisional/)).toBeInTheDocument();
    rerender(
        <DatatypeAtAGlance
            datatype={{ governance: { ...governance, identifiability: { ...unverified, review: 'verified' } } }}
        />
    );
    expect(screen.queryByText(/provisional/)).not.toBeInTheDocument();
});
