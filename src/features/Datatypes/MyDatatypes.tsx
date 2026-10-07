import { useAuth } from '@/contexts/AuthContext';
import { canCreateDatatype } from '@/features/Datatypes/DatatypePage.helpers';
import NewDatatypeModal from '@/features/Datatypes/components/NewDatatypeModal';
import { datatypeQueries } from '@/hooks/datatypeQueries';
import { Button } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { Plus } from 'lucide-react';
import { useSnackbar } from 'notistack';
import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import DatatypesListView from './components/DatatypesListView';

function MyDatatypes() {
    const { auth } = useAuth();
    const { enqueueSnackbar } = useSnackbar();
    const [searchParams, setSearchParams] = useSearchParams();
    const userSub = auth.payload.sub?.toString();
    const { data, isLoading, isError } = useQuery(datatypeQueries.mine(userSub));
    const [isNewDatatypeModalOpen, setIsNewDatatypeModalOpen] = useState(false);
    const canCreate = canCreateDatatype(auth.payload.scopes?.warehouse);

    const handleNewDatatypeClick = useCallback(() => {
        if (!auth.payload.sub) {
            enqueueSnackbar({ variant: 'error', message: 'You must log in to create a datatype' });
            return;
        }
        if (!canCreate) {
            enqueueSnackbar({ variant: 'error', message: 'You do not have permission to create a datatype' });
            return;
        }
        setIsNewDatatypeModalOpen(true);
    }, [auth.payload.sub, canCreate, enqueueSnackbar]);

    // handle new=true search param when users click the "New datatype" plus button in the sidenav
    useEffect(() => {
        if (searchParams.get('new') !== 'true') return;

        if (!auth.payload.sub) {
            enqueueSnackbar({ variant: 'error', message: 'You must log in to create a datatype' });
        } else if (!canCreate) {
            enqueueSnackbar({ variant: 'error', message: 'You do not have permission to create a datatype' });
        } else {
            setIsNewDatatypeModalOpen(true);
        }

        setSearchParams(
            (prev) => {
                const next = new URLSearchParams(prev);
                next.delete('new');
                return next;
            },
            { replace: true }
        );
    }, [auth.payload.sub, canCreate, enqueueSnackbar, searchParams, setSearchParams]);

    return (
        <>
            <DatatypesListView
                title="My Datatypes"
                description="Datatypes you administer — standardized formats for neuroimaging and related data that apps accept as input and produce as output."
                datatypes={data ?? []}
                isLoading={isLoading}
                isError={isError}
                emptyListMessage="You do not administer any datatypes yet."
                headerAction={
                    canCreate ? (
                        <Button
                            onClick={handleNewDatatypeClick}
                            variant="contained"
                            disableElevation
                            startIcon={<Plus size={16} />}
                            sx={{
                                flexShrink: 0,
                                bgcolor: 'section.datatypes',
                                '&:hover': {
                                    bgcolor: 'section.datatypes',
                                    backgroundImage: 'linear-gradient(rgba(255,255,255,0.14), rgba(255,255,255,0.14))',
                                },
                                '&.Mui-disabled': {
                                    bgcolor: 'grey.100',
                                    color: 'grey.400',
                                    backgroundImage: 'none',
                                },
                            }}
                        >
                            New Datatype
                        </Button>
                    ) : undefined
                }
            />
            <NewDatatypeModal isOpen={isNewDatatypeModalOpen} onClose={() => setIsNewDatatypeModalOpen(false)} />
        </>
    );
}

export default MyDatatypes;
