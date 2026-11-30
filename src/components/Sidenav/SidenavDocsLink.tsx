import { BookText } from 'lucide-react';
import SidenavListButton from './SidenavListButton';

const DOCS_URL = 'https://brainlife.io/docs/';

function SidenavDocsLink({ sidenavExpanded }: { sidenavExpanded: boolean }) {
    return (
        <SidenavListButton
            sidenavExpanded={sidenavExpanded}
            name="Documentation"
            icon={<BookText size={15} />}
            onClick={() => window.open(DOCS_URL, '_blank', 'noopener,noreferrer')}
        />
    );
}

export default SidenavDocsLink;
