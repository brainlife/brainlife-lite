import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';

/** /skai?history opens the conversation list, as the dashboard's History link does */
function useHistoryModal() {
    const [searchParams, setSearchParams] = useSearchParams();
    const [modalOpen, setModalOpen] = useState(() => searchParams.has('history'));
    const closeModal = () => {
        setModalOpen(false);
        if (searchParams.has('history')) {
            setSearchParams(
                (params) => {
                    params.delete('history');
                    return params;
                },
                { replace: true }
            );
        }
    };

    return { modalOpen, openModal: () => setModalOpen(true), closeModal };
}

export default useHistoryModal;
