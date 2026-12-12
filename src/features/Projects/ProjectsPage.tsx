import ScopePage from '@/app/ScopePage';
import MyProjects from './components/MyProjects';
import PublicProjects from './components/PublicProjects';

function ProjectsPage() {
    return <ScopePage basePath="/projects" mine={<MyProjects />} publicView={<PublicProjects />} />;
}

export default ProjectsPage;
