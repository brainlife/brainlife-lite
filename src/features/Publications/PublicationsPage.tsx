import ScopePage from '@/components/Layout/ScopePage';
import MyPublications from '@/features/Publications/MyPublications';
import PublicPublications from './PublicPublications';

function PublicationsPage() {
    return <ScopePage basePath="/publications" mine={<MyPublications />} publicView={<PublicPublications />} />;
}

export default PublicationsPage;
