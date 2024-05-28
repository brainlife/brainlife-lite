import { mockPublications } from './useGetPublications';

function useGetPublicationById(id?: string) {
    if (!id) return undefined;

    return mockPublications.find((publication) => publication.id === id);
}

export default useGetPublicationById;
