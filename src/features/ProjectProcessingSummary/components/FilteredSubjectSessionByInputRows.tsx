import { useAuth } from '@/app/AuthContext';
import DatasetModal from '@/composites/DatasetModal/DatasetModal';
import Datatype, { CHIP_STYLES } from '@/domains/datatype/Datatype';
import DatatypeChip from '@/domains/datatype/DatatypeChip';
import { ETaskStatus } from '@/domains/task/Task.model';
import { getMuiPaletteColorForTaskStatus } from '@/domains/task/useTaskStatusColor';
import { alpha, Box, Button, TableCell, TableRow, Tooltip, Typography, useTheme } from '@mui/material';
import { AlertTriangle, CheckCircle } from 'lucide-react';
import React from 'react';
import { SubjectSessionCase } from './FilteredSubjectSessionByInputDisplayTable.helpers';

export default function FilteredSubjectSessionByInputRows({
    subjectSessionCases,
    isDatasetModalOpen,
    onDatasetModalClose,
    onDatasetEditOpen,
}: {
    subjectSessionCases: SubjectSessionCase[];
    isDatasetModalOpen: (datasetId: string | undefined) => boolean;
    onDatasetModalClose: () => void;
    onDatasetEditOpen: (datasetId: string | undefined) => void;
}) {
    const theme = useTheme();
    const { auth, refreshJwt } = useAuth();

    return (
        <>
            {subjectSessionCases.map(({ subjectSession, candidates }) => {
                let infoMessage = '';
                let rowPaletteColor: ReturnType<typeof getMuiPaletteColorForTaskStatus> | undefined;
                let textColor = '';
                let icon;
                if (candidates.numIncluded === 0) {
                    infoMessage = `Ambiguity Resolved - The automation will not process data for this subject/session`;
                    textColor = theme.palette.text.secondary;
                    icon = <CheckCircle size={14} color={theme.palette.text.secondary} />;
                } else if (candidates.numIncluded === 1) {
                    infoMessage = `Ready`;
                    rowPaletteColor = getMuiPaletteColorForTaskStatus(ETaskStatus.FINISHED);
                    textColor = theme.palette.success.light;
                    icon = <CheckCircle size={14} color={theme.palette.success.light} />;
                } else {
                    infoMessage = `Ambiguous: ${candidates.numIncluded} matches found`;
                    rowPaletteColor = getMuiPaletteColorForTaskStatus(ETaskStatus.UNKNOWN);
                    textColor = theme.palette.primary.light;
                    icon = <AlertTriangle size={14} color={theme.palette.primary.light} />;
                }
                const rowColor = rowPaletteColor ? alpha(theme.palette[rowPaletteColor].light, 0.1) : '';
                const subjectSessionWithStatus = (
                    <>
                        {subjectSession}
                        <Box display="flex" alignItems="center" gap={1} mt={0.5}>
                            <Box display="flex" flexShrink={0}>
                                {icon}
                            </Box>
                            <Typography
                                color={textColor}
                                maxWidth="300px"
                                whiteSpace="wrap"
                                fontSize="10px"
                                lineHeight="normal"
                            >
                                {infoMessage}
                            </Typography>
                        </Box>
                    </>
                );

                if (candidates.subjectSessionCount.length === 0) {
                    return (
                        <TableRow key={subjectSession} sx={{ backgroundColor: rowColor }}>
                            <TableCell>{subjectSessionWithStatus}</TableCell>
                            <TableCell></TableCell>
                            <TableCell></TableCell>
                            <TableCell></TableCell>
                            <TableCell></TableCell>
                        </TableRow>
                    );
                }

                return (
                    <React.Fragment key={subjectSession}>
                        {candidates.subjectSessionCount.map(({ included, dataset }, index) => (
                            <TableRow key={dataset._id} sx={{ backgroundColor: rowColor }}>
                                {index === 0 && (
                                    <TableCell rowSpan={candidates.subjectSessionCount.length}>
                                        {subjectSessionWithStatus}
                                    </TableCell>
                                )}
                                <TableCell
                                    sx={{
                                        backgroundColor: included ? 'transparent' : 'white',
                                    }}
                                >
                                    <Datatype size="sm" name={dataset.datatype?.name || ''} useShortName />
                                </TableCell>
                                <TableCell
                                    sx={{
                                        backgroundColor: included ? 'transparent' : 'white',
                                    }}
                                >
                                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                        {dataset.datatype_tags?.map((datatypeTag) => (
                                            <Tooltip key={datatypeTag} title={datatypeTag} placement="top">
                                                <Box sx={{ display: 'inline-flex' }}>
                                                    <DatatypeChip
                                                        tag={datatypeTag}
                                                        chipStyle={CHIP_STYLES.sm}
                                                        ignored={false}
                                                    />
                                                </Box>
                                            </Tooltip>
                                        ))}
                                    </Box>
                                </TableCell>
                                <TableCell sx={{ backgroundColor: included ? 'transparent' : 'white' }}>
                                    <Box
                                        sx={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            flexWrap: 'wrap',
                                            gap: 0.5,
                                        }}
                                    >
                                        {dataset.tags?.map((tag) => (
                                            <Typography key={tag} variant="body2" sx={{ fontSize: '10px' }}>
                                                {tag}
                                            </Typography>
                                        ))}
                                    </Box>
                                </TableCell>
                                <TableCell sx={{ backgroundColor: included ? 'transparent' : 'white' }}>
                                    <DatasetModal
                                        open={isDatasetModalOpen(dataset._id)}
                                        onClose={onDatasetModalClose}
                                        datasetId={dataset._id}
                                        userId={auth.payload.sub?.toString()}
                                        token={auth.jwt}
                                        refreshJwt={refreshJwt}
                                    />
                                    <Button
                                        variant="outlined"
                                        size="small"
                                        sx={{ padding: 0 }}
                                        onClick={() => onDatasetEditOpen(dataset._id)}
                                    >
                                        Edit
                                    </Button>
                                </TableCell>
                            </TableRow>
                        ))}
                    </React.Fragment>
                );
            })}
        </>
    );
}
