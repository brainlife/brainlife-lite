import ScopePage from '@/app/ScopePage';
import MyApps from './components/MyApps';
import PublicApps from './components/PublicApps';

function AppsPage() {
    return <ScopePage basePath="/apps" mine={<MyApps />} publicView={<PublicApps />} />;
}

export default AppsPage;
