import { useCallback, useState } from 'react';

function useDatasetModal() {
    const [isOpen, setIsOpen] = useState(false);

    const open = useCallback(() => {
        setIsOpen(true);
    }, []);

    const close = useCallback(() => {
        setIsOpen(false);
    }, []);

    return {
        isOpen,
        open,
        close,
    };
}

export default useDatasetModal;
