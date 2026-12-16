import { IPublicationContact } from '@/domains/publication/Publication.model';

export function getPublicationDetailsFieldErrors(publication: {
    name?: string;
    desc?: string;
    authors?: readonly IPublicationContact[];
}) {
    return {
        title: (publication.name || '').trim() ? '' : 'Title is required',
        subtitle: (publication.desc || '').trim() ? '' : 'Subtitle is required',
        authors: (publication.authors ?? []).some((author) => author.sub != null) ? '' : 'Authors are required',
    };
}
