import DOMPurify from 'dompurify';
import { useMemo } from 'react';

function SafeRenderHTML({ dirtyHTML }: { dirtyHTML: string | undefined }) {
    const cleanHTML = useMemo(() => {
        if (!dirtyHTML) return null;
        return DOMPurify.sanitize(dirtyHTML);
    }, [dirtyHTML]);

    if (!cleanHTML) {
        return <></>;
    }

    return <div dangerouslySetInnerHTML={{ __html: cleanHTML }} />;
}

export default SafeRenderHTML;
