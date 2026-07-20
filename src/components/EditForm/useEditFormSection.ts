import { useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';

function useEditFormSection<T extends string>(validSections: readonly T[], defaultSection: T) {
    const [searchParams, setSearchParams] = useSearchParams();

    const activeSection = useMemo(() => {
        const section = searchParams.get('section');
        if (section && (validSections as readonly string[]).includes(section)) {
            return section as T;
        }
        return defaultSection;
    }, [defaultSection, searchParams, validSections]);

    const handleSectionChange = useCallback(
        (section: T) => {
            setSearchParams(
                (prev) => {
                    const next = new URLSearchParams(prev);
                    if (section === defaultSection) {
                        next.delete('section');
                    } else {
                        next.set('section', section);
                    }
                    return next;
                },
                { replace: true }
            );
        },
        [defaultSection, setSearchParams]
    );

    return { activeSection, handleSectionChange };
}

export default useEditFormSection;
