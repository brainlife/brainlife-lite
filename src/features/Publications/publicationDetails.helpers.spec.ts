import { describe, expect, it } from 'vitest';
import { getPublicationDetailsFieldErrors } from './publicationDetails.helpers';

describe('getPublicationDetailsFieldErrors', () => {
    it('requires a title, subtitle, and at least one author', () => {
        expect(getPublicationDetailsFieldErrors({ name: '  ', desc: '', authors: [{ fullname: 'Ada' }] })).toEqual({
            title: 'Title is required',
            subtitle: 'Subtitle is required',
            authors: 'Authors are required',
        });
    });

    it('accepts trimmed title, subtitle, and an author with a sub', () => {
        expect(
            getPublicationDetailsFieldErrors({
                name: ' Sample ',
                desc: ' Short description ',
                authors: [{ sub: 101 }],
            })
        ).toEqual({
            title: '',
            subtitle: '',
            authors: '',
        });
    });
});
