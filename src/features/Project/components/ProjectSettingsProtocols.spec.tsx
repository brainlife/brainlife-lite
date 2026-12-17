import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import ProjectSettingsProtocols from './ProjectSettingsProtocols';

const viewModal = vi.hoisted(() => vi.fn());
const editor = vi.hoisted(() => ({ saved: true, label: 'Baseline' }));
vi.mock('@/domains/protocol/ProtocolViewModal', () => ({
    default: (props: object) => {
        viewModal(props);
        return <div>modal</div>;
    },
}));
vi.mock('@/features/Project/hooks/useProjectProtocolsEditor', () => ({
    MAX_VISIT_TYPES: 20,
    default: () => ({
        options: [],
        rows: [{ key: 'k', label: editor.label, protocol: 'a', version: 2, name: 'P', usable: true, versions: [1, 2] }],
        canAdd: true,
        isSaved: () => editor.saved,
        rowErrors: [null],
        dirty: false,
        error: null,
        add: vi.fn(),
        rename: vi.fn(),
        selectProtocol: vi.fn(),
        selectVersion: vi.fn(),
        remove: vi.fn(),
        save: vi.fn(),
    }),
}));

const open = () => {
    render(
        <MemoryRouter>
            <ProjectSettingsProtocols project={{ _id: 'p' } as never} />
        </MemoryRouter>
    );
    fireEvent.click(screen.getByRole('button', { name: 'View' }));
    return viewModal.mock.calls.at(-1)?.[0];
};

describe('ProjectSettingsProtocols View', () => {
    beforeEach(() => viewModal.mockClear());

    it('passes the project and label for a saved, unchanged row', () => {
        editor.saved = true;
        expect(open()).toMatchObject({ projectId: 'p', label: 'Baseline' });
    });

    it('leaves them out for an unsaved or changed row', () => {
        editor.saved = false;
        const props = open();
        expect(props.projectId).toBeUndefined();
        expect(props.label).toBeUndefined();
    });
});

describe('ProjectSettingsProtocols Check a session', () => {
    it('links a saved visit type to its check page, and offers none for an unsaved one', () => {
        editor.saved = true;
        editor.label = 'Base line';
        const { unmount } = render(
            <MemoryRouter>
                <ProjectSettingsProtocols project={{ _id: 'p' } as never} />
            </MemoryRouter>
        );
        expect(screen.getByRole('link', { name: 'Check a session' })).toHaveAttribute(
            'href',
            '/projects/p/protocols/Base%20line/check'
        );
        unmount();
        editor.saved = false;
        render(
            <MemoryRouter>
                <ProjectSettingsProtocols project={{ _id: 'p' } as never} />
            </MemoryRouter>
        );
        expect(screen.queryByRole('link', { name: 'Check a session' })).toBeNull();
    });
});
