import DataTable from './components/DataTable';

const noopSelectItems = () => {};

function ProjectData() {
    return <DataTable onSelectItems={noopSelectItems} showHeaderActions />;
}

export default ProjectData;
