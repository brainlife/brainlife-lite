import ScopePage from '@/components/Layout/ScopePage';
import MyResources from './components/MyResources';
import PublicResources from './components/PublicResources';

function ResourcesPage() {
    return <ScopePage basePath="/resources" mine={<MyResources />} publicView={<PublicResources />} />;
}

export default ResourcesPage;
