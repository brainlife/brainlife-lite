import { hasCompetitionReview } from '@/features/CompetitionReview/CompetitionReview.helpers';
import ProjectPage from '@/features/Project/ProjectPage';
import { useParams } from 'react-router-dom';

// app/ owns the routes and may import features, so this is where Project and CompetitionReview meet
// without importing each other.
function ProjectPageRoute() {
    const { projectId } = useParams<{ projectId: string }>();
    return <ProjectPage hasCompetitionReview={hasCompetitionReview(projectId)} />;
}

export default ProjectPageRoute;
