import { cleanup, render, screen } from '@testing-library/react';
import { SnackbarProvider } from 'notistack';
import { afterEach, expect, it } from 'vitest';
import DatatypeSchema from './DatatypeSchema';

afterEach(cleanup);

it('shows the datatype as JSON, with a copy button and the API address', () => {
    render(
        <SnackbarProvider>
            <DatatypeSchema
                datatype={{
                    _id: '58c33bcee13a50849b25879a',
                    name: 'neuro/anat/t1w',
                    files: [{ id: 't1', filename: 't1.nii.gz', required: true }],
                    governance: { tier: 3 },
                }}
            />
        </SnackbarProvider>
    );
    const json = screen.getByTestId('datatype-schema-json').textContent ?? '';
    expect(JSON.parse(json)).toMatchObject({ name: 'neuro/anat/t1w', governance: { tier: 3 } });
    expect(screen.getByRole('button', { name: 'Copy JSON' })).toBeInTheDocument();
    const api = screen.getByRole('link', { name: /API/ });
    expect(api.getAttribute('href')).toContain('datatype?find=');
    expect(api.getAttribute('href')).toContain('apps=count');
});
