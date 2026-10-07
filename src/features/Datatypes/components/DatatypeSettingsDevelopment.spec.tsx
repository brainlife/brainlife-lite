import { DatatypeEditDraft, DatatypeTagDraft } from '@/features/Datatypes/DatatypeSettings.helpers';
import { DatatypeEditApi } from '@/features/Datatypes/hooks/useDatatypeEdit';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { afterEach, expect, it } from 'vitest';
import DatatypeSettingsDevelopment from './DatatypeSettingsDevelopment';

afterEach(cleanup);

function draftWithTags(datatype_tags: DatatypeTagDraft[]): DatatypeEditDraft {
    return {
        _id: 'dt-1',
        name: '',
        desc: '',
        readme: '',
        admins: [],
        files: [],
        datatype_tags,
        validator: '',
        validator_branch: '',
        groupAnalysis: false,
        uis: [],
        samples: [],
        bidsText: '',
    };
}

function TagEditor() {
    const [datatype_tags, setDatatypeTags] = useState<DatatypeTagDraft[]>([{ datatype_tag: '', desc: '' }]);

    const editForm: DatatypeEditApi = {
        draft: draftWithTags(datatype_tags),
        updateDraft: () => {},
        addFile: () => {},
        updateFile: () => {},
        removeFile: () => {},
        addTag: () => setDatatypeTags((tags) => [...tags, { datatype_tag: '', desc: '' }]),
        updateTag: (index, updates) => {
            setDatatypeTags((tags) => tags.map((tag, tagIndex) => (tagIndex === index ? { ...tag, ...updates } : tag)));
        },
        removeTag: () => {},
        addAdmin: () => {},
        removeAdmin: () => {},
        setVisualizerSelected: () => {},
        addSamples: () => {},
        removeSample: () => {},
        handleCancel: () => {},
        handleSubmit: () => {},
        isSubmitting: false,
        isDirty: true,
    };

    return <DatatypeSettingsDevelopment editForm={editForm} />;
}

it('keeps a datatype tag input focused while its value changes', () => {
    render(<TagEditor />);

    const input = screen.getByRole('textbox', { name: 'Tag' });
    act(() => {
        input.focus();
    });
    fireEvent.change(input, { target: { value: 'acpc' } });

    const next = screen.getByRole('textbox', { name: 'Tag' });
    expect(next).toHaveValue('acpc');
    expect(document.activeElement).toBe(next);
});
