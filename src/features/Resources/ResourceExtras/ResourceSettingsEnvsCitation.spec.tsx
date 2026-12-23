import { ThemeProvider } from '@mui/material';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import theme from '@/app/theme';
import { IResource } from '@/domains/resource/Resource.model';
import ResourceSettingsEnvsCitation from './ResourceSettingsEnvsCitation';

function renderSection(draft: Partial<IResource>) {
    const onUpdateField = vi.fn();
    const onEnvsErrorChange = vi.fn();
    render(
        <ThemeProvider theme={theme}>
            <ResourceSettingsEnvsCitation
                draft={{ _id: 'r1', name: 'R', avatar: '', ...draft }}
                onUpdateField={onUpdateField}
                onEnvsErrorChange={onEnvsErrorChange}
            />
        </ThemeProvider>
    );
    return { onUpdateField, onEnvsErrorChange };
}

describe('ResourceSettingsEnvsCitation', () => {
    it('shows the saved envs as JSON and the citation', () => {
        renderSection({ envs: { A: 'x' }, citation: '@article{a}' });
        expect(screen.getByLabelText('ENV')).toHaveValue('{\n    "A": "x"\n}');
        expect(screen.getByLabelText('Citation')).toHaveValue('@article{a}');
    });

    it('updates the draft envs with the parsed object', () => {
        const { onUpdateField, onEnvsErrorChange } = renderSection({});
        fireEvent.change(screen.getByLabelText('ENV'), { target: { value: '{"B": "2"}' } });
        expect(onUpdateField).toHaveBeenCalledWith('envs', { B: '2' });
        expect(onEnvsErrorChange).toHaveBeenLastCalledWith(false);
    });

    it('flags invalid JSON and does not update the draft', () => {
        const { onUpdateField, onEnvsErrorChange } = renderSection({});
        fireEvent.change(screen.getByLabelText('ENV'), { target: { value: '{oops' } });
        expect(onUpdateField).not.toHaveBeenCalled();
        expect(onEnvsErrorChange).toHaveBeenLastCalledWith(true);
    });

    it('updates the citation', () => {
        const { onUpdateField } = renderSection({});
        fireEvent.change(screen.getByLabelText('Citation'), { target: { value: 'cite me' } });
        expect(onUpdateField).toHaveBeenCalledWith('citation', 'cite me');
    });
});
