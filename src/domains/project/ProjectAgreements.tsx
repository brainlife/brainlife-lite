import { useSnackbar } from 'notistack';
import { useAuth } from '@/app/AuthContext';
import { userQueries } from '@/domains/user/userQueries';
import useUpdateUserProfile from '@/domains/user/useUpdateUserProfile';
import { IProject } from '@/domains/project/Project.model';
import {
    Alert,
    AlertTitle,
    Box,
    Button,
    Checkbox,
    CircularProgress,
    Divider,
    FormControlLabel,
    Tab,
    Tabs,
    Typography,
} from '@mui/material';
import { useQueryClient } from '@tanstack/react-query';
import { CheckCircle } from 'lucide-react';
import { useState } from 'react';
import { useParams } from 'react-router-dom';
import Markdown from '@/ui/Markdown/Markdown';

function ProjectAgreements({
    agreements = [],
    userAgreements = {},
    onCancel,
}: {
    onCancel: () => void;
    agreements: IProject['agreements'];
    userAgreements: { [key: string]: boolean };
}) {
    const { auth } = useAuth();
    const { projectId } = useParams<{ projectId: string }>();
    const queryClient = useQueryClient();
    const userId = auth.payload.sub?.toString() || '';

    const [selectedAgreementId, setSelectedAgreementId] = useState<string | undefined>(() => {
        for (const agreement of agreements) {
            if (agreement._id) {
                const isAgreed = userAgreements[agreement._id];
                if (!isAgreed) return agreement._id;
            }
        }
        return agreements[0]._id;
    });

    const { mutate: updateUserProfile, isPending } = useUpdateUserProfile();
    const { enqueueSnackbar } = useSnackbar();

    const handleChange = (_event: React.SyntheticEvent, newValue: string) => {
        setSelectedAgreementId(newValue);
    };

    const handleCheckboxChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const checked = event.target.checked;
        if (!selectedAgreementId) return;
        updateUserProfile(
            {
                profile: {
                    private: {
                        agreements: {
                            ...userAgreements,
                            [selectedAgreementId]: checked,
                        },
                    },
                },
            },
            {
                onSuccess: () => {
                    // Move to next agreement or invalidate query if all done
                    if (checked) {
                        moveToNextAgreement();
                    }
                },
                onError: () => enqueueSnackbar('There was an error updating your profile', { variant: 'error' }),
            }
        );
    };

    const moveToNextAgreement = () => {
        const currentIndex = agreements.findIndex((agreement) => agreement._id === selectedAgreementId);
        const nextIndex = currentIndex + 1;

        if (nextIndex < agreements.length && agreements[nextIndex]._id) {
            // Move to next agreement
            setSelectedAgreementId(agreements[nextIndex]._id);
        } else {
            // All agreements done, invalidate user profile query
            queryClient.invalidateQueries({ queryKey: userQueries.detail(userId).queryKey });
        }
    };

    const handleBack = () => {
        const currentIndex = agreements.findIndex((agreement) => agreement._id === selectedAgreementId);

        if (currentIndex > 0) {
            // Not on first agreement, go to previous agreement
            const previousAgreementId = agreements[currentIndex - 1]._id;
            if (previousAgreementId) {
                setSelectedAgreementId(previousAgreementId);
            }
        } else {
            // On first agreement, navigate back to overview
            if (projectId) {
                onCancel();
            }
        }
    };

    const selectedAgreement = agreements.find((agreement) => agreement._id === selectedAgreementId);
    const currentIndex = agreements.findIndex((agreement) => agreement._id === selectedAgreementId);
    const isLastAgreement = currentIndex === agreements.length - 1;
    const isFirstAgreement = currentIndex === 0;
    const isChecked = selectedAgreementId ? userAgreements[selectedAgreementId] ?? false : false;
    const isAllAgreementsChecked = agreements.every((agreement) => agreement._id && userAgreements[agreement._id]);

    return (
        <Box sx={{ paddingY: '1rem' }}>
            <Box mb={2}>
                <Alert severity={isAllAgreementsChecked ? 'success' : 'info'}>
                    <AlertTitle>
                        {isAllAgreementsChecked
                            ? 'You have consented to all data use agreements'
                            : 'There are data use agreements for this project'}
                    </AlertTitle>
                    {!isAllAgreementsChecked && (
                        <Typography variant="body2">
                            You must consent to the following agreement(s) before accessing data on this project
                        </Typography>
                    )}
                </Alert>
            </Box>
            <Box sx={{ display: 'flex' }}>
                <Tabs
                    orientation="vertical"
                    variant="scrollable"
                    value={selectedAgreementId ?? ''}
                    onChange={handleChange}
                    sx={{
                        borderRight: 1,
                        borderColor: 'divider',
                        maxWidth: '170px',
                        minWidth: '170px',
                        width: '170px',
                    }}
                >
                    {agreements.map((agreement, index) => {
                        const isAgreed = agreement._id && userAgreements[agreement._id];
                        return (
                            <Tab
                                key={agreement._id}
                                value={agreement._id}
                                label={
                                    <Box width="100%" textAlign="center">
                                        <Typography
                                            variant="body2"
                                            sx={{
                                                alignItems: 'center',
                                                justifyContent: 'space-between',
                                                gap: 1,
                                                wordBreak: 'break-word',
                                                color: isAgreed ? 'success.main' : 'inherit',
                                            }}
                                        >
                                            Agreement {index + 1} {isAgreed && <CheckCircle color="green" size={18} />}
                                        </Typography>
                                        {index < agreements.length - 1 && (
                                            <Divider sx={{ width: '90%', mx: 'auto', mt: 1.5 }} />
                                        )}
                                    </Box>
                                }
                            />
                        );
                    })}
                </Tabs>
                <Box sx={{ padding: '0 2rem', width: '100%' }}>
                    {selectedAgreement && (
                        <Box>
                            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
                                <Typography variant="caption" color="text.secondary">
                                    {currentIndex + 1} of {agreements.length}
                                </Typography>
                                <Box sx={{ display: 'flex', gap: 1 }}>
                                    <Button size="small" onClick={handleBack}>
                                        {isFirstAgreement ? 'Cancel' : 'Back'}
                                    </Button>
                                    <Button
                                        size="small"
                                        disabled={isLastAgreement}
                                        variant="contained"
                                        onClick={moveToNextAgreement}
                                    >
                                        Next
                                    </Button>
                                </Box>
                            </Box>
                            <Box
                                sx={{
                                    border: '1px solid',
                                    borderColor: 'divider',
                                    borderRadius: 1,
                                    p: 3,
                                    mb: 2,
                                }}
                            >
                                <Markdown markdown={selectedAgreement.agreement} />
                            </Box>
                            {isPending ? (
                                <CircularProgress size={20} />
                            ) : (
                                <FormControlLabel
                                    label="I agree"
                                    control={
                                        <Checkbox size="medium" checked={isChecked} onChange={handleCheckboxChange} />
                                    }
                                />
                            )}
                        </Box>
                    )}
                </Box>
            </Box>
        </Box>
    );
}

export default ProjectAgreements;
