import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { IDatatypeVisualizerOption } from '@/domains/datatype/Datatype.model';
import VisualizerMenu from './VisualizerMenu';

const options = [
    { ui: 'tiff', name: 'With avatar', avatar: 'logo.png' },
    { ui: 'tiff-plain', name: 'Plain' },
    { ui: 'tiff', name: 'Image viewer' },
] as IDatatypeVisualizerOption[];

function setup(props: Partial<React.ComponentProps<typeof VisualizerMenu>>) {
    const onOptionSelect = vi.fn();
    render(
        <VisualizerMenu
            anchorEl={document.body}
            hideTrigger={false}
            isLoading={false}
            options={[]}
            onClose={vi.fn()}
            onOptionSelect={onOptionSelect}
            {...props}
        />
    );
    return onOptionSelect;
}

describe('VisualizerMenu', () => {
    it('shows only a loading item while loading', () => {
        setup({ isLoading: true, options });
        expect(screen.getAllByRole('menuitem')).toHaveLength(1);
        expect(screen.getByRole('menuitem')).toHaveTextContent('Loading visualizers');
    });

    it('says when there are no visualizers', () => {
        setup({});
        expect(screen.getByRole('menuitem')).toHaveTextContent('No visualizers');
    });

    it('shows an avatar when there is one, a TIFF badge for the TIFF viewer, and neither otherwise', () => {
        setup({ options: options.slice(0, 2) });
        const [withAvatar, plain] = screen.getAllByRole('menuitem');
        expect(withAvatar.querySelector('img')).toHaveAttribute('src', 'logo.png');
        expect(within(withAvatar).queryByText('TIFF')).not.toBeInTheDocument();
        expect(plain.querySelector('img')).toBeNull();
        expect(within(plain).queryByText('TIFF')).not.toBeInTheDocument();
    });

    it('badges the TIFF viewer, focuses the first item and selects on click', () => {
        const onOptionSelect = setup({ options: options.slice(2) });
        const item = screen.getByRole('menuitem');
        expect(within(item).getByText('TIFF')).toBeInTheDocument();
        expect(item).toHaveFocus();
        fireEvent.click(item);
        expect(onOptionSelect).toHaveBeenCalledWith(options[2]);
    });
});
