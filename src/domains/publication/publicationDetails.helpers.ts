import { IPublicationContact } from '@/domains/publication/Publication.model';
import type { IBrainlifeLiteProfile } from '@/domains/user/userQueries';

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

export function contactIdsFor(
    authors?: readonly IPublicationContact[] | null,
    contributors?: readonly IPublicationContact[] | null
) {
    const ids = new Set<string>();
    for (const contact of [...(authors ?? []), ...(contributors ?? [])]) {
        if (contact.sub != null) ids.add(String(contact.sub));
    }
    return [...ids];
}

export function profilesForContacts(
    contacts: IPublicationContact[] | undefined,
    profiles: IBrainlifeLiteProfile[] | undefined
): IBrainlifeLiteProfile[] {
    const profilesBySub = new Map(
        (profiles ?? []).flatMap((profile) => (profile.sub == null ? [] : [[profile.sub, profile] as const]))
    );
    return (contacts ?? []).flatMap((contact) => {
        if (contact.sub == null) return [];
        const profile = profilesBySub.get(contact.sub);
        return [profile ?? (contact as IBrainlifeLiteProfile)];
    });
}
