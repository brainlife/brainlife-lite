import { useGetInstanceTasksObj } from '@/components/Flowchart/store/Flowchart.store.getters';
import AppsTable from '@/features/Apps/components/AppsTable';
import { appQueries } from '@/hooks/appQueries';
import { datasetQueries } from '@/hooks/datasetQueries';
import useGetAppByIdImperative from '@/hooks/useGetAppByIdImperative';
import { IApp } from '@/models/App.model';
import { getId } from '@/utils/common';
import { tagsMatch } from '@/utils/Datatype.helpers';
import { Box, Button, DialogActions, DialogContent, Skeleton, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import React, { useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import useGetPlaygroundData from '../hooks/useGetPlaygroundData';

function AddAppModalSelectApp({ onNext, onClose }: { onNext: (app: IApp) => void; onClose: () => void }) {
    const [selectedApp, setSelectedApp] = useState<IApp>();

    const { projectId } = useParams<{ projectId: string }>();
    const { data: projectDatasets, isLoading: getDatasetIsLoading } = useQuery(
        datasetQueries.project.id(projectId, undefined)
    );
    const { data: apps, isLoading: getAppsIsLoading } = useQuery(appQueries.list());
    const { mutateAsync, isPending } = useGetAppByIdImperative();
    const instanceTasks = useGetInstanceTasksObj();

    const { data: playgroundData, isLoading: getPlaygroundDataIsLoading } = useGetPlaygroundData(
        instanceTasks?.instance._id
    );

    const projectHasData = projectDatasets?.datasets && projectDatasets?.datasets.length > 0;

    const getDatatypeIdFromInput = (input: IApp['inputs'][0]) => {
        if (typeof input.datatype === 'string') {
            return input.datatype;
        } else {
            return input?.datatype?._id;
        }
    };

    const disabledAppIds = useMemo(() => {
        const disabledAppIds = new Set<string>();

        if (!apps || !projectDatasets) return disabledAppIds;

        const dataMap = new Map<string, string[]>();
        playgroundData.forEach((data) => {
            const datatypeId = getId(data.datatype);
            const datatypeTags = data.datatypeTags;
            dataMap.set(datatypeId ?? '', datatypeTags ?? []);
        });

        for (const app of apps) {
            // should not show apps that accept no inputs.
            if (app.inputs.length === 0) {
                disabledAppIds.add(app._id);
                continue;
            }

            // should not show apps whose inputs are all optional and dont have any overlapping datatypes
            if (
                app.inputs.every((input) => input.optional) &&
                app.inputs.every((input) => {
                    const datatypeId = getDatatypeIdFromInput(input);
                    if (!datatypeId) return true;
                    const tags = dataMap.get(datatypeId);
                    if (!tags) return true;
                    return !tagsMatch(input.datatype_tags || [], tags || [], false);
                })
            ) {
                disabledAppIds.add(app._id);
                continue;
            }

            for (const input of app.inputs) {
                if (input.optional) continue;

                const datatypeId = getId(input.datatype);
                const tags = dataMap.get(datatypeId || '');
                if (!tags || !datatypeId || !tagsMatch(input.datatype_tags || [], tags || [], false)) {
                    disabledAppIds.add(app._id);
                    break;
                }
            }
        }

        return disabledAppIds;
    }, [apps, playgroundData, projectDatasets]);

    const handleSelectApp = async () => {
        const app = await mutateAsync(selectedApp?._id);
        if (!app) return;
        onNext(app);
    };

    return (
        <>
            <DialogContent sx={{ padding: '0 4rem', flex: 1, display: 'flex', flexDirection: 'column' }}>
                <Box sx={{ flex: 1, width: '100%' }}>
                    {getDatasetIsLoading || getAppsIsLoading || getPlaygroundDataIsLoading ? (
                        <Skeleton
                            sx={{ transformOrigin: '0 0', transform: 'none', mt: '4rem' }}
                            width="100%"
                            height="calc(100vh - 300px)"
                        />
                    ) : !projectHasData ? (
                        <Box sx={{ fontSize: '12px' }}>
                            <Typography component="span" color="warning.main">
                                This project doesn't have any data yet.{' '}
                            </Typography>
                            <Typography
                                component="a"
                                href={`/projects/${projectId}/workflow/data`}
                                sx={{ color: 'primary.main', textDecoration: 'underline', cursor: 'pointer' }}
                            >
                                Click here to import data
                            </Typography>
                        </Box>
                    ) : playgroundData.length <= 0 ? (
                        <Box sx={{ fontSize: '12px' }}>
                            <Typography component="span" color="warning.main">
                                This pipeline needs data in order to add apps. Exit this window and click the{' '}
                                <b>+ Data</b> button to get started.
                            </Typography>
                        </Box>
                    ) : (
                        <AppsTable
                            tableContainerProps={{
                                sx: { height: `calc(100vh - 300px)` },
                            }}
                            disabledIds={disabledAppIds}
                            onSelectItem={setSelectedApp}
                        />
                    )}
                </Box>
            </DialogContent>
            <DialogActions
                sx={{
                    padding: '1rem 4rem',
                    display: 'flex',
                    justifyContent: 'space-between',
                    borderTop: '1px solid',
                    borderColor: 'divider',
                    backgroundColor: 'background.paper',
                }}
            >
                <Button variant="outlined" color="error" onClick={onClose} sx={{ width: '250px' }}>
                    Cancel
                </Button>
                <Box>
                    <Typography sx={{ color: 'text.secondary', fontSize: '12px', textAlign: 'center', px: 4 }}>
                        Use the table to select the app you want to add. You can group and filter by different fields.{' '}
                        <b>Only apps compatible with data in this pipeline will be selectable.</b>
                    </Typography>
                </Box>
                <Button
                    variant="contained"
                    color="primary"
                    onClick={handleSelectApp}
                    disabled={selectedApp === undefined}
                    disableElevation
                    loading={isPending}
                    sx={{ width: '250px' }}
                >
                    Select App
                </Button>
            </DialogActions>
        </>
    );
}

const MemoizedAddAppModalSelectApp = React.memo(AddAppModalSelectApp);
export default MemoizedAddAppModalSelectApp;
