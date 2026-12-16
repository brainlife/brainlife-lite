import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import PublicationSettingsGroupMediaList from './PublicationSettingsGroupMediaList';

interface Row {
    title: string;
    url: string;
}

const items: Row[] = [
    { title: 'First', url: 'http://one' },
    { title: 'Second', url: 'http://two' },
];
const emptyItem: Row = { title: '', url: '' };

function renderList(rowItems: Row[] = items, onChange = vi.fn()) {
    render(
        <PublicationSettingsGroupMediaList<Row>
            title="List title"
            description="List description"
            items={rowItems}
            fields={[
                { key: 'title', placeholder: 'Title field' },
                { key: 'url', placeholder: 'Url field' },
            ]}
            rowAlignItems="center"
            removeLabel="Remove row"
            addLabel="Add row"
            emptyItem={emptyItem}
            footerCaption="Footer caption"
            onChange={onChange}
        />
    );
    return onChange;
}

describe('PublicationSettingsGroupMediaList', () => {
    it('shows the title, description, footer caption and one remove button per row', () => {
        renderList();
        expect(screen.getByText('List title')).toBeInTheDocument();
        expect(screen.getByText('List description')).toBeInTheDocument();
        expect(screen.getByText('Footer caption')).toBeInTheDocument();
        expect(screen.getAllByRole('button', { name: 'Remove row' })).toHaveLength(2);
        expect(screen.getByDisplayValue('Second')).toBeInTheDocument();
    });

    it('removes only the chosen row', () => {
        const onChange = renderList();
        fireEvent.click(screen.getAllByRole('button', { name: 'Remove row' })[0]);
        expect(onChange).toHaveBeenCalledWith([items[1]]);
    });

    it('changes only the edited field of the edited row', () => {
        const onChange = renderList();
        fireEvent.change(screen.getAllByPlaceholderText('Url field')[1], { target: { value: 'http://new' } });
        expect(onChange).toHaveBeenCalledWith([items[0], { title: 'Second', url: 'http://new' }]);
    });

    it('appends a copy of the empty item', () => {
        const onChange = renderList();
        fireEvent.click(screen.getByRole('button', { name: 'Add row' }));
        const next = onChange.mock.calls[0][0] as Row[];
        expect(next).toEqual([...items, emptyItem]);
        expect(next[2]).not.toBe(emptyItem);
    });

    it('renders nothing without items', () => {
        const { container } = render(
            <PublicationSettingsGroupMediaList<Row>
                title="List title"
                description="d"
                items={[]}
                fields={[
                    { key: 'title', placeholder: 'a' },
                    { key: 'url', placeholder: 'b' },
                ]}
                rowAlignItems="center"
                removeLabel="r"
                addLabel="Add row"
                emptyItem={emptyItem}
                onChange={vi.fn()}
            />
        );
        expect(container).toBeEmptyDOMElement();
    });
});
