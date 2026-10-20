import ScopePage from '@/components/Layout/ScopePage';
import MyDatatypes from './MyDatatypes';
import PublicDatatypes from './PublicDatatypes';

function DatatypesPage() {
    return <ScopePage basePath="/datatypes" mine={<MyDatatypes />} publicView={<PublicDatatypes />} />;
}

export default DatatypesPage;
