import EditMarkdown from '@/components/Markdown/EditMarkdown';
import { projectQueries } from '@/hooks/projectQueries';
import useUpdateProjectById from '@hooks/useUpdateProjectById';
import { Button, Card, CardContent } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { TrashIcon } from 'lucide-react';
import { useSnackbar } from 'notistack';
import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';

function EditProjectPermissionsAgreement({ agreement, _id }: { _id?: string | undefined; agreement?: string }) {
    const { enqueueSnackbar } = useSnackbar();
    const { projectId } = useParams<{ projectId: string }>();
    const { data } = useQuery(projectQueries.detail(projectId));
    const { mutate, isPending } = useUpdateProjectById();
    const [agreementText, setAgreementText] = useState('');

    useEffect(() => {
        if (agreement) setAgreementText(agreement);
    }, [agreement]);

    const agreements = data?.agreements || [];

    const handleChange = (newVal: string) => {
        setAgreementText(newVal);
    };

    const handleSave = () => {
        if (!projectId) return;
        const newAgreements = [...agreements];
        const index = newAgreements.findIndex((agreement) => agreement._id === _id);
        if (index < 0) return;

        newAgreements[index] = { ...newAgreements[index], agreement: agreementText };
        mutate(
            { _id: projectId, agreements: newAgreements },
            {
                onSuccess: () => {
                    enqueueSnackbar({
                        message: 'Updated agreement',
                        variant: 'success',
                    });
                },
                onError: () => {
                    enqueueSnackbar({
                        message: 'There was an error',
                        variant: 'error',
                    });
                },
            }
        );
    };

    const handleRemoveAgreement = () => {
        if (!projectId) return;
        const newAgreements = agreements.filter((agreement) => agreement._id !== _id);
        mutate(
            { _id: projectId, agreements: newAgreements },
            {
                onSuccess: () => {
                    enqueueSnackbar({
                        message: 'Removed agreement',
                        variant: 'success',
                    });
                },
                onError: () => {
                    enqueueSnackbar({
                        message: 'There was an error',
                        variant: 'error',
                    });
                },
            }
        );
    };

    return (
        <Card elevation={2} sx={{ mt: 2 }}>
            <CardContent>
                <EditMarkdown
                    value={agreementText}
                    onChange={handleChange}
                    onSave={handleSave}
                    onCancel={() => setAgreementText(agreement || '')}
                    isLoading={isPending}
                    disabled={agreement === agreementText}
                    actions={
                        <Button onClick={handleRemoveAgreement}>
                            <TrashIcon color="red" size={16} />
                        </Button>
                    }
                />
            </CardContent>
        </Card>
    );
}

export default EditProjectPermissionsAgreement;
