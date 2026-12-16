import { IDataType } from '@/domains/datatype/Datatype.model';
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import DatatypeOfficialTags from './DatatypeOfficialTags';

afterEach(cleanup);

function renderTags(datatype_tags: IDataType['datatype_tags']) {
    render(<DatatypeOfficialTags datatype={{ datatype_tags }} />);
}

it('shows each official tag name and description', () => {
    renderTags([{ _id: 'tag-1', datatype_tag: 'acpc', desc: 'Aligned to **ACPC**.' }, 'raw']);

    expect(screen.getByText('acpc')).toBeInTheDocument();
    expect(screen.getByText('ACPC')).toBeInTheDocument();
    expect(screen.getByText('raw')).toBeInTheDocument();
});

it('shows an empty state when no official tags are defined', () => {
    renderTags([{ _id: 'tag-1', datatype_tag: ' ', desc: 'skip' }]);

    expect(screen.getByText('No official datatype tags are defined.')).toBeInTheDocument();
});
